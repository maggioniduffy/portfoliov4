/**
 * One animation loop. `frame` returns whether it needs another frame, so a scene that has
 * settled costs nothing. `allowed` is checked before every frame.
 */
export class Ticker {
  private raf = 0;
  private last = 0;

  constructor(
    private readonly frame: () => boolean,
    private readonly allowed: () => boolean,
  ) {}

  kick() {
    if (!this.raf && this.allowed()) this.raf = requestAnimationFrame(this.run);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private run = (now: number) => {
    this.raf = 0;
    if (!this.allowed()) return;
    // The motion was tuned per frame at 60 Hz; faster screens skip frames to keep that speed.
    if (now - this.last < 12) {
      this.raf = requestAnimationFrame(this.run);
      return;
    }
    this.last = now;
    if (this.frame()) this.raf = requestAnimationFrame(this.run);
  };
}

/** Shared run state for the loops of one engine. */
export class Motion {
  hidden = document.hidden;
  constructor(
    public paused: boolean,
    public readonly reduced: boolean,
  ) {}
  /** True while loops may run. When false, scenes jump straight to their final state. */
  get live() {
    return !this.paused && !this.reduced && !this.hidden;
  }
  /** True when changes must appear without a transition. */
  get still() {
    return this.paused || this.reduced;
  }
}
