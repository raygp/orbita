import { DEFAULT_SETTINGS, applySettings, loadSettings, normalizeSettings, saveSettings } from "./settings.js";
import { createSettingsBackup, parseSettingsBackup } from "./settings.js";
import { deleteWallpaper, readWallpaper, writeWallpaper } from "./wallpaper-store.js";
import { applyLanguage, currentLanguage, saveLanguage, translateText } from "../i18n.js";

const dialog = document.querySelector("#settings-panel");
const fileInput = document.querySelector("#wallpaper-file");
const wallpaperStatus = document.querySelector("#wallpaper-status");
const saveStatus = document.querySelector("#settings-save-status");
const transferStatus = document.querySelector("#settings-transfer-status");
const settingsFileInput = document.querySelector("#settings-file");
let settings = normalizeSettings(DEFAULT_SETTINGS);
let storedUrl = null;
let previewUrl = null;
let selectedFile = null;
let previewGeneration = 0;
let wallpaperRevision = 0;
let wallpaperBusy = false;
let saveTimer;
let saveQueue = Promise.resolve();

function getPath(path) { return path.split(".").reduce((value, key) => value?.[key], settings); }
function setPath(path, value) {
  const parts = path.split(".");
  const target = parts.slice(0, -1).reduce((object, key) => object[key], settings);
  target[parts.at(-1)] = value;
}
function syncFields() {
  for (const field of document.querySelectorAll("[data-setting]")) {
    const value = getPath(field.dataset.setting);
    if (field.type === "checkbox") field.checked = Boolean(value);
    else field.value = String(value ?? "");
  }
  for (const output of document.querySelectorAll("[data-output]")) {
    const path = output.dataset.output;
    const value = getPath(path);
    const unit = path === "wallpaper.dim" || path === "wallpaper.x" || path === "wallpaper.y" || path.endsWith(".opacity") || path.endsWith(".borderOpacity")
      ? "%" : path === "grid.columns" ? " col." : " px";
    output.value = `${value}${unit}`;
    output.textContent = output.value;
  }
}
function apply() { applySettings(settings, previewUrl || storedUrl); }
function announce(message) { saveStatus.textContent = message; }
function setWallpaperBusy(busy) {
  wallpaperBusy = busy;
  fileInput.disabled = busy;
  document.querySelector("#remove-wallpaper").disabled = busy;
  document.querySelector("#export-settings").disabled = busy;
  document.querySelector("#import-settings").disabled = busy;
  document.querySelector("#apply-wallpaper").disabled = busy || !selectedFile || !previewUrl;
}
function persistNow() {
  clearTimeout(saveTimer);
  const snapshot = normalizeSettings(settings);
  saveQueue = saveQueue.catch(() => {}).then(() => saveSettings(snapshot));
  return saveQueue;
}
function queueSave() {
  clearTimeout(saveTimer);
  announce("Salvando alterações…");
  saveTimer = setTimeout(() => {
    persistNow().then(() => announce("Alterações salvas neste dispositivo."))
      .catch(error => { console.error("Órbita: não foi possível salvar as configurações.", error); announce("Não foi possível salvar as configurações locais."); });
  }, 160);
}
function handleField(field) {
  const value = field.type === "checkbox" ? field.checked : field.type === "range" ? Number(field.value) : field.value;
  setPath(field.dataset.setting, value);
  settings = normalizeSettings(settings);
  syncFields();
  apply();
  queueSave();
}
function activateTab(id) {
  for (const tab of document.querySelectorAll("[data-settings-tab]")) {
    const active = tab.dataset.settingsTab === id;
    if (active) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
  for (const section of document.querySelectorAll("[data-settings-section]")) {
    section.hidden = section.dataset.settingsSection !== id;
  }
}
function copyDefaultSection(key) {
  settings[key] = structuredClone(DEFAULT_SETTINGS[key]);
}
function resetSection(section) {
  if (section === "layout") {
    copyDefaultSection("layout");
    copyDefaultSection("grid");
  } else if (section === "wallpaper") {
    const enabled = settings.wallpaper.enabled;
    copyDefaultSection("wallpaper");
    settings.wallpaper.enabled = enabled;
  } else if (section === "colors") {
    copyDefaultSection("colors");
    settings.wallpaper.background = DEFAULT_SETTINGS.wallpaper.background;
  } else if (Object.hasOwn(DEFAULT_SETTINGS, section)) {
    copyDefaultSection(section);
    if (Object.hasOwn(settings.components, section)) {
      settings.components[section] = structuredClone(DEFAULT_SETTINGS.components[section]);
    }
  }
  settings = normalizeSettings(settings);
  syncFields();
  apply();
  queueSave();
}
function updateTabFromKeyboard(event) {
  const tabs = [...document.querySelectorAll("[data-settings-tab]")];
  const index = tabs.indexOf(event.currentTarget);
  const horizontal = document.querySelector(".settings-tabs")?.dataset.orientation === "horizontal";
  const forward = horizontal ? "ArrowRight" : "ArrowDown";
  const backward = horizontal ? "ArrowLeft" : "ArrowUp";
  const step = event.key === forward ? 1 : event.key === backward ? -1 : 0;
  if (!step) return;
  event.preventDefault();
  const next = tabs[(index + step + tabs.length) % tabs.length];
  activateTab(next.dataset.settingsTab);
  next.focus();
}

async function restoreWallpaper() {
  if (!settings.wallpaper.enabled) return;
  const revision = wallpaperRevision;
  try {
    const blob = await readWallpaper();
    // A user action may have replaced or removed the image while IndexedDB was
    // opening. Do not let this older read put a stale Blob URL back on screen.
    if (revision !== wallpaperRevision || !settings.wallpaper.enabled) return;
    if (blob instanceof Blob && blob.type.startsWith("image/")) {
      storedUrl = URL.createObjectURL(blob);
      wallpaperStatus.textContent = "Papel de parede local carregado.";
      apply();
    } else {
      settings.wallpaper.enabled = false;
      await saveSettings(settings);
    }
  } catch (error) {
    if (revision !== wallpaperRevision) return;
    console.error("Órbita: não foi possível restaurar o papel de parede.", error);
    wallpaperStatus.textContent = "Não foi possível abrir o papel de parede salvo.";
  }
  apply();
}
function formatBytes(size) { return size < 1048576 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / 1048576).toFixed(1)} MB`; }
async function previewSelectedFile() {
  const file = fileInput.files?.[0];
  if (!file) return;
  const generation = ++previewGeneration;
  wallpaperRevision += 1;
  if (!file.type.startsWith("image/")) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    selectedFile = null;
    document.querySelector("#apply-wallpaper").disabled = true;
    apply();
    wallpaperStatus.textContent = "Selecione um arquivo de imagem compatível.";
    fileInput.value = "";
    return;
  }
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  selectedFile = file;
  previewUrl = URL.createObjectURL(file);
  const applyButton = document.querySelector("#apply-wallpaper");
  applyButton.disabled = true;
  wallpaperStatus.textContent = `Carregando prévia de ${file.name}…`;
  try {
    const image = new Image();
    image.src = previewUrl;
    await image.decode();
    if (generation !== previewGeneration) return;
    applyButton.disabled = false;
    wallpaperStatus.textContent = `Prévia pronta · ${formatBytes(file.size)}`;
    apply();
  } catch (error) {
    if (generation !== previewGeneration) return;
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    selectedFile = null;
    wallpaperStatus.textContent = "Não foi possível abrir esta imagem.";
    console.error("Órbita: arquivo de papel de parede inválido.", error);
  }
}
async function applyWallpaper() {
  if (wallpaperBusy || !selectedFile || !previewUrl) return;
  wallpaperRevision += 1;
  setWallpaperBusy(true);
  wallpaperStatus.textContent = "Salvando imagem original no dispositivo…";
  try {
    const original = selectedFile;
    const appliedPreviewUrl = previewUrl;
    await writeWallpaper(original);
    if (storedUrl) URL.revokeObjectURL(storedUrl);
    storedUrl = appliedPreviewUrl;

    if (previewUrl === appliedPreviewUrl) {
      previewUrl = null;
      selectedFile = null;
    }
    settings.wallpaper.enabled = true;
    settings = normalizeSettings(settings);
    apply();
    syncFields();
    await persistNow();
    fileInput.value = "";
    wallpaperStatus.textContent = "Papel de parede aplicado e salvo neste dispositivo.";
    announce("Alterações salvas neste dispositivo.");
  } catch (error) {
    wallpaperStatus.textContent = "Não foi possível salvar a imagem no armazenamento local.";
    console.error("Órbita: falha ao salvar o papel de parede.", error);
  } finally {
    setWallpaperBusy(false);
  }
}
async function removeWallpaper() {
  if (wallpaperBusy) return;
  wallpaperRevision += 1;
  setWallpaperBusy(true);
  try {
    await deleteWallpaper();
    if (storedUrl) URL.revokeObjectURL(storedUrl);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    storedUrl = previewUrl = null;
    selectedFile = null;
    previewGeneration += 1;
    fileInput.value = "";
    settings.wallpaper.enabled = false;
    document.querySelector("#apply-wallpaper").disabled = true;
    apply();
    await persistNow();
    wallpaperStatus.textContent = "Imagem removida; cor alternativa ativa.";
    announce("Alterações salvas neste dispositivo.");
  } catch (error) {
    wallpaperStatus.textContent = "Não foi possível remover a imagem salva.";
    console.error("Órbita: falha ao remover papel de parede.", error);
    if (settings.wallpaper.enabled && !storedUrl) void restoreWallpaper();
  } finally { setWallpaperBusy(false); }
}
function discardPreview() {
  if (!previewUrl) return;
  wallpaperRevision += 1;
  URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  selectedFile = null;
  previewGeneration += 1;
  fileInput.value = "";
  document.querySelector("#apply-wallpaper").disabled = true;
  apply();
  wallpaperStatus.textContent = storedUrl ? "Prévia descartada; imagem aplicada mantida." : "Prévia descartada; fundo alternativo ativo.";
}

async function exportSettingsFile() {
  if (wallpaperBusy) return;
  setWallpaperBusy(true);
  transferStatus.textContent = "Preparando arquivo de configurações…";
  try {
    clearTimeout(saveTimer);
    await persistNow();
    const wallpaper = await readWallpaper();
    const backup = await createSettingsBackup(settings, wallpaper, currentLanguage());
    const file = new Blob([JSON.stringify(backup)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orbita-configuracoes-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    transferStatus.textContent = "Arquivo de configurações exportado com sucesso.";
  } catch (error) {
    console.error("Órbita: falha ao exportar configurações.", error);
    transferStatus.textContent = "Não foi possível exportar as configurações.";
  } finally { setWallpaperBusy(false); }
}

async function validateWallpaperImage(blob) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
  } finally { URL.revokeObjectURL(url); }
}

async function importSettingsFile(file) {
  if (!file || wallpaperBusy) return;
  let ownsWallpaperBusy = false;
  transferStatus.textContent = "Lendo arquivo de configurações…";
  try {
    const imported = parseSettingsBackup(await file.text());
    await validateWallpaperImage(imported.wallpaper);
    const previousLanguage = currentLanguage();
    const importedLanguage = imported.language ?? previousLanguage;
    const replaceWallpaper = imported.wallpaper
      ? "O papel de parede salvo também será substituído."
      : "O papel de parede atual será removido, pois não existe no arquivo.";
    const language = currentLanguage();
    const importPrompt = language === "pt-BR"
      ? `Importar estas configurações? As preferências atuais serão substituídas. ${replaceWallpaper}`
      : `Import these settings? Current preferences will be replaced. ${translateText(replaceWallpaper, language)}`;
    if (!window.confirm(importPrompt)) {
      transferStatus.textContent = "Importação cancelada; suas configurações foram mantidas.";
      return;
    }

    if (wallpaperBusy) {
      transferStatus.textContent = "Aguarde o salvamento do papel de parede terminar antes de importar.";
      return;
    }
    wallpaperRevision += 1;
    setWallpaperBusy(true);
    ownsWallpaperBusy = true;
    clearTimeout(saveTimer);
    await saveQueue;
    const previousSettings = structuredClone(settings);
    const previousWallpaper = await readWallpaper();
    try {
      if (imported.wallpaper) await writeWallpaper(imported.wallpaper);
      else await deleteWallpaper();
      await saveSettings(imported.settings);
      await saveLanguage(importedLanguage);
    } catch (error) {
      try {
        if (previousWallpaper instanceof Blob) await writeWallpaper(previousWallpaper);
        else await deleteWallpaper();
      } catch (rollbackError) {
        console.error("Órbita: falha ao restaurar o papel de parede após importação incompleta.", rollbackError);
      }
      try {
        await saveSettings(previousSettings);
        await saveLanguage(previousLanguage);
      } catch (rollbackError) {
        console.error("Órbita: falha ao restaurar as preferências após importação incompleta.", rollbackError);
      }
      settings = previousSettings;
      throw error;
    }

    if (storedUrl) URL.revokeObjectURL(storedUrl);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    storedUrl = imported.wallpaper ? URL.createObjectURL(imported.wallpaper) : null;
    previewUrl = null;
    selectedFile = null;
    previewGeneration += 1;
    fileInput.value = "";
    document.querySelector("#apply-wallpaper").disabled = true;
    settings = imported.settings;
    syncFields();
    apply();
    applyLanguage(importedLanguage);
    wallpaperStatus.textContent = imported.wallpaper ? "Papel de parede restaurado do arquivo." : "Arquivo importado sem papel de parede.";
    transferStatus.textContent = "Configurações importadas com sucesso.";
    announce("Configurações importadas e salvas neste dispositivo.");
  } catch (error) {
    console.error("Órbita: falha ao importar configurações.", error);
    if (settings.wallpaper.enabled && !storedUrl) void restoreWallpaper();
    transferStatus.textContent = error instanceof Error ? error.message : "Não foi possível importar este arquivo.";
  } finally {
    if (ownsWallpaperBusy) setWallpaperBusy(false);
    settingsFileInput.value = "";
  }
}

export async function initializeAppearance() {
  try { settings = await loadSettings(); }
  catch (error) {
    settings = normalizeSettings(DEFAULT_SETTINGS);
    console.error("Órbita: usando aparência padrão após falha ao ler preferências.", error);
  }
  syncFields();
  apply();
  // Wallpaper storage is secondary to the new-tab interface; restore it in the background.
  void restoreWallpaper();
  window.addEventListener("resize", apply, { passive: true });
  const settingsTabList = document.querySelector(".settings-tabs");
  const settingsTabLayout = window.matchMedia("(max-width: 700px)");
  const syncSettingsTabOrientation = () => {
    settingsTabList.dataset.orientation = settingsTabLayout.matches ? "horizontal" : "vertical";
  };
  syncSettingsTabOrientation();
  settingsTabLayout.addEventListener("change", syncSettingsTabOrientation);
  for (const field of document.querySelectorAll("[data-setting]")) {
    field.addEventListener(field.type === "range" || field.type === "color" ? "input" : "change", () => handleField(field));
  }
  for (const tab of document.querySelectorAll("[data-settings-tab]")) {
    tab.addEventListener("click", () => activateTab(tab.dataset.settingsTab));
    tab.addEventListener("keydown", updateTabFromKeyboard);
  }
  for (const button of document.querySelectorAll("[data-reset-section]")) {
    button.addEventListener("click", () => resetSection(button.dataset.resetSection));
  }
  document.querySelector("#reset-all-settings").addEventListener("click", async () => {
    const resetPrompt = currentLanguage() === "pt-BR"
      ? "Restaurar todas as preferências visuais? A imagem de papel de parede salva não será apagada. Enquadramento, posição, escurecimento e cor alternativa voltarão aos padrões."
      : "Reset all appearance settings? The saved wallpaper image will not be deleted. Wallpaper fit, position, dimming, and fallback color will return to their defaults.";
    const accepted = window.confirm(resetPrompt);
    if (!accepted) return;
    const wallpaperEnabled = settings.wallpaper.enabled;
    settings = normalizeSettings(DEFAULT_SETTINGS);
    settings.wallpaper.enabled = wallpaperEnabled;
    syncFields();
    apply();
    try { await persistNow(); announce("Preferências restauradas; papel de parede preservado."); }
    catch (error) { console.error("Órbita: falha ao restaurar preferências.", error); announce("Não foi possível salvar a restauração."); }
  });
  document.querySelector("#open-settings").addEventListener("click", () => dialog.showModal());
  document.querySelector("#close-settings").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", discardPreview);
  fileInput.addEventListener("change", () => void previewSelectedFile());
  document.querySelector("#apply-wallpaper").addEventListener("click", () => void applyWallpaper());
  document.querySelector("#remove-wallpaper").addEventListener("click", () => void removeWallpaper());
  document.querySelector("#export-settings").addEventListener("click", () => void exportSettingsFile());
  document.querySelector("#import-settings").addEventListener("click", () => settingsFileInput.click());
  settingsFileInput.addEventListener("change", () => void importSettingsFile(settingsFileInput.files?.[0]));
  activateTab("wallpaper");
  return { getSettings: () => settings };
}
