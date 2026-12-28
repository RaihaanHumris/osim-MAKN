export interface CompressResult {
  file: File;
  compressed: boolean;
  originalBytes: number;
}

const QUALITY_STEPS = [0.88, 0.78, 0.68, 0.56, 0.45];
const MAX_RESIZE_ROUNDS = 4;
const MIN_LONG_EDGE = 800;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gambar tidak dapat dibaca oleh browser."));
    };
    img.src = objectUrl;
  });
}

function replaceExtension(filename: string, ext: string): string {
  const base = filename.replace(/\.[^/.]+$/, "") || "foto";
  return `${base}${ext}`;
}

/**
 * Jika ukuran file melebihi `triggerBytes`, kompres otomatis di browser
 * hingga <= `targetBytes` (default sama dengan `triggerBytes`).
 */
export async function compressImageIfNeeded(
  file: File,
  triggerBytes: number,
  targetBytes: number = triggerBytes
): Promise<CompressResult> {
  const originalBytes = file.size;
  if (originalBytes <= triggerBytes) {
    return { file, compressed: false, originalBytes };
  }

  const img = await loadImage(file);
  const outputMime = file.type === "image/webp" ? "image/webp" : "image/jpeg";
  const outputExt = outputMime === "image/webp" ? ".webp" : ".jpg";

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser tidak mendukung kompresi gambar (canvas tidak tersedia).");
  }

  let bestBlob: Blob | null = null;

  for (let round = 0; round <= MAX_RESIZE_ROUNDS; round++) {
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));

    // Isi latar putih bila mengonversi PNG transparan ke JPEG
    if (outputMime === "image/jpeg") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    for (const quality of QUALITY_STEPS) {
      const blob = await canvasToBlob(canvas, outputMime, quality);
      if (!blob) continue;
      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
      }
      if (blob.size <= targetBytes) {
        return {
          file: new File([blob], replaceExtension(file.name, outputExt), {
            type: outputMime,
            lastModified: Date.now(),
          }),
          compressed: true,
          originalBytes,
        };
      }
    }

    const longEdge = Math.max(width, height);
    if (longEdge <= MIN_LONG_EDGE) break;
    const scale = Math.max(0.8, MIN_LONG_EDGE / longEdge);
    width *= scale;
    height *= scale;
  }

  if (bestBlob && bestBlob.size <= triggerBytes) {
    return {
      file: new File([bestBlob], replaceExtension(file.name, outputExt), {
        type: outputMime,
        lastModified: Date.now(),
      }),
      compressed: true,
      originalBytes,
    };
  }

  throw new Error("Gambar terlalu besar dan gagal dikompres di bawah 5 MB. Gunakan gambar dengan resolusi lebih kecil.");
}

export function formatFileSizeMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
