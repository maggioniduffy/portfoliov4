import type { StirrableEngine } from "./types";

/** Text and controls the cursor ring must never cover. */
const QUIET = ".card,.panel,header,footer,.hud,.stage,[data-quiet],a,button";

/** The coordinates ring that follows a mouse over the open background. */
export function mountCursor(ring: HTMLElement, engine: Pick<StirrableEngine, "locate">) {
  const label = ring.lastElementChild as HTMLElement;
  const ac = new AbortController();
  const hide = () => {
    ring.style.opacity = "0";
  };
  addEventListener(
    "pointermove",
    (e) => {
      const over = e.target instanceof Element && e.target.closest(QUIET);
      const text = e.pointerType === "touch" || over ? null : engine.locate(e.clientX, e.clientY);
      if (text === null) return hide();
      ring.style.opacity = "1";
      ring.style.transform = `translate(${e.clientX - 11}px,${e.clientY - 11}px)`;
      label.textContent = text;
    },
    { passive: true, signal: ac.signal },
  );
  document.documentElement.addEventListener("pointerleave", hide, { signal: ac.signal });
  return () => {
    ac.abort();
    hide();
  };
}

/** Hovering or focusing a link stirs the current. Links marked data-gust stir it harder. */
export function mountStir(engine: Pick<StirrableEngine, "stir">) {
  const ac = new AbortController();
  let last: Element | null = null;
  const on = (e: Event) => {
    const el = e.target instanceof Element ? e.target.closest("a,button") : null;
    if (el && el !== last) engine.stir(el.hasAttribute("data-gust") ? 1.4 : 0.25);
    last = el;
  };
  document.addEventListener("pointerover", on, { passive: true, signal: ac.signal });
  document.addEventListener("focusin", on, { signal: ac.signal });
  return () => ac.abort();
}
