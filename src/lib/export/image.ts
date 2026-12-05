import { formatResultDate, type ExportCell, type ExportDoc, type ExportTone } from "./doc";

/**
 * Draws a result card on a canvas and returns a PNG. Drawn by hand instead of
 * screenshotting the page, so it looks the same on every device and needs no library.
 * Dark brand colours read well in chat apps.
 */

const W = 1080;
/** Outer margin around everything. */
const M = 80;
/** Padding inside the table card. */
const P = 40;
const HEAD_H = 56;
const ROW = 72;
/** Space between the big blocks (header, title, figures, table, footer). */
const GAP = 64;
const NOTE_LINE = 30;

const C = {
  bg: "#0b1120",
  surface: "#111a2b",
  surface2: "#172236",
  line: "#223049",
  fg: "#e8edf5",
  muted: "#8d9ab0",
};

const TONE: Record<ExportTone, string> = {
  teal: "#2dd4bf",
  blue: "#60a5fa",
  violet: "#a78bfa",
  green: "#4ade80",
  amber: "#fbbf24",
  rose: "#fb7185",
};

function cssFont(variable: string, fallback: string): string {
  const value = getComputedStyle(document.body).getPropertyValue(variable).trim();
  return value ? `${value}, ${fallback}` : fallback;
}

function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut}…`;
}

/** Splits text into lines no wider than maxWidth, breaking at spaces. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const bar = size * (5 / 24);
  const gap = size * (2.5 / 24);
  const heights = [9 / 24, 14 / 24, 20 / 24];
  heights.forEach((h, i) => {
    ctx.fillStyle = i === 2 ? TONE.teal : C.fg;
    const barH = size * h;
    roundedRect(ctx, x + i * (bar + gap), y + size - barH, bar, barH, 3);
    ctx.fill();
  });
}

export async function renderResultImage(doc: ExportDoc): Promise<Blob> {
  const display = cssFont("--font-carter-one", "Georgia, serif");
  const sans = cssFont("--font-geist-sans", "system-ui, sans-serif");
  const mono = cssFont("--font-geist-mono", "ui-monospace, monospace");
  try {
    await Promise.all([
      document.fonts.load(`40px ${display}`),
      document.fonts.load(`24px ${sans}`),
      document.fonts.load(`20px ${mono}`),
    ]);
  } catch {
    // Fallback fonts are fine.
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported");

  // The note (e.g. the CGPA working) can wrap, so measure it before sizing the canvas.
  ctx.font = `20px ${mono}`;
  const noteLines = doc.note ? wrap(ctx, doc.note, W - M * 2) : [];

  // Vertical layout, top to bottom, with the same generous gap between every block.
  const headerY = M;
  const titleY = headerY + 44 + GAP + 40;
  const statsY = titleY + GAP;
  const statsH = 188;
  const cardY = statsY + statsH + GAP;
  const rows = Math.max(doc.rows.length, 1);
  const cardH = P + HEAD_H + rows * ROW + P / 2;
  const noteY = cardY + cardH + 44;
  const noteH = noteLines.length ? noteLines.length * NOTE_LINE + 12 : 0;
  const footerY = cardY + cardH + GAP + noteH;
  const H = footerY + 56 + M;

  // Setting the size clears the canvas and its settings, so drawing starts after this.
  canvas.width = W;
  canvas.height = H;

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  // Header: logo and name on the left, date on the right.
  drawLogo(ctx, M, headerY, 40);
  ctx.textBaseline = "middle";
  ctx.fillStyle = C.fg;
  ctx.font = `34px ${display}`;
  ctx.fillText("CUI-Grades", M + 58, headerY + 22);
  ctx.textAlign = "right";
  ctx.fillStyle = C.muted;
  ctx.font = `22px ${sans}`;
  ctx.fillText(formatResultDate(doc.generatedAt), W - M, headerY + 22);
  ctx.textAlign = "left";

  // Title with a short underline in the page's colour.
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = C.fg;
  ctx.font = `56px ${display}`;
  ctx.fillText(doc.title, M, titleY);
  ctx.fillStyle = TONE[doc.tone];
  roundedRect(ctx, M, titleY + 16, 72, 6, 3);
  ctx.fill();

  // Three figure cards, each with its colour on a top strip and on the number.
  const gap = 24;
  const boxW = (W - M * 2 - gap * 2) / 3;
  doc.stats.forEach((stat, i) => {
    const bx = M + i * (boxW + gap);
    const color = TONE[stat.tone];
    ctx.fillStyle = C.surface;
    roundedRect(ctx, bx, statsY, boxW, statsH, 16);
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = color;
    roundedRect(ctx, bx + 24, statsY, boxW - 48, 5, 3);
    ctx.fill();

    ctx.fillStyle = C.muted;
    ctx.font = `600 19px ${sans}`;
    ctx.fillText(stat.label.toUpperCase(), bx + 32, statsY + 54);
    ctx.fillStyle = color;
    ctx.font = `62px ${display}`;
    ctx.fillText(fit(ctx, stat.value, boxW - 64), bx + 32, statsY + 124);
    ctx.fillStyle = C.muted;
    ctx.font = `19px ${sans}`;
    ctx.fillText(fit(ctx, stat.note, boxW - 64), bx + 32, statsY + 160);
  });

  // Table inside a padded card.
  const cardX = M;
  const cardW = W - M * 2;
  ctx.fillStyle = C.surface;
  roundedRect(ctx, cardX, cardY, cardW, cardH, 18);
  ctx.fill();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  const left = cardX + P;
  const right = cardX + cardW - P;
  const tableW = right - left;
  // Each column's start and width from its share of the table.
  let start = left;
  const cols = doc.columns.map((column) => {
    const width = column.width * tableW;
    const col = { ...column, start, width };
    start += width;
    return col;
  });
  const anchor = (col: (typeof cols)[number]) =>
    col.align === "left" ? col.start : col.align === "center" ? col.start + col.width / 2 : col.start + col.width;

  const headTop = cardY + P;
  ctx.fillStyle = C.surface2;
  roundedRect(ctx, left - 12, headTop, tableW + 24, HEAD_H, 10);
  ctx.fill();
  ctx.fillStyle = C.muted;
  ctx.font = `600 19px ${sans}`;
  const headMid = headTop + HEAD_H / 2 + 7;
  cols.forEach((col) => {
    ctx.textAlign = col.align;
    ctx.fillText(col.label.toUpperCase(), anchor(col), headMid);
  });
  ctx.textAlign = "left";

  const firstRow = headTop + HEAD_H;
  if (doc.rows.length === 0) {
    ctx.fillStyle = C.muted;
    ctx.font = `24px ${sans}`;
    ctx.fillText(doc.emptyText, left, firstRow + ROW / 2 + 8);
  }

  const drawCell = (cell: ExportCell, col: (typeof cols)[number], top: number, mid: number) => {
    const x = anchor(col);
    ctx.textAlign = col.align;
    if (cell.badge && cell.tone) {
      const color = TONE[cell.tone];
      ctx.font = `700 24px ${sans}`;
      const w = Math.max(68, ctx.measureText(cell.text).width + 28);
      const bx = col.align === "left" ? x : col.align === "center" ? x - w / 2 : x - w;
      ctx.fillStyle = withAlpha(color, 0.16);
      roundedRect(ctx, bx, top + ROW / 2 - 18, w, 36, 8);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillText(cell.text, x, mid - 1);
      return;
    }
    ctx.font = `${cell.strong ? "600 " : ""}26px ${sans}`;
    ctx.fillStyle = cell.tone ? TONE[cell.tone] : cell.muted ? C.muted : C.fg;
    ctx.fillText(fit(ctx, cell.text, col.width - 16), x, mid);
  };

  doc.rows.forEach((row, i) => {
    const top = firstRow + i * ROW;
    const mid = top + ROW / 2 + 9;
    if (row.highlight) {
      ctx.fillStyle = withAlpha(TONE[doc.tone], 0.1);
      roundedRect(ctx, left - 12, top + 6, tableW + 24, ROW - 12, 10);
      ctx.fill();
    } else if (i > 0) {
      ctx.fillStyle = C.line;
      ctx.fillRect(left, top, tableW, 1);
    }
    row.cells.forEach((cell, c) => {
      const col = cols[c];
      if (col && cell.text) drawCell(cell, col, top, mid);
    });
  });
  ctx.textAlign = "left";

  // Note under the table, e.g. the CGPA working.
  if (noteLines.length) {
    ctx.fillStyle = C.muted;
    ctx.font = `20px ${mono}`;
    noteLines.forEach((line, i) => ctx.fillText(line, M, noteY + i * NOTE_LINE));
  }

  // Footer.
  ctx.fillStyle = C.line;
  ctx.fillRect(M, footerY - 20, W - M * 2, 1);
  ctx.fillStyle = C.muted;
  ctx.font = `19px ${sans}`;
  ctx.fillText("Unofficial calculation on the CUI grading scale (Fall 2021 onwards).", M, footerY + 10);
  ctx.fillText("Not affiliated with COMSATS University Islamabad.", M, footerY + 40);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not create the image"))), "image/png");
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
