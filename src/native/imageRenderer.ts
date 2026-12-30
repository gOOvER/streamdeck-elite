import fs from "node:fs";
import path from "node:path";

interface CachedImage {
  mtimeMs: number;
  dataUri: string;
  isGif: boolean;
}

const imageCache = new Map<string, CachedImage>();

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".bmp": "image/bmp",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml"
};

const HIDDEN_COLOR = "#ff00ff";

export function loadImageDataUri(filePath: string | undefined): CachedImage | null {
  if (!filePath || !fs.existsSync(filePath)) {
    return null;
  }

  try {
    const stat = fs.statSync(filePath);
    const cached = imageCache.get(filePath);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      return cached;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_BY_EXT[ext] ?? "image/png";
    const base64 = fs.readFileSync(filePath).toString("base64");
    const entry: CachedImage = {
      mtimeMs: stat.mtimeMs,
      dataUri: `data:${mime};base64,${base64}`,
      isGif: ext === ".gif"
    };
    imageCache.set(filePath, entry);
    return entry;
  } catch {
    return null;
  }
}

function normalizeColor(color: string | undefined, fallback: string): string {
  if (!color || !/^#[0-9a-f]{3,8}$/i.test(color.trim())) {
    return fallback;
  }
  return color.trim().toLowerCase();
}

function encodeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

export interface PowerPipsOverlayOptions {
  pips: number;
  pipColor?: string;
  halfPipColor?: string;
  noPipColor?: string;
}

/**
 * Renders an image with 4 Elite Dangerous power distributor pip indicators overlaid as crisp SVG vectors.
 * Animated GIFs are passed through untouched.
 */
export function renderPowerButtonImage(
  filePath: string | undefined,
  options: PowerPipsOverlayOptions
): string | null {
  const image = loadImageDataUri(filePath);
  if (!image) return null;
  if (image.isGif) return image.dataUri;

  const pipColor = normalizeColor(options.pipColor, "#ffffff");
  const halfPipColor = normalizeColor(options.halfPipColor, "#909090");
  const noPipColor = normalizeColor(options.noPipColor, "#303030");

  const rects: string[] = [];
  for (let i = 2; i <= 8; i += 2) {
    const slotIndex = i / 2;
    const x = 12 + slotIndex * 40;
    const y = 58;
    const w = 30;
    const h = 30;

    if (options.pips > 0 && i <= options.pips + 1) {
      if (pipColor !== HIDDEN_COLOR) {
        const fill = options.pips === i - 1 ? halfPipColor : pipColor;
        rects.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" />`);
      }
    } else if (noPipColor !== HIDDEN_COLOR) {
      rects.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${noPipColor}" />`);
    }
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">` +
    `<image href="${image.dataUri}" width="256" height="256" preserveAspectRatio="xMidYMid slice" />` +
    rects.join("") +
    `</svg>`;

  return encodeSvgDataUri(svg);
}

/**
 * Renders an image with a centered numeric counter (e.g. Remaining Jumps or Limpet Count) overlaid via SVG.
 * Animated GIFs and hidden color (#ff00ff) are passed through untouched.
 */
export function renderCounterButtonImage(
  filePath: string | undefined,
  count: number,
  color?: string
): string | null {
  const image = loadImageDataUri(filePath);
  if (!image) return null;

  const textColor = normalizeColor(color, "#ffffff");
  if (image.isGif || count <= 0 || textColor === HIDDEN_COLOR) {
    return image.dataUri;
  }

  const label = String(count);
  const fontSize = label.length >= 3 ? 52 : 64;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">` +
    `<image href="${image.dataUri}" width="256" height="256" preserveAspectRatio="xMidYMid slice" />` +
    `<text x="128" y="96" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="${fontSize}" fill="${textColor}">${label}</text>` +
    `</svg>`;

  return encodeSvgDataUri(svg);
}
