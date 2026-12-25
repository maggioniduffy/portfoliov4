import { clear, fit, surface } from "../shared/canvas";
import { rgba, TAU, vnoise } from "../shared/math";
import { BLUE } from "./theme";

interface Trail {
  x: number;
  y: number;
  dir: number;
  /** Frames until the next turn. */
  turn: number;
  age: number;
  life: number;
  corners: [number, number][];
}

const EDDIES = [[0.12, 0.24, 150], [0.52, 0.8, 190], [0.94, 0.12, 130]];

/** The wind of the geospatial portfolio, routed like a circuit. */
export class Circuit {
  private readonly s;
  private trails: Trail[] = [];
  private gust = 0;

  constructor(
    private readonly cv: HTMLCanvasElement,
    /** The scene's disc, which the lines go around. */
    private readonly blocked: (x: number, y: number) => boolean,
  ) {
    this.s = surface(cv);
  }

  resize() {
    if (!fit(this.cv, this.s)) return false;
    this.trails = Array.from({ length: this.s.w <= 900 ? 26 : 70 }, () => {
      const p = this.spawn({} as Trail);
      p.age = Math.random() * p.life;
      return p;
    });
    return true;
  }

  puff(v: number) {
    this.gust = Math.min(1.5, this.gust + v);
  }

  private spawn(p: Trail) {
    return Object.assign(p, {
      x: Math.random() * this.s.w,
      y: Math.random() * this.s.h,
      dir: 0,
      turn: 0,
      age: 0,
      life: 140 + Math.random() * 200,
      corners: [],
    });
  }

  step(time: number) {
    const { w: W, h: H } = this.s;
    this.gust *= 0.96;
    for (const p of this.trails) {
      if (p.turn-- <= 0) {
        let a = (vnoise(p.x * 0.0022 + time * 0.0006, p.y * 0.0022) - 0.5) * 4;
        for (const [ex, ey, r] of EDDIES) {
          const dx = p.x - ex * W, dy = p.y - ey * H;
          if (Math.hypot(dx, dy) < r) a = Math.atan2(dx, -dy) + 0.25;
        }
        p.dir = (Math.round(a / (Math.PI / 4)) * Math.PI) / 4;
        p.turn = 14 + Math.random() * 26;
        p.corners.push([p.x, p.y]);
        if (p.corners.length > 6) p.corners.shift();
      }
      const v = 1.1 + this.gust * 2;
      p.x += Math.cos(p.dir) * v;
      p.y += Math.sin(p.dir) * v;
      if (++p.age > p.life || p.x < -40 || p.y < -40 || p.x > W + 40 || p.y > H + 40 || this.blocked(p.x, p.y)) this.spawn(p);
    }
  }

  draw() {
    clear(this.s);
    const { g } = this.s;
    g.lineWidth = 1.2;
    g.lineJoin = "round";
    for (const p of this.trails) {
      const k = Math.min(1, p.age / 30, (p.life - p.age) / 30);
      if (k <= 0) continue;
      const q: [number, number][] = [...p.corners, [p.x, p.y]];
      for (let i = 1; i < q.length; i++) {
        g.strokeStyle = rgba(BLUE, (k * 0.34 * i) / q.length);
        g.beginPath();
        g.moveTo(q[i - 1][0], q[i - 1][1]);
        g.lineTo(q[i][0], q[i][1]);
        g.stroke();
      }
      g.fillStyle = rgba(BLUE, k * 0.75);
      g.beginPath();
      g.arc(p.x, p.y, 1.9, 0, TAU);
      g.fill();
    }
  }
}
