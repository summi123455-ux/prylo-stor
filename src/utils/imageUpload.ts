export interface CompressImageOptions {
  maxDimension?: number;
  quality?: number;
  preserveAlpha?: boolean;
  maxDataUrlLength?: number;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image file"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unsupported or corrupted image file"));
    img.src = src;
  });
}

function encodeCanvas(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  mimeType: string,
  quality: number
): string {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(targetWidth));
  canvas.height = Math.max(1, Math.round(targetHeight));
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable");
  }
  if (mimeType === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(mimeType, quality);
}

/**
 * Resizes and compresses an uploaded image file in-browser so it saves reliably
 * in localStorage without hitting storage quota limits.
 */
export async function compressImageFile(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  const {
    maxDimension = 840,
    quality = 0.78,
    preserveAlpha = false,
    maxDataUrlLength = 220_000,
  } = options;

  if (file.type === "image/svg+xml") {
    const svgData = await readFileAsDataUrl(file);
    if (svgData.length <= maxDataUrlLength) {
      return svgData;
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    let img: HTMLImageElement;
    try {
      img = await loadImageElement(objectUrl);
    } catch {
      const rawDataUrl = await readFileAsDataUrl(file);
      img = await loadImageElement(rawDataUrl);
    }

    const naturalW = img.naturalWidth || img.width || 640;
    const naturalH = img.naturalHeight || img.height || 640;
    const scale = Math.min(1, maxDimension / Math.max(naturalW, naturalH));
    let width = Math.max(1, Math.round(naturalW * scale));
    let height = Math.max(1, Math.round(naturalH * scale));

    const wantsAlpha =
      preserveAlpha || file.type === "image/png" || file.type === "image/webp";
    const preferredMime = wantsAlpha ? "image/webp" : "image/jpeg";

    let currentQuality = quality;
    let output = encodeCanvas(img, width, height, preferredMime, currentQuality);

    // Fallback to JPEG if browser cannot encode WebP cleanly
    if (wantsAlpha && !output.startsWith("data:image/webp")) {
      output = encodeCanvas(img, width, height, "image/png", 0.9);
      if (output.length > maxDataUrlLength) {
        output = encodeCanvas(img, width, height, "image/jpeg", currentQuality);
      }
    }

    // Step down quality / dimensions if still large for localStorage
    let attempts = 0;
    while (output.length > maxDataUrlLength && attempts < 4) {
      attempts += 1;
      currentQuality = Math.max(0.45, currentQuality - 0.12);
      width = Math.max(240, Math.round(width * 0.8));
      height = Math.max(240, Math.round(height * 0.8));
      const mimeToUse = output.startsWith("data:image/webp") ? "image/webp" : "image/jpeg";
      output = encodeCanvas(img, width, height, mimeToUse, currentQuality);
    }

    return output;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
