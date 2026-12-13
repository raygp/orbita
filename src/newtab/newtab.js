import { initializeAppearance } from "../modules/appearance/controller.js";
import {
  getCategoryBookmarks,
  getFolderPath,
  getLooseBookmarks,
  getRootFolders,
  indexFolderTree,
  isFolder,
  LOOSE_BOOKMARKS_ID
} from "../modules/bookmarks/tree.js";
import { getFaviconUrl } from "../modules/bookmarks/favicons.js";
import { currentLanguage, initializeLanguage, translateText } from "../modules/i18n.js";

const elements = {
  categories: document.querySelector("#categories"),
  folderNavigation: document.querySelector("#folder-navigation"),
  bookmarkGrid: document.querySelector("#bookmark-grid"),
  searchForm: document.querySelector("#search-form"),
  searchInput: document.querySelector("#search-input")
};
const providers = {
  google: "https://www.google.com/search", bing: "https://www.bing.com/search",
  duckduckgo: "https://duckduckgo.com/"
};
document.addEventListener("copy", event => event.preventDefault());
const LAST_CATEGORY_KEY = "orbita.lastCategory.v1";
let tree = [];
let folders = new Map();
let parents = new Map();
let selectedId = null;
let loading = false;
let reloadPending = false;
let ready = false;
let categoryChanged = false;

function safeBookmarkUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:", "ftp:", "file:"].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

function button(label, className, callback) {
  const element = document.createElement("button");
  element.type = "button";
  element.className = className;
  element.textContent = label;
  element.addEventListener("click", callback);
  return element;
}
function t(text) { return translateText(text, currentLanguage()); }

function selectCategory(id) {
  selectedId = id;
  categoryChanged = true;
  void chrome.storage.local.set({ [LAST_CATEGORY_KEY]: id }).catch(error => {
    console.error("Órbita: não foi possível salvar a categoria atual.", error);
  });
  render();
}

function renderCategories() {
  elements.categories.replaceChildren();
  const rootFolders = getRootFolders(tree);
  for (const folder of rootFolders) {
    const inSelectedPath = getFolderPath(selectedId, folders, parents).some(item => item.id === folder.id);
    const item = button(folder.title?.trim() || t("Pasta sem nome"), `category${inSelectedPath ? " active" : ""}`, () => selectCategory(folder.id));
    if (inSelectedPath) item.setAttribute("aria-current", "page");
    elements.categories.append(item);
  }
  if (getLooseBookmarks(tree).length) {
    const active = selectedId === LOOSE_BOOKMARKS_ID;
    const item = button(t("Favoritos sem pasta"), `category${active ? " active" : ""}`, () => selectCategory(LOOSE_BOOKMARKS_ID));
    if (active) item.setAttribute("aria-current", "page");
    elements.categories.append(item);
  }
}

function renderFolderNavigation() {
  elements.folderNavigation.replaceChildren();
  if (!selectedId || selectedId === LOOSE_BOOKMARKS_ID) return;
  const path = getFolderPath(selectedId, folders, parents);
  const appendSeparator = () => {
    const separator = document.createElement("span");
    separator.className = "folder-separator";
    separator.setAttribute("aria-hidden", "true");
    separator.textContent = "›";
    elements.folderNavigation.append(separator);
  };
  // Top-level folders are already visible in the category row.
  path.slice(1).forEach((folder, index) => {
    const title = folder.title?.trim() || t("Pasta sem nome");
    if (index > 0) appendSeparator();
    if (index === path.length - 2) {
      const current = document.createElement("span");
      current.className = "folder-current";
      current.textContent = title;
      current.setAttribute("aria-current", "location");
      elements.folderNavigation.append(current);
      return;
    }
    const item = button(title, "folder-button", () => selectCategory(folder.id));
    item.title = title;
    elements.folderNavigation.append(item);
  });
  const folder = folders.get(selectedId);
  const childFolders = (folder?.children || []).filter(isFolder);
  if (childFolders.length && path.length > 1) appendSeparator();
  for (const [index, child] of childFolders.entries()) {
    if (index > 0) {
      const separator = document.createElement("span");
      separator.className = "folder-separator folder-choice-separator";
      separator.setAttribute("aria-hidden", "true");
      separator.textContent = "·";
      elements.folderNavigation.append(separator);
    }
    const title = child.title?.trim() || t("Pasta sem nome");
    const item = button(title, "folder-button", () => selectCategory(child.id));
    item.title = title;
    item.setAttribute("aria-label", `${t("Abrir pasta")}: ${title}`);
    elements.folderNavigation.append(item);
  }
}

function createBookmarkCard(bookmark) {
  const url = safeBookmarkUrl(bookmark.url);
  const titleText = bookmark.title?.trim() || bookmark.url || t("Favorito sem título");
  const anchor = document.createElement(url ? "a" : "div");
  anchor.className = "bookmark-card";
  anchor.title = titleText;
  if (url) {
    anchor.href = url;
    anchor.rel = "noopener noreferrer";
  }
  const icon = document.createElement("span");
  icon.className = "bookmark-icon";
  const fallback = () => {
    const first = titleText.trim().charAt(0).toLocaleUpperCase("pt-BR") || "?";
    icon.textContent = first;
    icon.classList.add("bookmark-icon-fallback");
  };
  if (url) {
    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    if (new URL(url).hostname === "chatgpt.com") {
      image.classList.add("bookmark-favicon-light");
    }
    image.src = getFaviconUrl(url);
    image.addEventListener("error", () => { image.remove(); fallback(); }, { once: true });
    icon.append(image);
  } else fallback();
  const title = document.createElement("span");
  title.className = "bookmark-title";
  title.textContent = titleText;
  anchor.append(icon, title);
  return anchor;
}

function renderBookmarks() {
  elements.bookmarkGrid.replaceChildren();
  const bookmarks = getCategoryBookmarks(selectedId, tree, folders);
  if (!bookmarks.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = selectedId === null
      ? t("Crie uma pasta nos favoritos do navegador para começar.")
      : selectedId === LOOSE_BOOKMARKS_ID
        ? t("Não há favoritos diretamente nos contêineres do navegador.")
        : t("Esta pasta ainda não contém favoritos.");
    elements.bookmarkGrid.append(empty);
    return;
  }
  for (const bookmark of bookmarks) elements.bookmarkGrid.append(createBookmarkCard(bookmark));
}

function render() {
  renderCategories();
  renderFolderNavigation();
  renderBookmarks();
  elements.bookmarkGrid.setAttribute("aria-busy", "false");
}

async function loadBookmarks() {
  if (loading) { reloadPending = true; return; }
  loading = true;
  let rendered = false;
  try {
    const result = await chrome.bookmarks.getTree();
    tree = Array.isArray(result) ? result : [];
    ({ folders, parents } = indexFolderTree(tree));
    if (!ready) {
      const requestedCategory = chrome.storage.local.get(LAST_CATEGORY_KEY).catch(error => {
        console.error("Órbita: não foi possível ler a última categoria; usando a primeira disponível.", error);
        return {};
      });
      selectedId = chooseAvailableCategory(null);
      ready = true;
      render();
      rendered = true;
      const saved = await requestedCategory;
      const requestedId = saved[LAST_CATEGORY_KEY] ?? null;
      if (!categoryChanged) {
        const preferredId = chooseAvailableCategory(requestedId);
        if (preferredId !== selectedId) {
          selectedId = preferredId;
          render();
          rendered = true;
        }
      }
      if (selectedId !== requestedId) void saveSelectedCategory(selectedId, "inicial");
    } else {
      const valid = chooseAvailableCategory(selectedId);
      if (valid !== selectedId) {
        selectedId = valid;
        void saveSelectedCategory(selectedId, "após a atualização");
      }
    }
    if (!rendered) render();
  } catch (error) {
    console.error("Órbita: não foi possível carregar os favoritos.", error);
    elements.bookmarkGrid.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = t("Não foi possível carregar os favoritos. Confira a permissão de favoritos da extensão.");
    elements.bookmarkGrid.append(message);
    elements.bookmarkGrid.setAttribute("aria-busy", "false");
  } finally {
    loading = false;
    if (reloadPending) { reloadPending = false; void loadBookmarks(); }
  }
}

function chooseAvailableCategory(requestedId) {
  const loose = getLooseBookmarks(tree);
  if (requestedId === LOOSE_BOOKMARKS_ID && loose.length) return requestedId;
  if (requestedId !== null && folders.has(requestedId)) return requestedId;
  return getRootFolders(tree)[0]?.id ?? (loose.length ? LOOSE_BOOKMARKS_ID : null);
}

function saveSelectedCategory(id, context) {
  void chrome.storage.local.set({ [LAST_CATEGORY_KEY]: id }).catch(error => {
    console.error(`Órbita: não foi possível salvar a categoria ${context}.`, error);
  });
}

let appearance = null;
elements.searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const query = elements.searchInput.value.trim();
  if (!query) return;
  const engine = appearance?.getSettings()?.search?.engine;
  const searchUrl = new URL(providers[engine] || providers.google);
  searchUrl.searchParams.set("q", query);
  window.location.assign(searchUrl.toString());
});

// Start independent startup work without making bookmarks wait for settings or wallpaper I/O.
void initializeLanguage();
void initializeAppearance().then(result => { appearance = result; }).catch(error => {
  console.error("Órbita: não foi possível inicializar a aparência.", error);
});

for (const eventName of ["onCreated", "onRemoved", "onChanged", "onMoved", "onChildrenReordered", "onImportEnded"]) {
  const event = chrome.bookmarks[eventName];
  event?.addListener(loadBookmarks);
}
void loadBookmarks();
