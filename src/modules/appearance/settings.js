export const SETTINGS_KEY = "orbita.settings.v1";

export const DEFAULT_SETTINGS = Object.freeze({
  wallpaper: { fit: "cover", x: 50, y: 50, dim: 34, background: "#100d18", enabled: false },
  components: {
    categories: { mode: "transparent", opacity: 40, blur: 12, color: "#100d18", border: "#bda5dc", radius: 24 },
    search: { mode: "translucent", opacity: 68, blur: 18, color: "#100d18", border: "#bda5dc", radius: 18 },
    bookmarks: { mode: "transparent", opacity: 30, blur: 12, color: "#100d18", border: "#bda5dc", radius: 18 },
    panels: { mode: "translucent", opacity: 94, blur: 24, color: "#171321", border: "#bda5dc", radius: 20 }
  },
  grid: { columns: 7, tileWidth: 120, tileHeight: 116, iconSize: 48, gapX: 24, gapY: 18, positionY: 34 },
  search: { engine: "google", width: 600, visible: true }
});

const modes = new Set(["solid", "translucent", "transparent", "custom"]);
const fits = new Set(["cover", "contain"]);
const engines = new Set(["google", "bing", "duckduckgo"]);

function boundedNumber(value, fallback, min, max) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

function validColor(value, fallback) {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
}

export function normalizeSettings(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  const wallpaper = source.wallpaper || {};
  const grid = source.grid || {};
  const search = source.search || {};
  const components = source.components || {};
  const normalized = structuredClone(DEFAULT_SETTINGS);

  normalized.wallpaper = {
    fit: fits.has(wallpaper.fit) ? wallpaper.fit : DEFAULT_SETTINGS.wallpaper.fit,
    x: boundedNumber(wallpaper.x, 50, 0, 100),
    y: boundedNumber(wallpaper.y, 50, 0, 100),
    dim: boundedNumber(wallpaper.dim, 34, 0, 75),
    background: validColor(wallpaper.background, DEFAULT_SETTINGS.wallpaper.background),
    enabled: wallpaper.enabled === true
  };

  for (const key of Object.keys(normalized.components)) {
    const item = components[key] || {};
    const defaults = DEFAULT_SETTINGS.components[key];
    normalized.components[key] = {
      mode: modes.has(item.mode) ? item.mode : defaults.mode,
      opacity: boundedNumber(item.opacity, defaults.opacity, 5, 100),
      blur: boundedNumber(item.blur, defaults.blur, 0, 28),
      color: validColor(item.color, defaults.color),
      border: validColor(item.border, defaults.border),
      radius: boundedNumber(item.radius, defaults.radius, 0, 32)
    };
  }

  normalized.grid = {
    columns: boundedNumber(grid.columns, 7, 2, 10),
    tileWidth: boundedNumber(grid.tileWidth, 120, 88, 190),
    tileHeight: boundedNumber(grid.tileHeight, 116, 86, 190),
    iconSize: boundedNumber(grid.iconSize, 48, 28, 80),
    gapX: boundedNumber(grid.gapX, 24, 4, 48),
    gapY: boundedNumber(grid.gapY, 18, 4, 48),
    positionY: boundedNumber(grid.positionY, 34, 0, 180)
  };
  normalized.search = {
    engine: engines.has(search.engine) ? search.engine : "google",
    width: boundedNumber(search.width, 600, 320, 900),
    visible: search.visible !== false
  };
  return normalized;
}

export async function loadSettings() {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  return normalizeSettings(stored[SETTINGS_KEY]);
}

export async function saveSettings(settings) {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
}

function rgba(hex, alpha) {
  const value = Number.parseInt(hex.slice(1), 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function applySettings(settings, wallpaperUrl = null) {
  const root = document.documentElement;
  const { wallpaper, grid, search } = settings;
  const viewportWidth = window.innerWidth || 1280;
  const horizontalPadding = viewportWidth <= 600 ? 32 : Math.min(64, Math.max(18, viewportWidth * 0.04)) * 2;
  const availableWidth = Math.max(240, viewportWidth - horizontalPadding);
  const responsiveLimit = viewportWidth <= 390 ? 2
    : viewportWidth <= 600 ? 3
      : viewportWidth <= 800 ? 4
        : viewportWidth <= 1100 ? 5 : 10;
  const columns = Math.min(grid.columns, responsiveLimit);
  const tileWidth = Math.min(grid.tileWidth, (availableWidth - grid.gapX * (columns - 1)) / columns);
  const gridWidth = columns * tileWidth + grid.gapX * (columns - 1);
  root.style.setProperty("--wallpaper-color", wallpaper.background);
  root.style.setProperty("--wallpaper-dim", String(wallpaper.dim / 100));
  root.style.setProperty("--wallpaper-fit", wallpaper.fit);
  root.style.setProperty("--wallpaper-position", `${wallpaper.x}% ${wallpaper.y}%`);
  root.style.setProperty("--wallpaper-image", wallpaperUrl ? `url("${wallpaperUrl}")` : "none");
  root.style.setProperty("--grid-columns", String(columns));
  root.style.setProperty("--tile-width", `${tileWidth}px`);
  root.style.setProperty("--grid-max-width", `${gridWidth}px`);
  root.style.setProperty("--tile-height", `${grid.tileHeight}px`);
  root.style.setProperty("--icon-size", `${grid.iconSize}px`);
  root.style.setProperty("--grid-gap-x", `${grid.gapX}px`);
  root.style.setProperty("--grid-gap-y", `${grid.gapY}px`);
  root.style.setProperty("--grid-position-y", `${grid.positionY}px`);
  root.style.setProperty("--search-width", `${search.width}px`);
  document.querySelector("#search-form").hidden = !search.visible;

  for (const [name, component] of Object.entries(settings.components)) {
    const opacity = component.mode === "solid" ? 1
      : component.mode === "transparent" ? 0
        : component.opacity / 100;
    const prefix = `--component-${name}`;
    root.style.setProperty(`${prefix}-background`, rgba(component.color, opacity));
    root.style.setProperty(`${prefix}-border`, rgba(component.border, component.mode === "transparent" ? 0.42 : 0.72));
    root.style.setProperty(`${prefix}-blur`, `${component.mode === "solid" ? 0 : component.blur}px`);
    root.style.setProperty(`${prefix}-radius`, `${component.radius}px`);
  }
}
