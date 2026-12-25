import { encode } from "uqr";

/** Widest it is drawn, in CSS pixels. Bigger squares are easier for a phone to read. */
const MAX_WIDTH = 352;
/** Past this the squares get too small to read off a screen (about 1,700 letters). */
const MAX_VERSION = 30;

function qrPath(text: string): { path: string; size: number } | null {
  try {
    const { data, size } = encode(text, { ecc: "L", maxVersion: MAX_VERSION, border: 3 });
    const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
    return { path, size };
  } catch {
    return null;
  }
}

/** A square the size of the QR code, for a message when there is none. */
export function QrPlaceholder({ children }: { children?: React.ReactNode }) {
  return (
    <div className="grid aspect-square w-full place-items-center rounded-lg border border-dashed border-line-strong p-8 text-center text-[13px] text-muted">
      {children}
    </div>
  );
}

/** A QR code, always dark on white so phones can read it in either theme. */
export function QrCode({ text }: { text: string }) {
  const code = qrPath(text);
  if (!code) return <QrPlaceholder>Too much for one QR code. Use Copy Link, or tick fewer records.</QrPlaceholder>;
  // Every square covers the same whole number of screen pixels. Uneven squares are what stops a
  // dense code from scanning.
  const density = window.devicePixelRatio || 1;
  const square = Math.max(1, Math.floor((MAX_WIDTH * density) / code.size)) / density;
  return (
    <svg
      role="img"
      aria-label="QR code that opens the share link"
      viewBox={`0 0 ${code.size} ${code.size}`}
      width={code.size * square}
      height={code.size * square}
      shapeRendering="crispEdges"
      className="mx-auto h-auto max-w-full rounded-lg bg-white"
    >
      <path d={code.path} fill="#000" />
    </svg>
  );
}
