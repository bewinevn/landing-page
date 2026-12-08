// "Tự xếp hộp 6 lon" on /products (see src/components/Box6Builder.astro).
// Drag a can onto the box, or tap it: the can flies into the next free slot
// and turns on its side. Tap a can in the box to take it out. A full box
// goes to checkout with each can at its box price.
import { setCart, type CartLine } from "./cart-client";

interface Can {
  productId: string;
  image: string;
  price: number;
  boxPrice: number;
}

const DRAG_THRESHOLD = 6;
const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function formatVnd(amount: number): string {
  return amount.toLocaleString("vi-VN");
}

function init() {
  const root = document.querySelector<HTMLElement>("[data-box6]");
  if (!root || root.dataset.box6Init === "true") return;
  root.dataset.box6Init = "true";

  const i18n = JSON.parse(root.dataset.i18n ?? "{}") as {
    count: string;
    full: string;
    needMore: string;
  };
  const box = root.querySelector<HTMLElement>("[data-box6-box]")!;
  const slots = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-box6-slot]"),
  );
  const tiles = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-box6-can]"),
  );
  const countEl = root.querySelector<HTMLElement>("[data-box6-count]")!;
  const barEl = root.querySelector<HTMLElement>("[data-box6-bar]")!;
  const totalEl = root.querySelector<HTMLElement>("[data-box6-total]")!;
  const oldEl = root.querySelector<HTMLElement>("[data-box6-old]")!;
  const buyBtn = root.querySelector<HTMLButtonElement>("[data-box6-buy]")!;
  const buyLabel = root.querySelector<HTMLElement>("[data-box6-buy-label]")!;
  const resetBtn = root.querySelector<HTMLButtonElement>("[data-box6-reset]")!;

  const contents: (Can | null)[] = slots.map(() => null);
  // Slots a can is currently flying into: taken, but not drawn yet.
  const pending = new Set<number>();

  const canOf = (tile: HTMLButtonElement): Can => ({
    productId: tile.dataset.productId!,
    image: tile.dataset.image!,
    price: parseInt(tile.dataset.price ?? "0", 10),
    boxPrice: parseInt(tile.dataset.boxPrice ?? "0", 10),
  });
  const filled = () => contents.filter(Boolean).length + pending.size;
  const inBox = (productId: string) =>
    contents.filter((c) => c?.productId === productId).length +
    Array.from(pending).filter((i) => slots[i].dataset.pendingId === productId)
      .length;
  const freeSlot = (preferred?: number) => {
    if (
      preferred !== undefined &&
      !contents[preferred] &&
      !pending.has(preferred)
    )
      return preferred;
    return contents.findIndex((c, i) => !c && !pending.has(i));
  };
  const canAdd = (tile: HTMLButtonElement) =>
    !tile.disabled &&
    filled() < slots.length &&
    inBox(tile.dataset.productId!) <
      parseInt(tile.dataset.available ?? "0", 10);

  function render() {
    const n = contents.filter(Boolean).length;
    const total = contents.reduce((s, c) => s + (c?.boxPrice ?? 0), 0);
    const old = contents.reduce((s, c) => s + (c?.price ?? 0), 0);
    countEl.textContent =
      n === slots.length ? i18n.full : i18n.count.replace("{n}", String(n));
    barEl.style.width = `${(n / slots.length) * 100}%`;
    totalEl.textContent = formatVnd(total);
    oldEl.hidden = old <= total;
    oldEl.textContent = `${formatVnd(old)} ₫`;
    buyBtn.disabled = n < slots.length;
    buyLabel.textContent =
      n < slots.length
        ? i18n.needMore.replace("{n}", String(slots.length - n))
        : (buyLabel.dataset.label ?? "");
    resetBtn.disabled = n === 0;
    const next = freeSlot();
    slots.forEach((s, i) => {
      s.disabled = !contents[i];
      s.dataset.next = i === next ? "true" : "false";
    });
    tiles.forEach((t) => {
      const available = parseInt(t.dataset.available ?? "0", 10);
      t.dataset.picked =
        available > 0 && inBox(t.dataset.productId!) >= available
          ? "true"
          : "false";
    });
    box.dataset.full = n === slots.length ? "true" : "false";
  }

  function drawSlot(i: number) {
    const slot = slots[i];
    slot.querySelector(".box6-lying")?.remove();
    const can = contents[i];
    if (!can) return;
    const img = document.createElement("img");
    img.src = can.image;
    img.alt = "";
    img.className = "box6-lying";
    img.draggable = false;
    slot.appendChild(img);
    return img;
  }

  // Where the square product photo sits when lying in slot i (viewport px).
  function slotTarget(i: number) {
    const r = slots[i].getBoundingClientRect();
    const size = r.width * 1.23;
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, size };
  }

  // Where the square photo shows in a tile (its img is scaled 1.25 in CSS).
  function tileSource(tile: HTMLButtonElement) {
    const r = tile.querySelector("img")!.getBoundingClientRect();
    return {
      cx: r.left + r.width / 2,
      cy: r.top + r.height / 2,
      size: r.width,
    };
  }

  function makeGhost(src: string, size: number) {
    const g = document.createElement("img");
    g.src = src;
    g.alt = "";
    g.className = "box6-ghost";
    g.style.width = g.style.height = `${size}px`;
    document.body.appendChild(g);
    return g;
  }

  const place = (
    g: HTMLElement,
    cx: number,
    cy: number,
    size: number,
    base: number,
    rot = 0,
    lift = 1,
  ) =>
    `translate(${cx - base / 2}px, ${cy - base / 2}px) scale(${(size / base) * lift}) rotate(${rot}deg)`;

  // Fly a can (ghost) from where it is into slot i, turning it on its side.
  function flyIn(
    tile: HTMLButtonElement,
    from: { cx: number; cy: number; size: number },
    i: number,
    ghost?: HTMLImageElement,
  ) {
    const can = canOf(tile);
    pending.add(i);
    slots[i].dataset.pendingId = can.productId;
    render();
    const base = from.size;
    const g = ghost ?? makeGhost(can.image, base);
    g.style.width = g.style.height = `${base}px`;
    const to = slotTarget(i);
    const finish = () => {
      g.remove();
      pending.delete(i);
      delete slots[i].dataset.pendingId;
      contents[i] = can;
      const img = drawSlot(i);
      if (img && !reduceMotion()) {
        img.animate(
          [
            { transform: "translate(-50%, -50%) rotate(-90deg) scale(1.08)" },
            { transform: "translate(-50%, -50%) rotate(-90deg) scale(0.97)" },
            { transform: "translate(-50%, -50%) rotate(-90deg) scale(1)" },
          ],
          { duration: 260, easing: "ease-out" },
        );
      }
      render();
    };
    if (reduceMotion()) return finish();
    // Arc over the box: rise a little, then drop in while turning.
    const midX = (from.cx + to.cx) / 2;
    const midY = Math.min(from.cy, to.cy) - 60;
    const anim = g.animate(
      [
        {
          transform: place(
            g,
            from.cx,
            from.cy,
            from.size,
            base,
            0,
            ghost ? 1.08 : 1,
          ),
          offset: 0,
        },
        {
          transform: place(
            g,
            midX,
            midY,
            (from.size + to.size) / 2,
            base,
            -50,
            1.1,
          ),
          offset: 0.55,
        },
        { transform: place(g, to.cx, to.cy, to.size, base, -90), offset: 1 },
      ],
      { duration: 520, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" },
    );
    anim.onfinish = finish;
    anim.oncancel = finish;
  }

  function addFromTile(tile: HTMLButtonElement, preferred?: number) {
    if (!canAdd(tile)) return;
    const i = freeSlot(preferred);
    if (i < 0) return;
    flyIn(tile, tileSource(tile), i);
  }

  function removeFromSlot(i: number) {
    const can = contents[i];
    if (!can) return;
    const img = slots[i].querySelector<HTMLElement>(".box6-lying");
    contents[i] = null;
    render();
    if (!img || reduceMotion()) return drawSlot(i);
    const anim = img.animate(
      [
        {
          transform: "translate(-50%, -50%) rotate(-90deg) scale(1)",
          opacity: 1,
        },
        {
          transform: "translate(-50%, -90%) rotate(-60deg) scale(0.9)",
          opacity: 0,
        },
      ],
      { duration: 240, easing: "ease-in", fill: "forwards" },
    );
    anim.onfinish = () => drawSlot(i);
  }

  // Tap or drag a can.
  tiles.forEach((tile) => {
    tile.addEventListener("pointerdown", (e) => {
      if (tile.disabled || (e.pointerType === "mouse" && e.button !== 0))
        return;
      e.preventDefault();
      const start = { x: e.clientX, y: e.clientY };
      const src = tileSource(tile);
      let ghost: HTMLImageElement | null = null;
      let over = false;
      tile.setPointerCapture(e.pointerId);

      const overBox = (x: number, y: number) => {
        const r = box.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      };
      const slotAt = (x: number, y: number) =>
        slots.findIndex((s) => {
          const r = s.getBoundingClientRect();
          return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        });

      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - start.x;
        const dy = ev.clientY - start.y;
        if (!ghost) {
          if (Math.hypot(dx, dy) < DRAG_THRESHOLD || !canAdd(tile)) return;
          ghost = makeGhost(tile.dataset.image!, src.size);
          box.dataset.dragging = "true";
        }
        over = overBox(ev.clientX, ev.clientY);
        box.dataset.over = over ? "true" : "false";
        // Tilt toward lying down as the can gets over the box.
        ghost.style.transform = place(
          ghost,
          src.cx + dx,
          src.cy + dy,
          src.size,
          src.size,
          over ? -35 : -8,
          1.08,
        );
      };

      const end = (ev: PointerEvent) => {
        tile.removeEventListener("pointermove", move);
        tile.removeEventListener("pointerup", end);
        tile.removeEventListener("pointercancel", end);
        box.dataset.dragging = "false";
        box.dataset.over = "false";
        if (!ghost) {
          if (ev.type === "pointerup") addFromTile(tile);
          return;
        }
        const g = ghost;
        const here = {
          cx: src.cx + ev.clientX - start.x,
          cy: src.cy + ev.clientY - start.y,
          size: src.size,
        };
        const i =
          over && ev.type === "pointerup" && canAdd(tile)
            ? freeSlot(slotAt(ev.clientX, ev.clientY))
            : -1;
        if (i >= 0) {
          flyIn(tile, here, i, g);
          return;
        }
        // Dropped outside the box: the can goes back.
        const back = g.animate(
          [
            {
              transform: place(
                g,
                here.cx,
                here.cy,
                src.size,
                src.size,
                -8,
                1.08,
              ),
            },
            { transform: place(g, src.cx, src.cy, src.size, src.size, 0) },
          ],
          { duration: 260, easing: "ease-out", fill: "forwards" },
        );
        back.onfinish = () => g.remove();
      };

      tile.addEventListener("pointermove", move);
      tile.addEventListener("pointerup", end);
      tile.addEventListener("pointercancel", end);
    });
    // Keyboard: Enter / Space on a focused can adds it.
    tile.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        addFromTile(tile);
      }
    });
  });

  slots.forEach((slot, i) =>
    slot.addEventListener("click", () => removeFromSlot(i)),
  );

  resetBtn.addEventListener("click", () => {
    contents.forEach((_, i) => removeFromSlot(i));
  });

  buyBtn.addEventListener("click", () => {
    if (contents.some((c) => !c)) return;
    const byProduct = new Map<string, CartLine>();
    contents.forEach((c) => {
      const line = byProduct.get(c!.productId);
      if (line) line.quantity += 1;
      else
        byProduct.set(c!.productId, {
          productId: c!.productId,
          quantity: 1,
          unitPriceOverrideVnd: c!.boxPrice,
        });
    });
    setCart(Array.from(byProduct.values()));
    window.location.href = "/checkout";
  });

  render();
}

init();
document.addEventListener("astro:page-load", init);
