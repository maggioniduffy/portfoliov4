/** The section under the middle of the screen, or null when there is none. */
export function sectionAtMiddle(sections: Iterable<HTMLElement>): HTMLElement | null {
  const mid = window.innerHeight / 2;
  for (const s of sections) {
    const r = s.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) return s;
  }
  return null;
}

/**
 * Reports the section at the middle of the screen: up or down, fast or slow, it is always
 * measured and never inferred from what was crossed on the way.
 */
export function trackSections(sections: HTMLElement[], onChange: (id: string) => void) {
  let active: string | undefined;
  let raf = 0;
  const pick = () => {
    raf = 0;
    const id = sectionAtMiddle(sections)?.id;
    if (!id || id === active) return;
    active = id;
    onChange(id);
  };
  const queue = () => {
    if (!raf) raf = requestAnimationFrame(pick);
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  pick();
  return () => {
    removeEventListener("scroll", queue);
    removeEventListener("resize", queue);
    cancelAnimationFrame(raf);
  };
}
