import {
  DEFAULT_SETTINGS,
  applySettings,
  loadSettings,
  normalizeSettings,
  saveSettings
} from "./settings.js";
import { deleteWallpaper, readWallpaper, writeWallpaper } from "./wallpaper-store.js";

const dialog = document.querySelector("#settings-panel");
const fileInput = document.querySelector("#wallpaper-file");
const wallpaperStatus = document.querySelector("#wallpaper-status");
const saveStatus = document.querySelector("#settings-save-status");
const componentFields = {
  mode: document.querySelector("#component-mode"),
  color: document.querySelector("#component-color"),
  opacity: document.querySelector("#component-opacity"),
  blur: document.querySelector("#component-blur"),
  border: document.querySelector("#component-border"),
  radius: document.querySelector("#component-radius")
};

let settings = normalizeSettings(DEFAULT_SETTINGS);
let selectedComponent = "categories";
let storedWallpaperUrl = null;
let previewWallpaperUrl = null;
let selectedWallpaperFile = null;
let previewSequence = 0;
let saveTimer = null;
let saveQueue = Promise.resolve();

function readPath(path) {
  return path.split(".").reduce((value, key) => value?.[key], settings);
}

function writePath(path, value) {
  const keys = path.split(".");
  const target = keys.slice(0, -1).reduce((object, key) => object[key], settings);
  target[keys.at(-1)] = value;
}

function updateOutputs() {
  for (const output of document.querySelectorAll("[data-output]")) {
    const path = output.dataset.output;
    const value = readPath(path);
    const unit = path === "wallpaper.dim" || path === "wallpaper.x" || path === "wallpaper.y"
      ? "%"
      : path === "grid.columns" ? " col."
        : " px";
    output.value = `${value}${unit}`;
    output.textContent = output.value;
  }
}

function syncSettingsFields() {
  for (const field of document.querySelectorAll("[data-setting]")) {
    const value = readPath(field.dataset.setting);
    if (field.type === "checkbox") field.checked = Boolean(value);
    else field.value = String(value);
  }
  updateOutputs();
}

function syncComponentFields() {
  const component = settings.components[selectedComponent];
  for (const [key, field] of Object.entries(componentFields)) {
    field.value = String(component[key]);
  }
  document.querySelector("#component-opacity-output").value = `${component.opacity}%`;
  document.querySelector("#component-opacity-output").textContent = `${component.opacity}%`;
  document.querySelector("#component-blur-output").value = `${component.blur} px`;
  document.querySelector("#component-blur-output").textContent = `${component.blur} px`;
  document.querySelector("#component-radius-output").value = `${component.radius} px`;
  document.querySelector("#component-radius-output").textContent = `${component.radius} px`;
}

function announceSave(message) {
  saveStatus.textContent = message;
}

function queueSave() {
  clearTimeout(saveTimer);
  announceSave("Salvando alterações…");
  saveTimer = setTimeout(() => {
    const snapshot = normalizeSettings(settings);
    saveQueue = saveQueue
      .then(() => saveSettings(snapshot))
      .then(() => announceSave("Alterações salvas neste dispositivo."))
      .catch(error => {
        console.error("Órbita: não foi possível salvar as configurações.", error);
        announceSave("Não foi possível salvar. Verifique o espaço disponível.");
      });
  }, 180);
}

function applyCurrentAppearance() {
  applySettings(settings, previewWallpaperUrl || storedWallpaperUrl);
}

function handleSettingChange(field) {
  const value = field.type === "checkbox" ? field.checked
    : field.type === "range" ? Number(field.value)
      : field.value;
  writePath(field.dataset.setting, value);
  settings = normalizeSettings(settings);
  updateOutputs();
  applyCurrentAppearance();
  queueSave();
}

async function restoreWallpaper() {
  try {
    const blob = await readWallpaper();
    if (settings.wallpaper.enabled && blob instanceof Blob) {
      storedWallpaperUrl = URL.createObjectURL(blob);
      wallpaperStatus.textContent = "Papel de parede local carregado.";
    } else if (settings.wallpaper.enabled) {
      settings.wallpaper.enabled = false;
      await saveSettings(settings);
    }
  } catch (error) {
    console.error("Órbita: não foi possível restaurar o papel de parede.", error);
    wallpaperStatus.textContent = "Não foi possível abrir o papel de parede salvo.";
  }
  applyCurrentAppearance();
}

async function previewSelectedFile() {
  const file = fileInput.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    wallpaperStatus.textContent = "Escolha um arquivo de imagem compatível.";
    fileInput.value = "";
    return;
  }

  const sequence = ++previewSequence;
  if (previewWallpaperUrl) URL.revokeObjectURL(previewWallpaperUrl);
  selectedWallpaperFile = file;
  previewWallpaperUrl = URL.createObjectURL(file);
  document.querySelector("#apply-wallpaper").disabled = true;
  wallpaperStatus.textContent = `Pré-visualizando ${file.name}…`;

  try {
    const image = new Image();
    image.src = previewWallpaperUrl;
    await image.decode();
    if (sequence !== previewSequence) return;
    document.querySelector("#apply-wallpaper").disabled = false;
    wallpaperStatus.textContent = `Prévia pronta: ${file.name} (${formatBytes(file.size)}).`;
    applyCurrentAppearance();
  } catch (error) {
    if (sequence !== previewSequence) return;
    URL.revokeObjectURL(previewWallpaperUrl);
    previewWallpaperUrl = null;
    selectedWallpaperFile = null;
    document.querySelector("#apply-wallpaper").disabled = true;
    wallpaperStatus.textContent = "Não foi possível abrir esta imagem.";
    console.error("Órbita: arquivo de papel de parede inválido.", error);
  }
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function applySelectedWallpaper() {
  if (!selectedWallpaperFile || !previewWallpaperUrl) return;
  const applyButton = document.querySelector("#apply-wallpaper");
  applyButton.disabled = true;
  wallpaperStatus.textContent = "Salvando imagem local…";
  try {
    await writeWallpaper(selectedWallpaperFile);
    if (storedWallpaperUrl) URL.revokeObjectURL(storedWallpaperUrl);
    storedWallpaperUrl = previewWallpaperUrl;
    previewWallpaperUrl = null;
    selectedWallpaperFile = null;
    settings.wallpaper.enabled = true;
    applyCurrentAppearance();
    await saveSettings(normalizeSettings(settings));
    fileInput.value = "";
    wallpaperStatus.textContent = "Papel de parede aplicado e salvo neste dispositivo.";
    announceSave("Alterações salvas neste dispositivo.");
  } catch (error) {
    applyButton.disabled = false;
    wallpaperStatus.textContent = "Falha ao salvar a imagem. Tente um arquivo menor ou outro formato.";
    console.error("Órbita: não foi possível persistir o papel de parede.", error);
  }
}

async function removeWallpaper() {
  const removeButton = document.querySelector("#remove-wallpaper");
  removeButton.disabled = true;
  try {
    await deleteWallpaper();
    if (storedWallpaperUrl) URL.revokeObjectURL(storedWallpaperUrl);
    if (previewWallpaperUrl) URL.revokeObjectURL(previewWallpaperUrl);
    storedWallpaperUrl = null;
    previewWallpaperUrl = null;
    selectedWallpaperFile = null;
    previewSequence += 1;
    fileInput.value = "";
    settings.wallpaper.enabled = false;
    document.querySelector("#apply-wallpaper").disabled = true;
    applyCurrentAppearance();
    await saveSettings(normalizeSettings(settings));
    wallpaperStatus.textContent = "Imagem removida. A cor de fundo alternativa está ativa.";
    announceSave("Alterações salvas neste dispositivo.");
  } catch (error) {
    wallpaperStatus.textContent = "Não foi possível remover a imagem salva.";
    console.error("Órbita: falha ao remover o papel de parede.", error);
  } finally {
    removeButton.disabled = false;
  }
}

function discardUnappliedPreview() {
  if (!previewWallpaperUrl) return;
  URL.revokeObjectURL(previewWallpaperUrl);
  previewWallpaperUrl = null;
  selectedWallpaperFile = null;
  previewSequence += 1;
  fileInput.value = "";
  document.querySelector("#apply-wallpaper").disabled = true;
  applyCurrentAppearance();
  wallpaperStatus.textContent = storedWallpaperUrl
    ? "Prévia descartada; papel de parede salvo mantido."
    : "Prévia descartada; fundo alternativo ativo.";
}

export async function initializeAppearance() {
  try {
    settings = await loadSettings();
  } catch (error) {
    settings = normalizeSettings(DEFAULT_SETTINGS);
    console.error("Órbita: configurações locais indisponíveis; usando os padrões.", error);
  }
  syncSettingsFields();
  syncComponentFields();
  applyCurrentAppearance();
  await restoreWallpaper();
  window.addEventListener("resize", applyCurrentAppearance, { passive: true });

  for (const field of document.querySelectorAll("[data-setting]")) {
    field.addEventListener(field.type === "range" || field.type === "color" ? "input" : "change", () => handleSettingChange(field));
  }

  document.querySelector("#appearance-target").addEventListener("change", event => {
    selectedComponent = event.target.value;
    syncComponentFields();
  });
  for (const [key, field] of Object.entries(componentFields)) {
    field.addEventListener(field.type === "range" || field.type === "color" ? "input" : "change", () => {
      settings.components[selectedComponent][key] = field.type === "range" ? Number(field.value) : field.value;
      settings = normalizeSettings(settings);
      syncComponentFields();
      applyCurrentAppearance();
      queueSave();
    });
  }

  document.querySelector("#open-settings").addEventListener("click", () => dialog.showModal());
  fileInput.addEventListener("change", () => void previewSelectedFile());
  document.querySelector("#apply-wallpaper").addEventListener("click", () => void applySelectedWallpaper());
  document.querySelector("#remove-wallpaper").addEventListener("click", () => void removeWallpaper());
  dialog.addEventListener("close", discardUnappliedPreview);

  return {
    getSettings: () => settings
  };
}
