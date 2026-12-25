export interface Raster {
  lon0: number;
  lat1: number;
  step: number;
  cols: number;
  rows: number;
  b64: string;
}

/** Turns a packed raster into a point-in-land test. */
export function mask(R: Raster) {
  const s = atob(R.b64);
  const bits = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bits[i] = s.charCodeAt(i);
  return (lon: number, lat: number) => {
    const i = Math.floor((lon - R.lon0) / R.step), j = Math.floor((R.lat1 - lat) / R.step);
    if (i < 0 || j < 0 || i >= R.cols || j >= R.rows) return false;
    const n = j * R.cols + i;
    return ((bits[n >> 3] >> (n & 7)) & 1) === 1;
  };
}
