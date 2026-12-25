// Builds the bitmap icons from app/icon.svg. Run it after changing that file: node scripts/build-icons.mjs
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const icon = await readFile("app/icon.svg", "utf8");
/** Phones cut their own corners, so these have none. */
const square = icon.replace('rx="14"', 'rx="0"');
/** Android may cut a circle: the letters shrink to stay inside it. */
const maskable = square.replace(/<path fill="#fff"/, '<path transform="translate(32 32) scale(.8) translate(-32 -32)" fill="#fff"');

const png = (svg, size) => sharp(Buffer.from(svg), { density: (72 * size) / 16 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** An .ico file is a small index followed by the PNG files. */
async function ico(sizes) {
  const images = await Promise.all(sizes.map((s) => png(icon, s)));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  images.forEach((image, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(sizes[i], at);
    head.writeUInt8(sizes[i], at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(image.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += image.length;
  });
  return Buffer.concat([head, ...images]);
}

await Promise.all([
  ico([16, 32, 48]).then((b) => writeFile("app/favicon.ico", b)),
  png(square, 180).then((b) => writeFile("app/apple-icon.png", b)),
  png(icon, 192).then((b) => writeFile("public/icon-192.png", b)),
  png(icon, 512).then((b) => writeFile("public/icon-512.png", b)),
  png(maskable, 512).then((b) => writeFile("public/icon-maskable-512.png", b)),
]);
