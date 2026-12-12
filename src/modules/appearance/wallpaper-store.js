const DATABASE_NAME = "orbita-local-media";
const STORE_NAME = "wallpapers";
const DATABASE_VERSION = 2;
const WALLPAPER_KEY = "active";
const OLD_PREVIEW_KEYS = ["active-preview", "active-preview-v2", "active-preview-v3", "active-preview-v4", "active-preview-v5"];

function openDatabase() {
  return new Promise((resolve, reject) => {
    let blocked = false;
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const store = request.result.objectStoreNames.contains(STORE_NAME)
        ? request.transaction.objectStore(STORE_NAME)
        : request.result.createObjectStore(STORE_NAME);
      for (const key of OLD_PREVIEW_KEYS) store.delete(key);
    };
    request.onsuccess = () => {
      if (blocked) {
        request.result.close();
        return;
      }
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error || new Error("Falha ao abrir o armazenamento local."));
    request.onblocked = () => {
      blocked = true;
      reject(new Error("O armazenamento do papel de parede está ocupado."));
    };
  });
}

async function transact(mode, operation) {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, mode);
      const store = transaction.objectStore(STORE_NAME);
      let result;
      try {
        result = operation(store);
      } catch (error) {
        reject(error);
        return;
      }
      transaction.oncomplete = () => resolve(result?.result);
      transaction.onerror = () => reject(transaction.error || new Error("Falha ao gravar o papel de parede."));
      transaction.onabort = () => reject(transaction.error || new Error("Gravação do papel de parede cancelada."));
    });
  } finally {
    database.close();
  }
}

export function readWallpaper() {
  return transact("readonly", store => store.get(WALLPAPER_KEY));
}

export function writeWallpaper(blob) {
  return transact("readwrite", store => {
    store.put(blob, WALLPAPER_KEY);
  });
}

export function deleteWallpaper() {
  return transact("readwrite", store => {
    store.delete(WALLPAPER_KEY);
  });
}
