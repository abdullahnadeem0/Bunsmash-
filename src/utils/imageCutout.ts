export interface ProcessedCutout {
  src: string;
  width: number;
  height: number;
}

export interface ExplodedLayerSprite {
  id: string;
  src: string;
  width: number;
  height: number;
  centerYRatio: number;
  relativeHeight: number;
}

const cutoutCache = new Map<string, Promise<ProcessedCutout>>();
const explodedCache = new Map<string, Promise<ExplodedLayerSprite[]>>();

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Flood-fills pure white / faint neutral-gray studio background pixels connected
 * to the outer borders of the image, preserving enclosed highlights (sesame seeds,
 * mayo sheen, coleslaw shreds, ice speculars, and straw stripes).
 */
function stripEdgeWhiteBackground(
  imageData: ImageData,
  options: { whiteThreshold?: number; grayShadowCutoff?: number } = {},
): void {
  const { width, height, data } = imageData;
  const whiteThreshold = options.whiteThreshold ?? 242;
  const grayShadowCutoff = options.grayShadowCutoff ?? 214;
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgPixel = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const luma = (r + g + b) / 3;

    if (min >= whiteThreshold && chroma <= 18) return true;
    // Soft neutral studio cast shadows touching the edge
    if (luma >= grayShadowCutoff && chroma <= 11) return true;
    return false;
  };

  const enqueue = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    if (isBgPixel(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    const p = idx * 4;
    data[p + 3] = 0;

    if (x > 0) enqueue(x - 1, y);
    if (x < width - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < height - 1) enqueue(x, y + 1);
  }

  // Anti-alias & de-fringe 1px border around newly transparent background
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (visited[idx]) continue;

      const touchesBg =
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - width] ||
        visited[idx + width];

      if (!touchesBg) continue;

      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const luma = (r + g + b) / 3;
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);

      if (luma > 205 && chroma < 24) {
        const factor = Math.max(0, Math.min(1, (244 - luma) / 39));
        data[p + 3] = Math.round(data[p + 3] * factor);
      } else if (luma > 180 && chroma < 16) {
        data[p + 3] = Math.round(data[p + 3] * 0.72);
      }
    }
  }
}

function getTrimmedBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  alphaCutoff = 20,
) {
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > alphaCutoff) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { x: 0, y: 0, w: width, h: height };
  }

  return {
    x: Math.max(0, minX - 4),
    y: Math.max(0, minY - 4),
    w: Math.min(width, maxX + 4) - Math.max(0, minX - 4),
    h: Math.min(height, maxY + 4) - Math.max(0, minY - 4),
  };
}

export function getTransparentCutout(
  src: string,
  options: { strictWhite?: boolean } = {},
): Promise<ProcessedCutout> {
  const strictWhite = Boolean(options.strictWhite);
  const cacheKey = `${src}::${strictWhite ? 'strict' : 'default'}`;
  const existing = cutoutCache.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    const img = await loadImageElement(src);
    const maxDim = 920;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.round(img.naturalWidth * scale);
    const height = Math.round(img.naturalHeight * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { src, width, height };

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    stripEdgeWhiteBackground(
      imageData,
      strictWhite
        ? { whiteThreshold: 250, grayShadowCutoff: 242 }
        : { whiteThreshold: 238, grayShadowCutoff: 210 },
    );
    ctx.putImageData(imageData, 0, 0);

    const bounds = getTrimmedBounds(imageData.data, width, height, 22);
    const trimmed = document.createElement('canvas');
    trimmed.width = bounds.w;
    trimmed.height = bounds.h;
    const tCtx = trimmed.getContext('2d');
    if (!tCtx) return { src, width, height };

    tCtx.drawImage(canvas, bounds.x, bounds.y, bounds.w, bounds.h, 0, 0, bounds.w, bounds.h);
    return {
      src: trimmed.toDataURL('image/png'),
      width: bounds.w,
      height: bounds.h,
    };
  })().catch(() => ({ src, width: 1, height: 1 }));

  cutoutCache.set(cacheKey, task);
  return task;
}

const LAYER_IDS = [
  'topBun',
  'lettuce',
  'tomatoPickles',
  'pattyTop',
  'pattyBottom',
  'bottomBun',
];

export function getExplodedBurgerLayers(src: string): Promise<ExplodedLayerSprite[]> {
  const existing = explodedCache.get(src);
  if (existing) return existing;

  const task = (async () => {
    const img = await loadImageElement(src);
    const maxHeight = 1120;
    const scale = Math.min(1, maxHeight / img.naturalHeight);
    const width = Math.round(img.naturalWidth * scale);
    const height = Math.round(img.naturalHeight * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return [];

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    stripEdgeWhiteBackground(imageData, { whiteThreshold: 238, grayShadowCutoff: 218 });
    ctx.putImageData(imageData, 0, 0);

    // Count opaque pixels per horizontal scanline
    const rowCounts = new Int32Array(height);
    for (let y = 0; y < height; y++) {
      let count = 0;
      const rowOffset = y * width * 4;
      for (let x = 0; x < width; x++) {
        if (imageData.data[rowOffset + x * 4 + 3] > 35) {
          count++;
        }
      }
      rowCounts[y] = count;
    }

    // Detect contiguous vertical bands corresponding to each floating ingredient
    const minRowPixels = Math.max(8, Math.round(width * 0.015));
    const bands: Array<{ y0: number; y1: number }> = [];
    let inBand = false;
    let startY = 0;

    for (let y = 0; y < height; y++) {
      if (rowCounts[y] >= minRowPixels) {
        if (!inBand) {
          inBand = true;
          startY = y;
        }
      } else if (inBand) {
        inBand = false;
        if (y - startY >= 14) {
          bands.push({ y0: startY, y1: y });
        }
      }
    }
    if (inBand && height - startY >= 14) {
      bands.push({ y0: startY, y1: height });
    }

    // Merge tiny gaps if more than 6 bands detected (e.g. tomato & pickle tiny gap)
    while (bands.length > 6) {
      let smallestGapIdx = 0;
      let smallestGap = Infinity;
      for (let i = 0; i < bands.length - 1; i++) {
        const gap = bands[i + 1].y0 - bands[i].y1;
        if (gap < smallestGap) {
          smallestGap = gap;
          smallestGapIdx = i;
        }
      }
      bands.splice(smallestGapIdx, 2, {
        y0: bands[smallestGapIdx].y0,
        y1: bands[smallestGapIdx + 1].y1,
      });
    }

    // Normalize into horizontal crop canvas with uniform width so vertical stack stays perfectly aligned
    const totalBounds = getTrimmedBounds(imageData.data, width, height, 30);
    const cropX = Math.max(0, totalBounds.x - 4);
    const cropW = Math.min(width - cropX, totalBounds.w + 8);

    const sprites: ExplodedLayerSprite[] = bands.map((band, index) => {
      const pad = 4;
      const sy = Math.max(0, band.y0 - pad);
      const sh = Math.min(height - sy, band.y1 - band.y0 + pad * 2);

      const layerCanvas = document.createElement('canvas');
      layerCanvas.width = cropW;
      layerCanvas.height = sh;
      const lCtx = layerCanvas.getContext('2d');
      if (lCtx) {
        lCtx.drawImage(canvas, cropX, sy, cropW, sh, 0, 0, cropW, sh);
      }

      return {
        id: LAYER_IDS[index] ?? `layer-${index}`,
        src: layerCanvas.toDataURL('image/png'),
        width: cropW,
        height: sh,
        centerYRatio: (band.y0 + band.y1) / 2 / height,
        relativeHeight: sh / cropW,
      };
    });

    return sprites;
  })().catch(() => []);

  explodedCache.set(src, task);
  return task;
}
