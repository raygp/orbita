export const SETTINGS_KEY = "orbita.settings.v1";
const BACKUP_FORMAT = "orbita-settings";
const BACKUP_VERSION = 1;

export const DEFAULT_SETTINGS = Object.freeze({
  wallpaper: { fit: "cover", x: 50, y: 50, dim: 34, background: "#100d18", enabled: false },
  layout: { categoriesY: 0, searchY: 0, gridY: 0 },
  categories: {
    fontSize: 12, height: 38, gap: 5, paddingX: 15, paddingY: 8, radius: 40,
    text: "#e9e4ef", selectedText: "#ffffff", background: "#100d18", selectedBackground: "#81728f",
    border: "#d8cce3", opacity: 38, borderOpacity: 28, borderTransparent: false, blur: 10
  },
  search: {
    engine: "google", visible: true, width: 600, height: 54, fontSize: 14, iconSize: 19,
    padding: 18, radius: 18, background: "#100d18", border: "#d8cce3", text: "#ffffff",
    placeholder: "#c4bdcc", icon: "#cbb6df", opacity: 62, borderOpacity: 32, borderTransparent: false, blur: 16
  },
  bookmarks: {
    width: 120, height: 116, iconSize: 48, fontSize: 12, itemGap: 12, padding: 8,
    radius: 16, text: "#ffffff", background: "#100d18", border: "#d8cce3",
    accent: "#cbb6df", opacity: 26, borderOpacity: 24, borderTransparent: false, blur: 10
  },
  grid: { columns: 7, maxWidth: 1120, gapX: 24, gapY: 18, align: "center" },
  colors: {
    text: "#f4effb", muted: "#c0b6cd", accent: "#c2a0eb", surface: "#171321", border: "#d8cce3",
    selectedText: "#ffffff",
    panels: { background: "#171321", text: "#f4effb", border: "#d8cce3", control: "#24202b", accent: "#b9a0cd", opacity: 93, borderOpacity: 30, borderTransparent: false, blur: 22 }
  },
  components: {
    categories: { mode: "custom", radius: 24 },
    search: { mode: "custom", radius: 18 },
    bookmarks: { mode: "custom", radius: 16 },
    panels: { mode: "custom", radius: 20 }
  }
});

const MODES = new Set(["solid", "translucent", "transparent", "custom"]);
const FITS = new Set(["cover", "contain"]);
const ENGINES = new Set(["google", "bing", "duckduckgo"]);
const ALIGNMENTS = new Set(["center", "space-evenly", "space-around"]);
const COLOR = /^#[\da-f]{6}$/i;

function bounded(value, fallback, min, max) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}

function color(value, fallback) {
  return typeof value === "string" && COLOR.test(value) ? value : fallback;
}

function group(input, defaults, ranges = {}) {
  const result = {};
  for (const [key, fallback] of Object.entries(defaults)) {
    if (typeof fallback === "number") {
      const [min, max] = ranges[key] || [0, 100];
      result[key] = bounded(input?.[key], fallback, min, max);
    } else if (typeof fallback === "boolean") {
      result[key] = input?.[key] === true;
    } else {
      result[key] = color(input?.[key], fallback);
    }
  }
  return result;
}

export function normalizeSettings(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  const defaults = DEFAULT_SETTINGS;
  const normalized = structuredClone(defaults);
  const legacyComponents = source.components || {};
  const legacyCategory = legacyComponents.categories || {};
  const legacySearch = legacyComponents.search || {};
  const legacyBookmarks = legacyComponents.bookmarks || {};
  const legacyPanels = legacyComponents.panels || {};

  normalized.wallpaper = {
    fit: FITS.has(source.wallpaper?.fit) ? source.wallpaper.fit : defaults.wallpaper.fit,
    x: bounded(source.wallpaper?.x, 50, 0, 100),
    y: bounded(source.wallpaper?.y, 50, 0, 100),
    dim: bounded(source.wallpaper?.dim, 34, 0, 75),
    background: color(source.wallpaper?.background, defaults.wallpaper.background),
    enabled: source.wallpaper?.enabled === true
  };
  normalized.layout = {
    categoriesY: bounded(source.layout?.categoriesY, 0, -30, 50),
    searchY: bounded(source.layout?.searchY, 0, -30, 50),
    gridY: bounded(source.layout?.gridY ?? (Number.isFinite(Number(source.grid?.positionY)) ? Number(source.grid.positionY) / 9 : undefined), 0, -30, 50)
  };

  normalized.categories = group({
    background: legacyCategory.color, border: legacyCategory.border, opacity: legacyCategory.opacity,
    borderOpacity: legacyCategory.mode ? (legacyCategory.mode === "transparent" ? 42 : 72) : undefined, borderTransparent: false, blur: legacyCategory.blur,
    radius: legacyCategory.radius, ...source.categories
  }, defaults.categories, {
    fontSize: [9, 22], height: [28, 68], gap: [0, 24], paddingX: [2, 32], paddingY: [0, 20],
    radius: [0, 40], opacity: [0, 100], borderOpacity: [0, 100], blur: [0, 28]
  });
  normalized.search = {
    ...group({
      width: source.search?.width, background: legacySearch.color, border: legacySearch.border,
      opacity: legacySearch.opacity, borderOpacity: legacySearch.mode ? (legacySearch.mode === "transparent" ? 42 : 72) : undefined, borderTransparent: false,
      blur: legacySearch.blur, radius: legacySearch.radius, ...source.search
    }, defaults.search, {
      width: [300, 1200], height: [38, 88], fontSize: [10, 24], iconSize: [12, 36],
      padding: [6, 36], radius: [0, 40], opacity: [0, 100], borderOpacity: [0, 100], blur: [0, 28]
    }),
    engine: ENGINES.has(source.search?.engine) ? source.search.engine : "google",
    visible: source.search?.visible !== false
  };
  normalized.bookmarks = group({
    width: source.bookmarks?.width ?? source.grid?.tileWidth,
    height: source.bookmarks?.height ?? source.grid?.tileHeight,
    iconSize: source.bookmarks?.iconSize ?? source.grid?.iconSize,
    background: legacyBookmarks.color, border: legacyBookmarks.border, opacity: legacyBookmarks.opacity,
    borderOpacity: legacyBookmarks.mode ? (legacyBookmarks.mode === "transparent" ? 42 : 72) : undefined, borderTransparent: false, blur: legacyBookmarks.blur,
    radius: legacyBookmarks.radius, ...source.bookmarks
  }, defaults.bookmarks, {
    width: [56, 320], height: [56, 320], iconSize: [24, 128], fontSize: [9, 20], itemGap: [0, 28],
    padding: [0, 28], radius: [0, 40], opacity: [0, 100], borderOpacity: [0, 100], blur: [0, 28]
  });
  normalized.grid = {
    columns: bounded(source.grid?.columns, defaults.grid.columns, 1, 12),
    maxWidth: bounded(source.grid?.maxWidth, defaults.grid.maxWidth, 280, 1800),
    gapX: bounded(source.grid?.gapX, defaults.grid.gapX, 0, 120),
    gapY: bounded(source.grid?.gapY, defaults.grid.gapY, 0, 120),
    align: ALIGNMENTS.has(source.grid?.align) ? source.grid.align : "center"
  };
  normalized.colors = {
    text: color(source.colors?.text ?? source.categories?.text ?? source.search?.text ?? source.bookmarks?.text ?? source.colors?.panels?.text, defaults.colors.text),
    muted: color(source.colors?.muted ?? source.search?.placeholder, defaults.colors.muted),
    accent: color(source.colors?.accent ?? source.categories?.selectedBackground ?? source.bookmarks?.accent ?? source.colors?.panels?.accent, defaults.colors.accent),
    surface: color(source.colors?.surface ?? source.categories?.background ?? source.search?.background ?? source.bookmarks?.background ?? source.colors?.panels?.background, defaults.colors.surface),
    border: color(source.colors?.border ?? source.categories?.border ?? source.search?.border ?? source.bookmarks?.border ?? source.colors?.panels?.border, defaults.colors.border),
    selectedText: color(source.colors?.selectedText ?? source.categories?.selectedText, defaults.colors.selectedText),
    panels: {
      ...group({
        background: legacyPanels.color, border: legacyPanels.border, opacity: legacyPanels.opacity,
        borderOpacity: legacyPanels.mode ? (legacyPanels.mode === "transparent" ? 42 : 72) : undefined, borderTransparent: false, blur: legacyPanels.blur,
        ...source.colors?.panels
      }, defaults.colors.panels, { opacity: [0, 100], borderOpacity: [0, 100], blur: [0, 32] }),
      control: color(source.colors?.panels?.control, defaults.colors.panels.control)
    }
  };
  normalized.components = {};
  for (const [name, defaultsForComponent] of Object.entries(defaults.components)) {
    const current = source.components?.[name] || {};
    normalized.components[name] = {
      mode: MODES.has(current.mode) ? current.mode : defaultsForComponent.mode,
      radius: bounded(current.radius, defaultsForComponent.radius, 0, 40)
    };
  }
  return normalized;
}

export async function loadSettings() {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  return normalizeSettings(stored[SETTINGS_KEY]);
}

export async function saveSettings(settings) {
  await chrome.storage.local.set({ [SETTINGS_KEY]: normalizeSettings(settings) });
}

function encodeBase64(bytes) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

export async function createSettingsBackup(settings, wallpaper = null, language = "en") {
  let wallpaperData = null;
  if (wallpaper instanceof Blob) {
    if (!wallpaper.type.startsWith("image/")) throw new TypeError("O papel de parede não é uma imagem válida.");
    wallpaperData = { type: wallpaper.type, base64: encodeBase64(new Uint8Array(await wallpaper.arrayBuffer())) };
  }
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    settings: normalizeSettings(settings),
    language: language === "pt-BR" ? "pt-BR" : "en",
    wallpaper: wallpaperData
  };
}

export function parseSettingsBackup(contents) {
  let backup;
  try { backup = JSON.parse(contents); }
  catch { throw new Error("O arquivo não contém um JSON válido."); }
  if (!backup || backup.format !== BACKUP_FORMAT || backup.version !== BACKUP_VERSION || !backup.settings || typeof backup.settings !== "object") {
    throw new Error("Este arquivo não é um backup de configurações compatível do Órbita.");
  }
  if (backup.language !== undefined && backup.language !== "en" && backup.language !== "pt-BR") {
    throw new Error("Idioma inválido no arquivo de configurações.");
  }

  let wallpaper = null;
  if (backup.wallpaper !== null) {
    if (!backup.wallpaper || typeof backup.wallpaper.type !== "string" || !backup.wallpaper.type.startsWith("image/") || typeof backup.wallpaper.base64 !== "string") {
      throw new Error("O papel de parede no arquivo de configurações é inválido.");
    }
    try {
      const binary = atob(backup.wallpaper.base64);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      wallpaper = new Blob([bytes], { type: backup.wallpaper.type });
    } catch {
      throw new Error("Não foi possível decodificar a imagem do arquivo de configurações.");
    }
  }

  const settings = normalizeSettings(backup.settings);
  if (wallpaper === null) settings.wallpaper.enabled = false;
  return { settings, wallpaper, language: backup.language ?? null };
}

function rgba(hex, opacity) {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${opacity / 100})`;
}

export function applySettings(settings, wallpaperUrl = null) {
  const root = document.documentElement;
  const { wallpaper, layout, categories, search, bookmarks, grid, colors } = settings;
  const accent = colors.accent;
  const viewportWidth = window.innerWidth || 1280;
  const shellPadding = viewportWidth <= 600 ? 32 : Math.min(64, Math.max(18, viewportWidth * 0.04)) * 2;
  const available = Math.max(240, viewportWidth - shellPadding);
  const gridAvailable = Math.min(available, grid.maxWidth);
  const columnsBySpace = Math.max(1, Math.floor((gridAvailable + grid.gapX) / (56 + grid.gapX)));
  const columns = Math.min(grid.columns, columnsBySpace);
  const tileWidth = Math.max(56, Math.min(bookmarks.width, (gridAvailable - grid.gapX * (columns - 1)) / columns));
  const naturalGridWidth = columns * tileWidth + grid.gapX * (columns - 1);
  const componentOpacity = (name, opacity) => {
    const mode = settings.components?.[name]?.mode;
    if (mode === "solid") return 100;
    if (mode === "transparent") return 0;
    if (mode === "translucent") return Math.min(opacity, 68);
    return opacity;
  };

  root.style.setProperty("--wallpaper-color", wallpaper.background);
  root.style.setProperty("--wallpaper-dim", String(wallpaper.dim / 100));
  root.style.setProperty("--wallpaper-fit", wallpaper.fit);
  root.style.setProperty("--wallpaper-position", `${wallpaper.x}% ${wallpaper.y}%`);
  root.style.setProperty("--wallpaper-image", wallpaperUrl ? `url("${wallpaperUrl}")` : "none");
  root.style.setProperty("--orbita-text", colors.text);
  root.style.setProperty("--orbita-muted", colors.muted);
  root.style.setProperty("--orbita-accent", accent);

  const vars = {
    "--categories-y": `${layout.categoriesY}vh`, "--search-y": `${layout.searchY}vh`, "--grid-y": `${layout.gridY}vh`,
    "--category-font-size": `${categories.fontSize}px`, "--category-height": `${categories.height}px`,
    "--category-gap": `${categories.gap}px`, "--category-pad-x": `${categories.paddingX}px`,
    "--category-pad-y": `${categories.paddingY}px`, "--category-radius": `${categories.radius}px`,
    "--category-text": colors.text, "--category-selected-text": colors.selectedText,
    "--category-background": rgba(colors.surface, componentOpacity("categories", categories.opacity)),
    "--category-selected-background": rgba(accent, componentOpacity("categories", categories.opacity)),
    "--category-border": rgba(colors.border, categories.borderTransparent ? 0 : categories.borderOpacity), "--category-blur": `${categories.blur}px`,
    "--search-width": `${search.width}px`, "--search-height": `${search.height}px`, "--search-font-size": `${search.fontSize}px`,
    "--search-icon-size": `${search.iconSize}px`, "--search-padding": `${search.padding}px`, "--search-radius": `${search.radius}px`,
    "--search-background": rgba(colors.surface, componentOpacity("search", search.opacity)), "--search-border": rgba(colors.border, search.borderTransparent ? 0 : search.borderOpacity),
    "--search-text": colors.text, "--search-placeholder": colors.muted, "--search-icon": colors.text, "--search-blur": `${search.blur}px`,
    "--bookmark-width": `${tileWidth}px`, "--bookmark-height": `${bookmarks.height}px`, "--bookmark-icon-size": `${bookmarks.iconSize}px`,
    "--bookmark-font-size": `${bookmarks.fontSize}px`, "--bookmark-item-gap": `${bookmarks.itemGap}px`, "--bookmark-padding": `${bookmarks.padding}px`,
    "--bookmark-radius": `${bookmarks.radius}px`, "--bookmark-text": colors.text,
    "--bookmark-background": rgba(colors.surface, componentOpacity("bookmarks", bookmarks.opacity)), "--bookmark-border": rgba(colors.border, bookmarks.borderTransparent ? 0 : bookmarks.borderOpacity),
    "--bookmark-accent": accent, "--bookmark-blur": `${bookmarks.blur}px`,
    "--grid-columns": String(columns), "--grid-max-width": `${Math.min(gridAvailable, naturalGridWidth)}px`,
    "--grid-gap-x": `${grid.gapX}px`, "--grid-gap-y": `${grid.gapY}px`, "--grid-align": grid.align,
    "--panel-background": rgba(colors.surface, componentOpacity("panels", colors.panels.opacity)), "--panel-text": colors.text,
    "--panel-border": rgba(colors.border, colors.panels.borderTransparent ? 0 : colors.panels.borderOpacity), "--panel-control": colors.surface,
    "--panel-accent": accent, "--panel-blur": `${colors.panels.blur}px`,
    "--panel-radius": `${settings.components?.panels?.radius ?? 20}px`,
    "--panel-background-effective": rgba(colors.surface, componentOpacity("panels", colors.panels.opacity))
  };
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);
  document.querySelector("#search-form").hidden = !search.visible;
}
