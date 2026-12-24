import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

type Spot = { x: number; y: number };
type Layout = { spots: Map<string, Spot>; height: number };
type Sizes = { widths: Map<string, number>; rowWidth: number; tabHeight: number; gap: number };

type Drag = {
  id: string;
  /** Top left corner of the dragged tab inside the row. */
  at: Spot;
  /** Its place in the order if dropped now. */
  index: number;
  /** Where every tab sat when the drag began, and where they sit if dropped now. */
  from: Layout;
  to: Layout;
};

/** A mouse has to travel this far before a press becomes a drag, so clicks still just open a subject. */
const MOUSE_SLOP = 5;
/** Touch: hold this long to pick a tab up. Moving further than the slop first scrolls the page instead. */
const HOLD_MS = 250;
const TOUCH_SLOP = 8;
/** How long tabs take to slide aside, or into place on drop. */
const GLIDE_MS = 160;

const clamp = (n: number, max: number) => Math.min(Math.max(n, 0), Math.max(max, 0));

function withMoved(ids: string[], id: string, index: number): string[] {
  const order = ids.filter((other) => other !== id);
  order.splice(index, 0, id);
  return order;
}

/** Where each tab lands in this order: left to right, wrapping onto new lines as the row itself does. */
function layOut(order: string[], { widths, rowWidth, tabHeight, gap }: Sizes): Layout {
  const spots = new Map<string, Spot>();
  let x = 0;
  let y = 0;
  for (const id of order) {
    const width = widths.get(id) ?? 0;
    if (x > 0 && x + width > rowWidth + 0.1) {
      x = 0;
      y += tabHeight + gap;
    }
    spots.set(id, { x, y });
    x += width + gap;
  }
  return { spots, height: y + tabHeight };
}

type TabDragOptions = {
  /** The tabs in order. Each tab element carries its id in data-tab. */
  ids: string[];
  /** A tab was picked up. */
  onStart: (id: string) => void;
  /** It was dropped at this place in the order (0 is first). */
  onDrop: (id: string, index: number) => void;
};

const tabsIn = (row: HTMLElement) => [...row.querySelectorAll<HTMLElement>("[data-tab]")];

/**
 * Drag to reorder a row of tabs, like browser tabs. The dragged tab follows the pointer inside the
 * row and the others slide aside to show where it will land. The real order only changes on drop,
 * and Esc puts everything back.
 *
 * Every possible place is worked out when the drag begins; the tab takes the one it is closest to.
 * That depends only on where the pointer is, so tabs of different widths never flicker back and forth.
 */
export function useTabDrag({ ids, onStart, onDrop }: TabDragOptions) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragging = useRef(false);
  /** Stops listening for the press in progress, if any. */
  const stop = useRef<(() => void) | null>(null);
  /** Where each tab was on screen as it was let go, so it can glide from there to its new place. */
  const letGo = useRef<Map<string, DOMRect> | null>(null);

  useEffect(() => {
    // Keeps the page still while a tab is dragged by touch. React's own touch handlers can't do this.
    const row = rowRef.current;
    const hold = (e: TouchEvent) => {
      if (dragging.current) e.preventDefault();
    };
    row?.addEventListener("touchmove", hold, { passive: false });
    return () => {
      row?.removeEventListener("touchmove", hold);
      stop.current?.();
    };
  }, []);

  useLayoutEffect(() => {
    const was = letGo.current;
    if (drag || !was || !rowRef.current) return;
    letGo.current = null;
    for (const tab of tabsIn(rowRef.current)) {
      const old = was.get(tab.dataset.tab ?? "");
      if (!old) continue;
      const now = tab.getBoundingClientRect();
      const dx = old.left - now.left;
      const dy = old.top - now.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      tab.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: GLIDE_MS, easing: "ease-out" });
    }
  }, [drag]);

  function onPointerDown(e: PointerEvent<HTMLElement>, id: string) {
    const row = rowRef.current;
    if (!row || e.button !== 0 || !e.isPrimary || ids.length < 2) return;
    stop.current?.();

    const { pointerId, clientX: startX, clientY: startY } = e;
    const mouse = e.pointerType === "mouse";
    const tab = e.currentTarget.getBoundingClientRect();
    const grab = { x: startX - tab.left, y: startY - tab.top };
    let current: Drag | null = null;
    let follow: ((x: number, y: number) => void) | null = null;

    const begin = () => {
      const box = row.getBoundingClientRect();
      const sizes: Sizes = {
        widths: new Map(tabsIn(row).map((el) => [el.dataset.tab ?? "", el.getBoundingClientRect().width])),
        rowWidth: box.width,
        tabHeight: tab.height,
        gap: parseFloat(getComputedStyle(row).columnGap) || 0,
      };
      const from = layOut(ids, sizes);
      const places = ids.map((_, index) => layOut(withMoved(ids, id, index), sizes));
      const maxY = Math.max(...places.map((place) => place.height)) - tab.height;

      follow = (x, y) => {
        // Measured every time, so it stays under the pointer if the page scrolls meanwhile.
        const now = row.getBoundingClientRect();
        const at = { x: clamp(x - now.left - grab.x, box.width - tab.width), y: clamp(y - now.top - grab.y, maxY) };
        const distance = places.map((place) => {
          const spot = place.spots.get(id)!;
          return Math.hypot(spot.x - at.x, spot.y - at.y);
        });
        const index = distance.indexOf(Math.min(...distance));
        current = { id, at, index, from, to: places[index] };
        setDrag(current);
      };

      dragging.current = true;
      onStart(id);
    };

    const finish = (drop: boolean) => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
      stop.current = null;
      if (!dragging.current) return;
      dragging.current = false;
      letGo.current = new Map(tabsIn(row).map((el) => [el.dataset.tab ?? "", el.getBoundingClientRect()]));
      setDrag(null);
      if (drop && current) onDrop(id, current.index);
    };

    const onMove = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (!follow) {
        const moved = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (mouse && moved >= MOUSE_SLOP) begin();
        else if (!mouse && moved >= TOUCH_SLOP) finish(false);
      }
      follow?.(ev.clientX, ev.clientY);
    };
    const onUp = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId === pointerId) finish(true);
    };
    const onCancel = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId === pointerId) finish(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") finish(false);
    };

    const timer = mouse
      ? undefined
      : setTimeout(() => {
          begin();
          follow?.(startX, startY);
        }, HOLD_MS);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    stop.current = () => finish(false);
  }

  /** Moves a tab to where it should show during a drag. */
  function tabStyle(id: string): CSSProperties | undefined {
    const home = drag?.from.spots.get(id);
    const spot = id === drag?.id ? drag.at : drag?.to.spots.get(id);
    if (!drag || !home || !spot) return undefined;
    const transform = `translate(${spot.x - home.x}px, ${spot.y - home.y}px)`;
    return id === drag.id ? { transform, zIndex: 1 } : { transform, transition: `transform ${GLIDE_MS}ms ease-out` };
  }

  // The new order can wrap onto more or fewer lines, so what is below moves along with it.
  const rowStyle: CSSProperties | undefined = drag ? { marginBottom: drag.to.height - drag.from.height } : undefined;

  return { rowRef, draggedId: drag?.id ?? null, onPointerDown, tabStyle, rowStyle };
}
