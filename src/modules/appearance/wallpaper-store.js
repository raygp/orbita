const DATABASE_NAME = "orbita-local-media";
const STORE_NAME = "wallpapers";
const WALLPAPER_KEY = "active";
const WALLPAPER_PREVIEW_KEY = "active-preview-v3";
const LEGACY_WALLPAPER_PREVIEW_KEY = "active-preview";
const PREVIOUS_WALLPAPER_PREVIEW_KEY = "active-preview-v2";

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Falha ao abrir o armazenamento local."));
    request.onblocked = () => reject(new Error("O armazenamento do papel de parede está ocupado."));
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

export function readWallpaperPreview() {
  return transact("readonly", store => store.get(WALLPAPER_PREVIEW_KEY));
}

export function writeWallpaper(blob, preview = null) {
  return transact("readwrite", store => {
    store.put(blob, WALLPAPER_KEY);
    if (preview instanceof Blob) store.put(preview, WALLPAPER_PREVIEW_KEY);
    else store.delete(WALLPAPER_PREVIEW_KEY);
    store.delete(LEGACY_WALLPAPER_PREVIEW_KEY);
    store.delete(PREVIOUS_WALLPAPER_PREVIEW_KEY);
  });
}

export function writeWallpaperPreview(blob) {
  return transact("readwrite", store => {
    store.put(blob, WALLPAPER_PREVIEW_KEY);
    store.delete(LEGACY_WALLPAPER_PREVIEW_KEY);
    store.delete(PREVIOUS_WALLPAPER_PREVIEW_KEY);
  });
}

export function deleteWallpaper() {
  return transact("readwrite", store => {
    store.delete(WALLPAPER_KEY);
    store.delete(WALLPAPER_PREVIEW_KEY);
    store.delete(LEGACY_WALLPAPER_PREVIEW_KEY);
    store.delete(PREVIOUS_WALLPAPER_PREVIEW_KEY);
  });
}
