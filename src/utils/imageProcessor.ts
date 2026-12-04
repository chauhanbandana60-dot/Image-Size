import { ImageFileItem, OutputFormat, ProcessedResult, ResizeSettings } from '../types';

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function getFileExtension(format: OutputFormat): string {
  switch (format) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return 'jpg';
  }
}

export function generateFilename(
  originalName: string,
  width: number,
  height: number,
  format: OutputFormat,
  pattern: 'default' | 'original' | 'custom' = 'default',
  customName = ''
): string {
  const ext = getFileExtension(format);
  const cleanOriginal = originalName.replace(/\.[^/.]+$/, '');

  if (pattern === 'custom' && customName.trim()) {
    const sanitized = customName.trim().replace(/\.[^/.]+$/, '');
    return `${sanitized}.${ext}`;
  }

  if (pattern === 'original') {
    return `${cleanOriginal}-${width}x${height}.${ext}`;
  }

  // PRD required format: "resized-WIDTHxHEIGHT.extension"
  return `resized-${width}x${height}.${ext}`;
}

export async function loadImageFromFile(file: File): Promise<ImageFileItem> {
  const objectUrl = URL.createObjectURL(file);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      resolve({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        name: file.name,
        originalWidth: img.naturalWidth,
        originalHeight: img.naturalHeight,
        originalSize: file.size,
        originalFormat: file.type || 'image/jpeg',
        objectUrl,
        imgElement: img,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Failed to load image: ${file.name}`));
    };
    img.src = objectUrl;
  });
}

export async function processImage(
  item: ImageFileItem,
  settings: ResizeSettings
): Promise<ProcessedResult> {
  const {
    width: targetWidth,
    height: targetHeight,
    format,
    quality,
    rotation,
    flipHorizontal,
    flipVertical,
    backgroundColor,
    targetSizeKb,
    filenamePattern,
    customFilename,
  } = settings;

  // Determine final canvas dimensions considering rotation
  const is90or270 = rotation === 90 || rotation === 270;
  const canvasWidth = is90or270 ? targetHeight : targetWidth;
  const canvasHeight = is90or270 ? targetWidth : targetHeight;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(canvasWidth));
  canvas.height = Math.max(1, Math.round(canvasHeight));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // If output format is JPEG or transparency is not maintained, fill background
  if (format === 'image/jpeg' || !settings.maintainTransparency) {
    ctx.fillStyle = backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Transformations: translation, rotation, flips
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);

  if (rotation !== 0) {
    ctx.rotate((rotation * Math.PI) / 180);
  }

  const scaleX = flipHorizontal ? -1 : 1;
  const scaleY = flipVertical ? -1 : 1;
  if (scaleX !== 1 || scaleY !== 1) {
    ctx.scale(scaleX, scaleY);
  }

  // Draw the image centered
  const drawWidth = is90or270 ? canvas.height : canvas.width;
  const drawHeight = is90or270 ? canvas.width : canvas.height;
  ctx.drawImage(
    item.imgElement,
    -drawWidth / 2,
    -drawHeight / 2,
    drawWidth,
    drawHeight
  );
  ctx.restore();

  // Helper to convert canvas to blob with specific quality
  const getBlob = (q: number, fmt = format): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to generate image blob'));
        },
        fmt,
        fmt === 'image/png' ? undefined : q
      );
    });
  };

  let finalBlob: Blob;
  let finalWidth = canvas.width;
  let finalHeight = canvas.height;

  // If target size in KB is requested (e.g. SSC / UPSC / job portals requiring ≤ 50KB or 20KB)
  if (targetSizeKb && targetSizeKb > 0) {
    const targetBytes = targetSizeKb * 1024;
    // Iterative binary search on quality
    let minQ = 0.05;
    let maxQ = 0.98;
    let bestBlob: Blob | null = null;

    // PNG doesn't support quality parameter in canvas.toBlob; if target size is used, webp/jpeg works best
    const compressionFormat = format === 'image/png' ? 'image/jpeg' : format;

    for (let i = 0; i < 7; i++) {
      const testQ = (minQ + maxQ) / 2;
      const testBlob = await getBlob(testQ, compressionFormat);

      if (testBlob.size <= targetBytes) {
        bestBlob = testBlob;
        minQ = testQ; // try to get higher quality that still fits
      } else {
        maxQ = testQ; // too large, lower quality
      }
    }

    // If still too large even at minimum quality, scale down canvas slightly
    if (!bestBlob || bestBlob.size > targetBytes) {
      let scale = 0.85;
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');

      while (scale >= 0.2) {
        tempCanvas.width = Math.round(canvas.width * scale);
        tempCanvas.height = Math.round(canvas.height * scale);
        if (tempCtx) {
          tempCtx.imageSmoothingEnabled = true;
          tempCtx.imageSmoothingQuality = 'high';
          tempCtx.drawImage(canvas, 0, 0, tempCanvas.width, tempCanvas.height);
          const scaledBlob: Blob = await new Promise((res, rej) => {
            tempCanvas.toBlob(
              (b) => (b ? res(b) : rej(new Error('Failed to scale'))),
              compressionFormat,
              0.6
            );
          });
          if (scaledBlob.size <= targetBytes) {
            bestBlob = scaledBlob;
            finalWidth = tempCanvas.width;
            finalHeight = tempCanvas.height;
            break;
          }
        }
        scale -= 0.15;
      }
    }

    finalBlob = bestBlob || (await getBlob(0.1, compressionFormat));
  } else {
    finalBlob = await getBlob(quality, format);
  }

  const filename = generateFilename(
    item.name,
    finalWidth,
    finalHeight,
    format,
    filenamePattern,
    customFilename
  );

  const dataUrl = URL.createObjectURL(finalBlob);

  return {
    blob: finalBlob,
    dataUrl,
    size: finalBlob.size,
    width: finalWidth,
    height: finalHeight,
    format,
    filename,
  };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyBlobToClipboard(blob: Blob): Promise<boolean> {
  try {
    if (!navigator.clipboard || !window.ClipboardItem) {
      return false;
    }
    // Clipboard API works reliably with image/png
    if (blob.type === 'image/png') {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      return true;
    }

    // Convert to PNG for clipboard copy
    const canvas = document.createElement('canvas');
    const img = new Image();
    const url = URL.createObjectURL(blob);

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = url;
    });

    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);

    const pngBlob: Blob = await new Promise((res, rej) => {
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('Copy to PNG failed'))), 'image/png');
    });

    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': pngBlob }),
    ]);
    return true;
  } catch (err) {
    console.error('Clipboard copy failed:', err);
    return false;
  }
}

/**
 * Creates high quality sample images directly in browser so users can test immediately
 */
export async function createSampleImage(type: 'landscape' | 'portrait' | 'badge'): Promise<File> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  if (type === 'landscape') {
    canvas.width = 1600;
    canvas.height = 1000;
    // Draw nice gradient sky & mountains landscape
    const sky = ctx.createLinearGradient(0, 0, 0, 600);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.6, '#818cf8');
    sky.addColorStop(1, '#f472b6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1600, 1000);

    // Sun
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(1200, 260, 90, 0, Math.PI * 2);
    ctx.fill();

    // Mountains
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.moveTo(0, 1000);
    ctx.lineTo(400, 480);
    ctx.lineTo(850, 1000);
    ctx.fill();

    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.moveTo(600, 1000);
    ctx.lineTo(1100, 420);
    ctx.lineTo(1600, 900);
    ctx.lineTo(1600, 1000);
    ctx.fill();

    // Foreground lake
    const water = ctx.createLinearGradient(0, 700, 0, 1000);
    water.addColorStop(0, '#0284c7');
    water.addColorStop(1, '#0f172a');
    ctx.fillStyle = water;
    ctx.fillRect(0, 750, 1600, 250);

    // Label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('Sample Landscape (1600×1000)', 50, 80);
  } else if (type === 'portrait') {
    canvas.width = 800;
    canvas.height = 1000;
    // Elegant studio portrait silhouette background
    const bg = ctx.createRadialGradient(400, 400, 50, 400, 500, 600);
    bg.addColorStop(0, '#4f46e5');
    bg.addColorStop(0.5, '#312e81');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 800, 1000);

    // Head/torso silhouette
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(400, 360, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(400, 720, 280, 220, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sample Portrait / ID (800×1000)', 400, 80);
  } else {
    canvas.width = 800;
    canvas.height = 800;
    // Square badge / logo
    const bg = ctx.createLinearGradient(0, 0, 800, 800);
    bg.addColorStop(0, '#06b6d4');
    bg.addColorStop(0.5, '#3b82f6');
    bg.addColorStop(1, '#8b5cf6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 800, 800);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.arc(400, 400, 300, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 120px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('IS', 400, 440);

    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('Square Logo (800×800)', 400, 560);
  }

  const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), 'image/jpeg', 0.95));
  return new File([blob], `sample-${type}.jpg`, { type: 'image/jpeg' });
}
