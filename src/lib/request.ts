const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_IMAGE_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB limit for Vercel Serverless & web performance

const MIME_TO_EXTENSIONS: Record<string, string[]> = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/jpg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'image/avif': ['avif'],
};

export function isValidUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

function sanitizeImageFileName(rawName: string, fallbackExt: string): string | null {
  if (!rawName || rawName.includes('\0')) return null;
  const base = rawName.split(/[/\\]/).pop()?.trim() ?? '';
  if (!base || base === '.' || base === '..') return null;

  const lastDot = base.lastIndexOf('.');
  const rawStem = lastDot > 0 ? base.slice(0, lastDot) : base;
  const rawExt = lastDot > 0 ? base.slice(lastDot + 1).toLowerCase() : fallbackExt;

  const cleanStem = rawStem
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

  const cleanExt = rawExt.replace(/[^a-z0-9]/g, '');
  if (!cleanExt) return null;

  return `${cleanStem || 'image'}.${cleanExt}`;
}

function hasValidImageSignature(bytes: Uint8Array, normalizedMime: string): boolean {
  if (normalizedMime === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (normalizedMime === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (normalizedMime === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  if (normalizedMime === 'image/avif') {
    if (bytes.length < 12) return false;
    // ISO BMFF ftyp box signature
    if (bytes[4] !== 0x66 || bytes[5] !== 0x74 || bytes[6] !== 0x79 || bytes[7] !== 0x70) {
      return false;
    }
    const boxSize = Math.min(
      bytes.length,
      ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0
    );
    if (boxSize < 12) return false;

    const readBrand = (offset: number) =>
      String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);

    const majorBrand = readBrand(8);
    if (majorBrand === 'avif' || majorBrand === 'avis') return true;

    // Check compatible brands starting at byte offset 16 (e.g. mif1 + avif)
    for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
      const brand = readBrand(offset);
      if (brand === 'avif' || brand === 'avis') return true;
    }
    return false;
  }

  return false;
}

export type ImageUploadValidationResult =
  | { ok: true; buffer: Uint8Array; safeName: string; contentType: string }
  | { ok: false; error: string };

/**
 * Validates uploaded image files by presence, size, allowed MIME type, filename extension,
 * and binary file signature (magic bytes) to block spoofed or unsafe uploads.
 */
export async function validateImageUpload(file: unknown): Promise<ImageUploadValidationResult> {
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Please choose a valid image file.' };
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return { ok: false, error: 'File exceeds the 4 MB upload limit. Please compress and retry.' };
  }

  const rawMime = file.type.trim().toLowerCase();
  const allowedExts = MIME_TO_EXTENSIONS[rawMime];
  if (!allowedExts) {
    return {
      ok: false,
      error: 'Unsupported file type. Upload JPG, PNG, WebP, or AVIF images.',
    };
  }

  const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const safeName = sanitizeImageFileName(file.name, allowedExts[0]);
  if (!safeName) {
    return { ok: false, error: 'Invalid image filename.' };
  }

  const ext = safeName.split('.').pop()?.toLowerCase() ?? '';
  if (!allowedExts.includes(ext)) {
    return {
      ok: false,
      error: 'File extension does not match the declared image format.',
    };
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_IMAGE_UPLOAD_BYTES) {
    return { ok: false, error: 'Invalid image file size.' };
  }

  if (!hasValidImageSignature(buffer, normalizedMime)) {
    return {
      ok: false,
      error: 'File contents do not match a valid JPG, PNG, WebP, or AVIF image.',
    };
  }

  return {
    ok: true,
    buffer,
    safeName,
    contentType: normalizedMime,
  };
}

export function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function getClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'local';
}

export function createRateLimiter(windowMs: number, maxRequests: number) {
  const buckets = new Map<string, number[]>();

  return (key: string): boolean => {
    const now = Date.now();
    const recent = (buckets.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs);
    if (recent.length >= maxRequests) {
      buckets.set(key, recent);
      return true;
    }
    recent.push(now);
    buckets.set(key, recent);
    return false;
  };
}
