export const CLOUDINARY_HARD_LIMIT_BYTES = 10 * 1024 * 1024;
export const MAX_CLOUDINARY_PDF_BYTES = Math.floor(9.5 * 1024 * 1024);

export const PDF_COMPRESSION_PRESETS = [
  { maxDimension: 1654, quality: 0.72 },
  { maxDimension: 1350, quality: 0.62 },
  { maxDimension: 1120, quality: 0.52 },
  { maxDimension: 900, quality: 0.42 },
];

export function isPdfFile(file) {
  if (!file) return false;
  return file.type === 'application/pdf' || /\.pdf$/i.test(String(file.name || ''));
}

export function needsPdfCompression(file, maxBytes = MAX_CLOUDINARY_PDF_BYTES) {
  if (!isPdfFile(file)) return false;
  return Number(file.size) > maxBytes;
}

export function pickCompressionPresets(pageCount) {
  const count = Number(pageCount) || 1;
  if (count <= 10) return PDF_COMPRESSION_PRESETS.slice(0);
  if (count <= 25) return PDF_COMPRESSION_PRESETS.slice(1);
  if (count <= 60) return PDF_COMPRESSION_PRESETS.slice(2);
  return PDF_COMPRESSION_PRESETS.slice(3);
}

export function formatFileSizeMb(bytes) {
  const mb = Number(bytes) / (1024 * 1024);
  if (!Number.isFinite(mb) || mb <= 0) return '0 MB';
  return `${mb.toFixed(1)} MB`;
}

export function formatCloudinaryError(rawMessage) {
  const text = String(rawMessage || '').trim();
  const match = text.match(/File size too large\.\s*Got\s+(\d+)\.\s*Maximum is\s+(\d+)/i);
  if (match) {
    return `File size too large (${formatFileSizeMb(Number(match[1]))}). Maximum allowed is ${formatFileSizeMb(Number(match[2]))}.`;
  }
  return text || 'Upload failed';
}
