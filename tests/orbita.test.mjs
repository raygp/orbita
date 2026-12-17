import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function importSource(path) {
  const source = await readFile(new URL(path, import.meta.url), "utf8");
  return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
}
const treeModule = await importSource("../src/modules/bookmarks/tree.js");
const faviconModule = await importSource("../src/modules/bookmarks/favicons.js");
const settingModule = await importSource("../src/modules/appearance/settings.js");
const i18nModule = await importSource("../src/modules/i18n.js");
const storageValues = new Map();
globalThis.chrome = { storage: { local: {
  async get(key) { return { [key]: storageValues.get(key) }; },
  async set(values) { for (const [key, value] of Object.entries(values)) storageValues.set(key, structuredClone(value)); }
} } };

const treeFixture = () => [{ id: "0", children: [
  { id: "1", title: "Bookmarks bar", children: [
    { id: "10", title: "Dia a Dia", children: [
      { id: "11", title: "Portal", url: "https://example.com" },
      { id: "12", title: "Ferramentas", children: [
        { id: "13", title: "Editor", url: "https://editor.example" },
        { id: "16", title: "Desenvolvimento", children: [{ id: "17", title: "Referências", children: [{ id: "18", title: "Documentação", url: "https://docs.example" }] }] }
      ] },
      { id: "14", title: "Vazia", children: [] }
    ] },
    { id: "15", title: "Sem título", url: "https://untitled.example" }
  ] },
  { id: "2", title: "Other bookmarks", children: [
    { id: "20", title: "Estudos", children: [{ id: "21", title: "Artigo", url: "https://study.example" }] },
    { id: "22", title: "Direto", url: "https://loose.example" }
  ] },
  { id: "3", title: "Mobile bookmarks", children: [] }
] }];

test("categorias usam pastas reais de todos os contêineres sem expor os contêineres", () => {
  const tree = treeFixture();
  assert.deepEqual(treeModule.getRootFolders(tree).map(folder => folder.id), ["10", "20"]);
  assert.deepEqual(treeModule.getLooseBookmarks(tree).map(item => item.id), ["15", "22"]);
  const { folders, parents } = treeModule.indexFolderTree(tree);
  assert.equal(folders.has("1"), false);
  assert.equal(folders.has("2"), false);
  assert.deepEqual(treeModule.getFolderPath("12", folders, parents).map(folder => folder.title), ["Dia a Dia", "Ferramentas"]);
  assert.deepEqual(treeModule.getFolderPath("17", folders, parents).map(folder => folder.title), ["Dia a Dia", "Ferramentas", "Desenvolvimento", "Referências"]);
  assert.equal(treeModule.getCategoryBookmarks("17", tree, folders)[0].id, "18");
  assert.equal(treeModule.getCategoryBookmarks("10", tree, folders).length, 1);
  assert.equal(treeModule.getCategoryBookmarks("12", tree, folders)[0].id, "13");
  assert.deepEqual(treeModule.getCategoryBookmarks("14", tree, folders), []);
});

test("seleção inicial persiste categoria válida, favoritos soltos e fallback após remoção", () => {
  const tree = treeFixture();
  assert.equal(treeModule.chooseValidCategory("20", tree), "20");
  assert.equal(treeModule.chooseValidCategory("ausente", tree), "10");
  assert.equal(treeModule.chooseValidCategory(treeModule.LOOSE_BOOKMARKS_ID, tree), treeModule.LOOSE_BOOKMARKS_ID);
  const noFolders = [{ id: "0", children: [{ id: "1", children: [{ id: "2", url: "https://one.example" }] }] }];
  assert.equal(treeModule.chooseValidCategory("10", noFolders), treeModule.LOOSE_BOOKMARKS_ID);
  const empty = [{ id: "0", children: [{ id: "1", children: [] }] }];
  assert.equal(treeModule.chooseValidCategory("removida", empty), null);
  assert.equal(treeModule.chooseValidCategory(null, empty), null);
});

test("normalização limita valores inválidos e mantém mecanismos e modos permitidos", () => {
  const settings = settingModule.normalizeSettings({
    layout: { categoriesY: -100, searchY: "bad", gridY: 300 },
    categories: { fontSize: 500, text: "url(javascript:alert(1))", opacity: -1 },
    search: { engine: "invalid", visible: "false", width: 2000 },
    grid: { columns: 80, align: "start" },
    components: { bookmarks: { mode: "url" } }
  });
  assert.deepEqual(settings.layout, { categoriesY: -30, searchY: 0, gridY: 50 });
  assert.equal(settings.categories.fontSize, 22);
  assert.equal(settings.categories.text, settingModule.DEFAULT_SETTINGS.categories.text);
  assert.equal(settings.categories.opacity, 0);
  assert.equal(settings.search.engine, "google");
  assert.equal(settings.search.visible, true);
  assert.equal(settings.search.width, 1200);
  assert.equal(settings.grid.columns, 12);
  assert.equal(settings.grid.align, "center");
  assert.equal(settings.components.bookmarks.mode, "custom");
});

test("idioma padrão é inglês e a interface pode alternar para português", () => {
  assert.equal(i18nModule.normalizeLanguage(undefined), "en");
  assert.equal(i18nModule.normalizeLanguage("invalid"), "en");
  assert.equal(i18nModule.normalizeLanguage("pt-BR"), "pt-BR");
  assert.equal(i18nModule.translateText("Personalizar espaço", "en"), "Customize your space");
  assert.equal(i18nModule.translateText("Customize your space", "pt-BR"), "Personalizar espaço");
  assert.equal(i18nModule.translateText("Nome de pasta do usuário", "en"), "Nome de pasta do usuário");
});

test("preferência de idioma é salva e recuperada localmente com fallback seguro", async () => {
  assert.equal(await i18nModule.loadLanguage(), "en");
  await i18nModule.saveLanguage("pt-BR");
  assert.equal(await i18nModule.loadLanguage(), "pt-BR");
  await i18nModule.saveLanguage("xx");
  assert.equal(await i18nModule.loadLanguage(), "en");
});

test("transparência de borda é independente por componente e valores inválidos voltam ao padrão", () => {
  const settings = settingModule.normalizeSettings({
    categories: { borderTransparent: true },
    search: { borderTransparent: true },
    bookmarks: { borderTransparent: true },
    colors: { panels: { borderTransparent: true } }
  });
  assert.equal(settings.categories.borderTransparent, true);
  assert.equal(settings.search.borderTransparent, true);
  assert.equal(settings.bookmarks.borderTransparent, true);
  assert.equal(settings.colors.panels.borderTransparent, true);
  assert.equal(settingModule.normalizeSettings({ categories: { borderTransparent: "yes" } }).categories.borderTransparent, false);
});

test("preferências da versão anterior migram dimensões, posição, cores e modos", () => {
  const previous = settingModule.normalizeSettings({
    components: {
      categories: { mode: "solid", color: "#112233", border: "#223344", opacity: 77, blur: 4, radius: 18 },
      search: { mode: "translucent", color: "#334455", border: "#445566", opacity: 61, blur: 8, radius: 15 },
      bookmarks: { mode: "transparent", color: "#556677", border: "#667788", opacity: 42, blur: 6, radius: 12 },
      panels: { mode: "solid", color: "#778899", border: "#8899aa", opacity: 90, blur: 13, radius: 24 }
    },
    grid: { columns: 4, tileWidth: 104, tileHeight: 110, iconSize: 46, gapX: 20, gapY: 14, positionY: 36 },
    search: { engine: "bing", width: 520 }
  });
  assert.equal(previous.bookmarks.width, 104);
  assert.equal(previous.bookmarks.height, 110);
  assert.equal(previous.bookmarks.iconSize, 46);
  assert.equal(previous.layout.gridY, 4);
  assert.equal(previous.search.width, 520);
  assert.equal(previous.search.engine, "bing");
  assert.equal(previous.categories.background, "#112233");
  assert.equal(previous.bookmarks.background, "#556677");
  assert.equal(previous.components.bookmarks.mode, "transparent");
  assert.equal(previous.colors.panels.background, "#778899");
});

test("a paleta manual é persistida e aplicada de forma consistente ao layout", async () => {
  const preferences = settingModule.normalizeSettings({
    colors: { text: "#112233", muted: "#445566", accent: "#667788", surface: "#223344", border: "#8899aa", selectedText: "#ffffff" },
    categories: { opacity: 0 },
    search: { opacity: 100 },
    layout: { categoriesY: 12, searchY: -8, gridY: 19 },
    grid: { columns: 5, align: "space-evenly" },
    wallpaper: { enabled: true, fit: "contain", x: 23, y: 74 }
  });
  await settingModule.saveSettings(preferences);
  const loaded = await settingModule.loadSettings();
  assert.deepEqual(loaded, preferences);
  const vars = new Map();
  const root = { style: { setProperty(key, value) { vars.set(key, value); } } };
  globalThis.document = {
    documentElement: root,
    querySelector(selector) { assert.equal(selector, "#search-form"); return { hidden: false }; }
  };
  globalThis.window = { innerWidth: 1280 };
  settingModule.applySettings(loaded, "blob:wallpaper-preview");
  assert.equal(vars.get("--category-text"), "#112233");
  assert.equal(vars.get("--search-text"), "#112233");
  assert.equal(vars.get("--search-placeholder"), "#445566");
  assert.equal(vars.get("--category-selected-text"), "#ffffff");
  assert.equal(vars.get("--category-background"), "rgba(34, 51, 68, 0)");
  assert.equal(vars.get("--category-selected-background"), "rgba(102, 119, 136, 0)");
  assert.match(vars.get("--search-background"), /, 1\)$/);
  assert.equal(vars.get("--bookmark-text"), "#112233");
  assert.equal(vars.get("--bookmark-background"), "rgba(34, 51, 68, 0.26)");
  assert.equal(vars.get("--bookmark-border"), "rgba(136, 153, 170, 0.24)");
  assert.equal(vars.get("--bookmark-accent"), "#667788");
  assert.equal(vars.get("--categories-y"), "12vh");
  assert.equal(vars.get("--search-y"), "-8vh");
  assert.equal(vars.get("--grid-y"), "19vh");
  assert.equal(vars.get("--grid-align"), "space-evenly");
  assert.equal(vars.get("--wallpaper-image"), 'url("blob:wallpaper-preview")');
  assert.equal(Object.hasOwn(loaded.colors, "autoFromWallpaper"), false);
});

test("exportação e importação preservam preferências e bytes originais do papel de parede", async () => {
  const inputSettings = settingModule.normalizeSettings({
    categories: { borderTransparent: true, borderOpacity: 83 },
    search: { engine: "duckduckgo", width: 735 },
    wallpaper: { enabled: true, fit: "contain", x: 21, y: 67 }
  });
  const originalWallpaper = new Blob([new Uint8Array([0, 15, 127, 255])], { type: "image/png" });
  const backup = await settingModule.createSettingsBackup(inputSettings, originalWallpaper, "pt-BR");
  const restored = settingModule.parseSettingsBackup(JSON.stringify(backup));
  assert.deepEqual(restored.settings, inputSettings);
  assert.equal(restored.language, "pt-BR");
  assert.equal(restored.settings.categories.borderTransparent, true);
  assert.equal(restored.wallpaper.type, "image/png");
  assert.deepEqual(new Uint8Array(await restored.wallpaper.arrayBuffer()), new Uint8Array([0, 15, 127, 255]));
  const disabledWallpaper = { ...inputSettings, wallpaper: { ...inputSettings.wallpaper, enabled: false } };
  const disabledBackup = await settingModule.createSettingsBackup(disabledWallpaper, originalWallpaper);
  const disabledRestore = settingModule.parseSettingsBackup(JSON.stringify(disabledBackup));
  assert.equal(disabledRestore.settings.wallpaper.enabled, false);
  assert.ok(disabledRestore.wallpaper instanceof Blob);
  assert.throws(() => settingModule.parseSettingsBackup("{}"), /backup de configurações compatível/);
  assert.throws(() => settingModule.parseSettingsBackup(JSON.stringify({ ...backup, language: "xx" })), /Idioma inválido/);
  const legacyBackup = { ...backup };
  delete legacyBackup.language;
  assert.equal(settingModule.parseSettingsBackup(JSON.stringify(legacyBackup)).language, null);
  assert.throws(() => settingModule.parseSettingsBackup(JSON.stringify({ ...backup, wallpaper: { type: "image/png", base64: "%%%" } })), /decodificar/);
});

test("HTML mantém estrutura navegável, IDs únicos e remove marcações antigas", async () => {
  const html = await readFile(new URL("../src/newtab/newtab.html", import.meta.url), "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, "IDs HTML duplicados");
  for (const required of ["categories", "search-form", "bookmark-grid", "settings-panel", "wallpaper-file", "reset-all-settings", "export-settings", "import-settings", "settings-file"]) assert.ok(ids.includes(required), `ID ausente: ${required}`);
  assert.doesNotMatch(html, />\s*Todos\s*</i);
  assert.doesNotMatch(html, /YOUR DIGITAL SPACE|<kbd>\s*ENTER\s*<\/kbd>/i);
  assert.equal((html.match(/data-settings-section=/g) || []).length, 7);
  assert.deepEqual([...html.matchAll(/data-settings-tab="([^"]+)"/g)].map(match => match[1]), ["wallpaper", "layout", "colors", "categories", "search", "bookmarks", "general"]);
  assert.match(html, /class="settings-main"[\s\S]*class="settings-sidebar"[\s\S]*class="settings-content"[\s\S]*class="settings-footer"/);
  for (const group of ["Aparência", "Componentes", "Preferências"]) assert.ok(html.includes(`aria-label="${group}"`), `Grupo de configurações ausente: ${group}`);
  assert.match(html, /data-settings-tab="general"/);
  assert.doesNotMatch(html, /settings-panels|data-settings-tab="panels"|data-setting="components\.panels\.(mode|radius)"/);
  assert.doesNotMatch(html, /autoFromWallpaper|Adaptar destaque ao papel de parede/);
  for (const path of ["categories.borderTransparent", "search.borderTransparent", "bookmarks.borderTransparent", "colors.panels.borderTransparent"]) assert.ok(html.includes(`data-setting="${path}"`), `Controle ausente: ${path}`);
});

test("favicon usa endpoint interno MV3 com URL escapada e sem serviço externo", () => {
  const url = faviconModule.getFaviconUrl("https://example.com/path?q=1", {
    getURL: resource => `chrome-extension://extension-id${resource}`
  });
  assert.equal(url, "chrome-extension://extension-id/_favicon/?pageUrl=https%3A%2F%2Fexample.com%2Fpath%3Fq%3D1&size=64");
  assert.doesNotMatch(url, /https?:\/\/(?!example\.com)/);
});

test("manifest permanece MV3 e declara a permissão necessária para favicons", async () => {
  const manifest = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url), "utf8"));
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions, ["bookmarks", "storage", "favicon"]);
  assert.equal(manifest.chrome_url_overrides.newtab, "src/newtab/newtab.html");
  const html = await readFile(new URL("../src/newtab/newtab.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /id="language-select"/);
});

test("wallpaper-store grava, lê e remove o Blob original usando IndexedDB", async () => {
  const values = new Map();
  let storeExists = false;
  const objectStore = {
    put(value, key) { values.set(key, value); return { result: key }; },
    get(key) { return { result: values.get(key) }; },
    delete(key) { values.delete(key); return { result: undefined }; }
  };
  const database = {
    objectStoreNames: { contains: () => storeExists },
    createObjectStore() { storeExists = true; return objectStore; },
    close() {},
    transaction() {
      const tx = { objectStore: () => objectStore };
      queueMicrotask(() => tx.oncomplete?.());
      return tx;
    }
  };
  globalThis.indexedDB = { open() {
    const request = { result: database, transaction: { objectStore: () => objectStore } };
    queueMicrotask(() => { request.onupgradeneeded?.(); request.onsuccess?.(); });
    return request;
  } };
  const store = await importSource("../src/modules/appearance/wallpaper-store.js");
  const blob = new Blob([new Uint8Array([0, 1, 2, 255])], { type: "image/png" });
  await store.writeWallpaper(blob);
  const restored = await store.readWallpaper();
  assert.equal(restored, blob);
  assert.deepEqual(new Uint8Array(await restored.arrayBuffer()), new Uint8Array([0, 1, 2, 255]));
  await store.deleteWallpaper();
  assert.equal(await store.readWallpaper(), undefined);
});
