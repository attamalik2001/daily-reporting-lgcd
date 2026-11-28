import { FitMode, PhotoItem } from '../types/report';

export function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read blob'));
    reader.readAsDataURL(blob);
  });
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

/**
 * Smart Mobile Image Compression on Upload:
 * Resizes to max 1280px on longest side & compresses to JPEG 0.82.
 * Keeps GPS Map Camera stamps razor-sharp while shrinking large mobile batches.
 */
export async function optimizeUploadedDailyPhoto(file: File): Promise<PhotoItem> {
  const tempUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(tempUrl);
    const origW = img.naturalWidth || 1280;
    const origH = img.naturalHeight || 960;
    const maxSide = 1280;
    const scale = Math.min(1, maxSide / Math.max(origW, origH));
    const targetW = Math.max(1, Math.round(origW * scale));
    const targetH = Math.max(1, Math.round(origH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    const approxBytes = Math.round((dataUrl.length * 3) / 4);

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      name: file.name,
      originalSize: file.size,
      optimizedSize: approxBytes,
      dataUrl,
      width: targetW,
      height: targetH,
    };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

export async function compressBrandingImage(
  file: File,
  maxDim = 420,
  forceJpeg = false
): Promise<string> {
  const tempUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(tempUrl);
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (forceJpeg) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
    }
    const keepPng = !forceJpeg && (file.type === 'image/png' || file.type === 'image/webp');
    return canvas.toDataURL(keepPng ? 'image/png' : 'image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

export async function renderCircularPortraitPng(src: string, size = 420): Promise<string> {
  const img = await loadImageElement(src);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;

  const pad = 16;
  const r = (size - pad * 2) / 2;
  const cx = size / 2;
  const cy = size / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const iw = img.naturalWidth || img.width || size;
  const ih = img.naturalHeight || img.height || size;
  const scale = Math.max((r * 2) / iw, (r * 2) / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  return canvas.toDataURL('image/png');
}

export async function renderEmblemToPng(
  src: string,
  maxW = 480,
  maxH = 420
): Promise<{ dataUrl: string; width: number; height: number }> {
  const img = await loadImageElement(src);
  const iw = img.naturalWidth || 320;
  const ih = img.naturalHeight || 280;
  const scale = Math.min(maxW / iw, maxH / ih);
  const w = Math.max(1, Math.round(iw * scale));
  const h = Math.max(1, Math.round(ih * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, w, h);
  }
  return { dataUrl: canvas.toDataURL('image/png'), width: w, height: h };
}

export async function preparePhotoForCell(
  photo: PhotoItem,
  fitMode: FitMode,
  cellAspect: number
): Promise<{ dataUrl: string; w: number; h: number }> {
  if (fitMode !== 'cover') {
    return { dataUrl: photo.dataUrl, w: photo.width, h: photo.height };
  }
  const img = await loadImageElement(photo.dataUrl);
  const iw = img.naturalWidth || photo.width;
  const ih = img.naturalHeight || photo.height;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  const imgAspect = iw / ih;
  if (imgAspect > cellAspect) {
    sw = ih * cellAspect;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / cellAspect;
    sy = (ih - sh) / 2;
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(sw));
  canvas.height = Math.max(1, Math.round(sh));
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  }
  return { dataUrl: canvas.toDataURL('image/jpeg', 0.82), w: canvas.width, h: canvas.height };
}
