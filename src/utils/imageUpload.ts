export interface CompressImageOptions {
  maxWidth?: number;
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
 * Reads an image file via FileReader and resizes/compresses it via HTML5 Canvas
 * (default max width 800px, JPEG quality 0.75) into a lightweight Base64 Data URL
 * that saves reliably in localStorage on mobile and desktop browsers.
 */
export async function compressImageFile(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  const {
    maxWidth = 800,
    maxDimension = 1000,
    quality = 0.75,
    preserveAlpha = false,
    maxDataUrlLength = 160_000,
  } = options;

  if (file.type === "image/svg+xml") {
    const svgData = await readFileAsDataUrl(file);
    if (svgData.length <= maxDataUrlLength) {
      return svgData;
    }
  }

  // Primary read via FileReader for universal mobile gallery compatibility
  let img: HTMLImageElement;
  try {
    const rawDataUrl = await readFileAsDataUrl(file);
    img = await loadImageElement(rawDataUrl);
  } catch {
    const objectUrl = URL.createObjectURL(file);
    try {
      img = await loadImageElement(objectUrl);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  const naturalW = img.naturalWidth || img.width || 800;
  const naturalH = img.naturalHeight || img.height || 800;

  const widthScale = maxWidth / naturalW;
  const maxDimScale = maxDimension / Math.max(naturalW, naturalH);
  const scale = Math.min(1, widthScale, maxDimScale);

  let width = Math.max(1, Math.round(naturalW * scale));
  let height = Math.max(1, Math.round(naturalH * scale));

  const preferredMime = preserveAlpha ? "image/webp" : "image/jpeg";
  let currentQuality = quality;
  let output = encodeCanvas(img, width, height, preferredMime, currentQuality);

  // Fallback to PNG/JPEG if WebP alpha encoding isn't supported
  if (preserveAlpha && !output.startsWith("data:image/webp")) {
    output = encodeCanvas(img, width, height, "image/png", 0.9);
    if (output.length > maxDataUrlLength) {
      output = encodeCanvas(img, width, height, "image/jpeg", currentQuality);
    }
  }

  // Step down quality & dimensions if still over quota guard
  let attempts = 0;
  while (output.length > maxDataUrlLength && attempts < 4) {
    attempts += 1;
    currentQuality = Math.max(0.45, currentQuality - 0.1);
    width = Math.max(240, Math.round(width * 0.82));
    height = Math.max(240, Math.round(height * 0.82));
    const mimeToUse = output.startsWith("data:image/webp") ? "image/webp" : "image/jpeg";
    output = encodeCanvas(img, width, height, mimeToUse, currentQuality);
  }

  return output;
}
