import { initializeAppearance } from "../modules/appearance/controller.js";

const elements = {
  categories: document.querySelector("#categories"),
  folderNavigation: document.querySelector("#folder-navigation"),
  bookmarkGrid: document.querySelector("#bookmark-grid"),
  searchForm: document.querySelector("#search-form"),
  searchInput: document.querySelector("#search-input")
};

const searchProviders = {
  google: "https://www.google.com/search",
  bing: "https://www.bing.com/search",
  duckduckgo: "https://duckduckgo.com/"
};

let bookmarkTree = [];
let selectedFolderId = null;
let parentById = new Map();
let folderById = new Map();
let loadInProgress = false;
let reloadRequested = false;

function isFolder(node) {
  return Array.isArray(node.children);
}

function indexTree(nodes, parentId = null) {
  const stack = nodes.map(node => ({ node, parentId })).reverse();
  while (stack.length > 0) {
    const { node, parentId: currentParentId } = stack.pop();
    if (!isFolder(node)) continue;
    folderById.set(node.id, node);
    if (currentParentId !== null) parentById.set(node.id, currentParentId);
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      stack.push({ node: node.children[index], parentId: node.id });
    }
  }
}

function getRootFolders() {
  return bookmarkTree.flatMap(root =>
    (root.children || []).flatMap(container =>
      (container.children || []).filter(isFolder)
    )
  );
}

function getAllBookmarks(nodes = bookmarkTree) {
  const result = [];
  const stack = [...nodes].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (isFolder(node)) {
      for (let index = node.children.length - 1; index >= 0; index -= 1) {
        stack.push(node.children[index]);
      }
    } else if (node.url) {
      result.push(node);
    }
  }
  return result;
}

function getFolderPath(folderId) {
  const path = [];
  let currentId = folderId;
  while (currentId) {
    const folder = folderById.get(currentId);
    if (!folder) break;
    path.unshift(folder);
    currentId = parentById.get(currentId);
  }
  return path;
}

function getSafeBookmarkUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:", "ftp:", "file:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function createButton(label, className, callback) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", callback);
  return button;
}

function renderCategories() {
  elements.categories.replaceChildren();
  const allButton = createButton(
    "Todos",
    `category ${selectedFolderId === null ? "active" : ""}`,
    () => { selectedFolderId = null; render(); }
  );
  if (selectedFolderId === null) allButton.setAttribute("aria-current", "page");
  elements.categories.append(allButton);

  const selectedPath = getFolderPath(selectedFolderId);
  for (const folder of getRootFolders()) {
    const active = selectedPath.some(item => item.id === folder.id);
    const button = createButton(
      folder.title || "Sem nome",
      `category ${active ? "active" : ""}`,
      () => { selectedFolderId = folder.id; render(); }
    );
    if (active) button.setAttribute("aria-current", "page");
    elements.categories.append(button);
  }
}

function renderFolderNavigation() {
  elements.folderNavigation.replaceChildren();
  if (selectedFolderId === null) return;
  const path = getFolderPath(selectedFolderId);
  path.forEach((folder, index) => {
    const current = index === path.length - 1;
    const button = createButton(
      folder.title || "Sem nome",
      `folder-button ${current ? "current" : ""}`,
      () => { selectedFolderId = folder.id; render(); }
    );
    if (current) button.setAttribute("aria-current", "page");
    elements.folderNavigation.append(button);
  });

  const folder = folderById.get(selectedFolderId);
  for (const child of (folder?.children || []).filter(isFolder)) {
    elements.folderNavigation.append(createButton(
      `↳ ${child.title || "Sem nome"}`,
      "folder-button",
      () => { selectedFolderId = child.id; render(); }
    ));
  }
}

function createBookmarkCard(bookmark) {
  const safeUrl = getSafeBookmarkUrl(bookmark.url);
  const card = document.createElement(safeUrl ? "a" : "div");
  card.className = "bookmark-card component-bookmark";
  card.title = bookmark.title || bookmark.url;
  if (safeUrl) {
    card.href = safeUrl;
    card.rel = "noopener noreferrer";
  }

  const icon = document.createElement("span");
  icon.className = "bookmark-icon";
  if (safeUrl) {
    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.src = `chrome://favicon2/?size=64&scale_factor=1x&page_url=${encodeURIComponent(safeUrl)}`;
    image.addEventListener("error", () => {
      image.remove();
      icon.textContent = (bookmark.title || "?").trim().charAt(0).toUpperCase();
      icon.classList.add("bookmark-icon-fallback");
    });
    icon.append(image);
  } else {
    icon.textContent = (bookmark.title || "?").trim().charAt(0).toUpperCase();
    icon.classList.add("bookmark-icon-fallback");
  }

  const title = document.createElement("span");
  title.className = "bookmark-title";
  title.textContent = bookmark.title || bookmark.url;
  card.append(icon, title);
  return card;
}

function renderBookmarks() {
  elements.bookmarkGrid.replaceChildren();
  let bookmarks;
  if (selectedFolderId === null) {
    bookmarks = getAllBookmarks();
  } else {
    const folder = folderById.get(selectedFolderId);
    bookmarks = (folder?.children || []).filter(node => !isFolder(node) && node.url);
  }

  if (bookmarks.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = selectedFolderId === null
      ? "Nenhum favorito encontrado."
      : "Esta pasta não possui favoritos diretos.";
    elements.bookmarkGrid.append(message);
    return;
  }
  for (const bookmark of bookmarks) elements.bookmarkGrid.append(createBookmarkCard(bookmark));
}

function render() {
  renderCategories();
  renderFolderNavigation();
  renderBookmarks();
}

async function loadBookmarks() {
  if (loadInProgress) {
    reloadRequested = true;
    return;
  }
  loadInProgress = true;
  try {
    bookmarkTree = await chrome.bookmarks.getTree();
    parentById = new Map();
    folderById = new Map();
    for (const root of bookmarkTree) {
      for (const container of root.children || []) indexTree(container.children || []);
    }
    if (selectedFolderId !== null && !folderById.has(selectedFolderId)) selectedFolderId = null;
    render();
    elements.bookmarkGrid.setAttribute("aria-busy", "false");
  } catch (error) {
    console.error("Órbita: não foi possível carregar os favoritos.", error);
    elements.bookmarkGrid.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "Não foi possível carregar os favoritos.";
    elements.bookmarkGrid.append(message);
    elements.bookmarkGrid.setAttribute("aria-busy", "false");
  } finally {
    loadInProgress = false;
    if (reloadRequested) {
      reloadRequested = false;
      void loadBookmarks();
    }
  }
}

const appearance = await initializeAppearance();
elements.searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const query = elements.searchInput.value.trim();
  if (!query) return;
  const engine = appearance.getSettings().search.engine;
  const searchUrl = new URL(searchProviders[engine] || searchProviders.google);
  searchUrl.searchParams.set("q", query);
  window.location.assign(searchUrl.toString());
});

chrome.bookmarks.onCreated.addListener(loadBookmarks);
chrome.bookmarks.onRemoved.addListener(loadBookmarks);
chrome.bookmarks.onChanged.addListener(loadBookmarks);
chrome.bookmarks.onMoved.addListener(loadBookmarks);
chrome.bookmarks.onChildrenReordered.addListener(loadBookmarks);
chrome.bookmarks.onImportEnded.addListener(loadBookmarks);
loadBookmarks();
