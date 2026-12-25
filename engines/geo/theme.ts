import type { RGB } from "../shared/math";

export const COLOR = {
  sand: [143, 163, 154],
  snow: [30, 43, 34],
  water: [31, 111, 139],
  ember: [196, 64, 24],
  ink: [30, 43, 34],
  glint: [238, 241, 236],
  green: [46, 107, 63],
} satisfies Record<string, RGB>;

/** Below this width the map sits in the top third and the cards scroll under it. */
export const isNarrow = (w: number) => w <= 900;
