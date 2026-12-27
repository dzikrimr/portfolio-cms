"use client";

const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10MB raw file cap

/**
 * Compresses an uploaded image file in-browser to a lightweight WebP/JPEG data URL
 * suitable for direct storage in Neon PostgreSQL without external object storage.
 */
export async function compressImageToDataUrl(
  file: File,
  maxWidth = 1400,
  quality = 0.84
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File must be an image (PNG, JPG, WebP, etc.).");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Image is too large (max 10MB).");
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Failed to read image file."));
      el.src = bitmapUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    ctx.drawImage(img, 0, 0, width, height);

    const webp = canvas.toDataURL("image/webp", quality);
    if (webp.startsWith("data:image/webp")) {
      return webp;
    }
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
