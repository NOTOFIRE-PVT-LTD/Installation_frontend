import { jsPDF } from 'jspdf';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  CLOUDINARY_HARD_LIMIT_BYTES,
  MAX_CLOUDINARY_PDF_BYTES,
  formatFileSizeMb,
  needsPdfCompression,
  pickCompressionPresets,
} from './pdfCompressPresets';

GlobalWorkerOptions.workerSrc = pdfWorker;

async function renderPageToJpeg(pdf, pageNum, { maxDimension, quality }) {
  const page = await pdf.getPage(pageNum);
  const canvas = document.createElement('canvas');
  try {
    const baseViewport = page.getViewport({ scale: 1 });
    const longestSide = Math.max(baseViewport.width || 1, baseViewport.height || 1);
    const scale = Math.min(2.0, Math.max(0.4, maxDimension / longestSide));
    const viewport = page.getViewport({ scale });

    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    return {
      dataUrl: canvas.toDataURL('image/jpeg', quality),
      widthPt: baseViewport.width,
      heightPt: baseViewport.height,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    if (typeof page.cleanup === 'function') page.cleanup();
  }
}

async function buildCompressedPdfFile(pdf, fileName, preset, onPageDone) {
  let doc = null;
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    // eslint-disable-next-line no-await-in-loop
    const { dataUrl, widthPt, heightPt } = await renderPageToJpeg(pdf, pageNum, preset);
    const orientation = widthPt > heightPt ? 'landscape' : 'portrait';
    if (!doc) {
      doc = new jsPDF({ orientation, unit: 'pt', format: [widthPt, heightPt], compress: true });
    } else {
      doc.addPage([widthPt, heightPt], orientation);
    }
    doc.addImage(dataUrl, 'JPEG', 0, 0, widthPt, heightPt, undefined, 'FAST');
    onPageDone?.(pageNum, pdf.numPages);
  }

  const blob = doc.output('blob');
  return new File([blob], fileName || 'document.pdf', {
    type: 'application/pdf',
    lastModified: Date.now(),
  });
}

async function openPdfForCompression(file) {
  try {
    const data = await file.arrayBuffer();
    return await getDocument({ data, disableRange: true, disableStream: true }).promise;
  } catch (err) {
    if (/password/i.test(err?.message || '')) {
      throw new Error(
        `This PDF is ${formatFileSizeMb(file.size)} and password protected, so it cannot be auto-compressed under the 10 MB limit.`
      );
    }
    throw new Error(
      `PDF is ${formatFileSizeMb(file.size)} (max 10 MB) and could not be auto-compressed. Please compress it manually and try again.`
    );
  }
}

async function runProgressiveCompression(pdf, fileName, maxBytes, onProgress) {
  const presets = pickCompressionPresets(pdf.numPages);
  let smallest = null;

  for (let pass = 0; pass < presets.length; pass += 1) {
    const passBase = Math.round((pass / presets.length) * 100);
    const passSpan = Math.round(100 / presets.length);
    // eslint-disable-next-line no-await-in-loop
    const candidate = await buildCompressedPdfFile(pdf, fileName, presets[pass], (done, total) => {
      onProgress?.(Math.min(99, passBase + Math.round((done / Math.max(total, 1)) * passSpan)));
    });
    if (!smallest || candidate.size < smallest.size) smallest = candidate;
    if (candidate.size <= maxBytes) {
      onProgress?.(100);
      return candidate;
    }
  }
  return smallest;
}

/**
 * Compresses PDFs exceeding Cloudinary's free-tier 10 MB raw file limit in the browser
 * by re-encoding pages into a compact JPEG-backed PDF while preserving page aspect ratios.
 */
export async function compressPdfForUpload(file, { maxBytes = MAX_CLOUDINARY_PDF_BYTES, onProgress } = {}) {
  if (!needsPdfCompression(file, maxBytes)) return file;

  const pdf = await openPdfForCompression(file);
  try {
    const best = await runProgressiveCompression(pdf, file.name, maxBytes, onProgress);
    if (!best || best.size > CLOUDINARY_HARD_LIMIT_BYTES) {
      const sizeLabel = formatFileSizeMb(best ? best.size : file.size);
      throw new Error(
        `PDF is still ${sizeLabel} after auto-compression (Cloudinary limit is 10 MB). Please split it into smaller PDFs.`
      );
    }
    return best;
  } finally {
    if (pdf && typeof pdf.destroy === 'function') {
      await pdf.destroy().catch(() => {});
    }
  }
}
