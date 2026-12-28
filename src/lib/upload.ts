export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB (batas foto kegiatan & galeri)
export const MAX_PROFILE_PHOTO_BYTES = 3 * 1024 * 1024; // 3 MB khusus foto profil pengurus

export const PROFILE_PHOTO_ROUTE_PREFIX = "/api/foto-pengurus/";
export const PROFILE_PHOTO_KEY_REGEX = /^pengurus-\d+-[a-f0-9-]+\.(jpg|png|webp)$/;

export const MEDIA_ROUTE_PREFIX = "/api/media/";
export const MEDIA_KEY_REGEX = /^media-[a-f0-9-]+\.(jpg|png|webp)$/;

export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB untuk PDF dokumen/juknis
export const DOKUMEN_KEY_REGEX = /^doc-[a-f0-9-]+\.pdf$/;

/** Validasi magic bytes file PDF (%PDF-) */
export function isPdfBuffer(buffer: Uint8Array): boolean {
  if (buffer.length < 5) return false;
  return (
    buffer[0] === 0x25 && // %
    buffer[1] === 0x50 && // P
    buffer[2] === 0x44 && // D
    buffer[3] === 0x46 && // F
    buffer[4] === 0x2d // -
  );
}

export function extToImageContentType(ext: string): string {
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/jpeg";
}

export function extractProfilePhotoKey(fotoProfil: string | null | undefined): string | null {
  if (!fotoProfil || !fotoProfil.startsWith(PROFILE_PHOTO_ROUTE_PREFIX)) return null;
  const key = fotoProfil.slice(PROFILE_PHOTO_ROUTE_PREFIX.length);
  return PROFILE_PHOTO_KEY_REGEX.test(key) ? key : null;
}

export const ALLOWED_IMAGE_MIME = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

/** Validasi magic bytes file gambar agar tidak tertipu ekstensi/MIME palsu */
export function detectImageExtension(buffer: Uint8Array): string | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return ".jpg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return ".png";
  }
  // WebP: RIFF....WEBP
  const riff = String.fromCharCode(buffer[0], buffer[1], buffer[2], buffer[3]);
  const webp = String.fromCharCode(buffer[8], buffer[9], buffer[10], buffer[11]);
  if (riff === "RIFF" && webp === "WEBP") {
    return ".webp";
  }
  return null;
}
