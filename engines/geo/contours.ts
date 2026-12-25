import { clear, fit, surface } from "../shared/canvas";
import { fbm, rgba } from "../shared/math";
import { Ticker, type Motion } from "../shared/ticker";
import { COLOR } from "./theme";

const CELL = 7, LEVELS = 14;

/** Stippled contour lines that bend under the cursor. */
export class Contours {
  private readonly s;
  private readonly ticker: Ticker;
  private readonly ac = new AbortController();
  private readonly io: IntersectionObserver;
  private cols = 0;
  private rows = 0;
  private base = new Float32Array(0);
  private pointer: { x: number; y: number } | null = null;
  private bump = 0;
  private t = 0;
  private visible = true;

  constructor(
    private readonly cv: HTMLCanvasElement,
    motion: Motion,
    /** The globe's disc in viewport pixels, which the lines leave clear. */
    private readonly disc?: () => { x: number; y: number; r: number },
    onVisible?: (visible: boolean) => void,
  ) {
    this.s = surface(cv);
    this.ticker = new Ticker(this.frame, () => motion.live && this.visible);
    this.resize();
    const { signal } = this.ac;
    cv.addEventListener(
      "pointermove",
      (e) => {
        const r = cv.getBoundingClientRect();
        this.pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      },
      { passive: true, signal },
    );
    cv.addEventListener("pointerleave", () => (this.pointer = null), { signal });
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      onVisible?.(this.visible);
      this.kick();
    });
    this.io.observe(cv);
  }

  resize() {
    if (!fit(this.cv, this.s)) return;
    const cols = (this.cols = Math.ceil(this.s.w / CELL) + 1), rows = (this.rows = Math.ceil(this.s.h / CELL) + 1);
    this.base = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = i / cols, y = j / rows;
        this.base[j * cols + i] = fbm(x * 3.2 + 11, y * 2.2 + 4, 4) * 1.1 + (1 - x) * 0.55 + Math.sin(y * 3 + x * 2) * 0.05;
      }
  }
  kick() {
    this.ticker.kick();
  }
  stop() {
    this.ticker.stop();
  }
  destroy() {
    this.ticker.stop();
    this.ac.abort();
    this.io.disconnect();
  }

  private frame = () => {
    this.t++;
    this.bump += ((this.pointer ? 1 : 0) - this.bump) * 0.08;
    // The lines drift slowly; only the bend under the cursor needs every frame.
    if (this.t % 2 === 0 || this.bump > 0.01) this.draw();
    return true;
  };

  draw() {
    clear(this.s);
    const { g } = this.s, { cols, rows, base, pointer: m } = this;
    const top = this.cv.getBoundingClientRect().top, d = this.disc?.(), keep = d ? (d.r + 28) ** 2 : 0;
    const drift = Float32Array.from({ length: cols }, (_, i) => Math.sin(this.t * 0.01 + i * 0.02) * 0.012);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = i * CELL, y = j * CELL;
        let h = base[j * cols + i] + drift[i];
        if (m) h += this.bump * 0.35 * Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / 9000);
        const level = h * LEVELS, line = Math.floor(level);
        if (level - line >= 0.12) continue;
        if (d && (x - d.x) ** 2 + (y + top - d.y) ** 2 < keep) continue;
        const s = line % 4 === 0 ? 2.2 : 1.4;
        g.fillStyle = rgba(COLOR.green, (0.2 + h * 0.45) * 0.5);
        g.fillRect(x - s / 2, y - s / 2, s, s);
      }
  }
}
