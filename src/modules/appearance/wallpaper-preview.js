const MAX_PREVIEW_EDGE = 2880;
const WEBP_QUALITY = 0.92;

// Keep the original image for backups; this smaller WebP is only used as the page background.
export async function createWallpaperPreview(blob) {
  if (!(blob instanceof Blob) || !blob.type.startsWith("image/")) return blob;
  if (typeof createImageBitmap !== "function" || typeof OffscreenCanvas !== "function") return blob;

  let bitmap;
  try {
    bitmap = await createImageBitmap(blob);
    const scale = Math.min(1, MAX_PREVIEW_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return blob;
    context.drawImage(bitmap, 0, 0, width, height);
    const preview = await canvas.convertToBlob({ type: "image/webp", quality: WEBP_QUALITY });
    return preview.type === "image/webp" ? preview : blob;
  } catch (error) {
    console.warn("Órbita: usando a imagem original porque não foi possível preparar uma prévia otimizada.", error);
    return blob;
  } finally {
    bitmap?.close();
  }
}
