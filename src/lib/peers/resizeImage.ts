/*
 * Shrinks a chosen photo in the browser before upload:
 * a centred square, 512 x 512 pixels, saved as JPEG.
 * This keeps uploads small (usually under 100 KB) and removes
 * hidden photo data such as GPS location, because the canvas
 * only copies the pixels.
 */

const OUTPUT_SIZE = 512;
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

export async function resizeToSquareJpeg(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a photo (JPG or PNG).");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("This photo is too large. Please choose one under 15 MB.");
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("This photo could not be opened. Please try a JPG or PNG."));
      el.src = url;
    });

    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser could not prepare this photo.");
    ctx.drawImage(img, sx, sy, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Your browser could not prepare this photo."))),
        "image/jpeg",
        0.85
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
