import { mkdir, writeFile } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';

const output = new URL('../icons/', import.meta.url);
const cream = '#faf6ee';
const pink = '#f7e2e4';
const ink = '#344963';

function ellipse(cx, cy, rx, ry, angle = 0) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    return ((dx * cos + dy * sin) / rx) ** 2 + ((dy * cos - dx * sin) / ry) ** 2 <= 1;
  };
}

function polygon(...vertices) {
  return (x, y) => {
    let inside = false;
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
      const [ax, ay] = vertices[i];
      const [bx, by] = vertices[j];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
    }
    return inside;
  };
}

function sparkle(x, y, radius) {
  const inner = radius * .28;
  return polygon([x, y - radius], [x + inner, y - inner], [x + radius, y], [x + inner, y + inner],
    [x, y + radius], [x - inner, y + inner], [x - radius, y], [x - inner, y - inner]);
}

// All foreground layers fit in the central circle. The maskable icon keeps the
// cream background to the edges so platforms can apply any launcher mask.
const art = [
  [pink, ellipse(.5, .5, .365, .365)],
  ['#fbebea', ellipse(.48, .475, .322, .322)],
  ['#fffaf2', sparkle(.25, .37, .041)],
  ['#fffaf2', sparkle(.737, .294, .035)],
  ['#dfa2af', sparkle(.769, .653, .026)],
  ['#e6aebb', ellipse(.318, .284, .012, .012)],
  ['#e6aebb', ellipse(.802, .446, .010, .010)],
  ['#edc2c8', ellipse(.514, .752, .188, .031)],
  [ink, ellipse(.434, .712, .046, .022, -.23)],
  [ink, ellipse(.551, .716, .039, .021, .15)],
  ['#cb7d91', ellipse(.313, .560, .046, .104, -.86)],
  ['#dea0ab', ellipse(.326, .557, .040, .088, -1.15)],
  ['#c68091', ellipse(.498, .542, .212, .179, -.14)],
  ['#fff5e4', ellipse(.498, .541, .202, .169, -.14)],
  ['#f3d7d0', ellipse(.505, .582, .168, .120, -.16)],
  ['#f8e6d7', ellipse(.522, .566, .158, .120, -.16)],
  ['#c68091', ellipse(.530, .333, .028, .072, -.75)],
  ['#c68091', ellipse(.562, .331, .024, .060, .40)],
  ['#f4c1c6', ellipse(.533, .333, .019, .062, -.75)],
  ['#f4c1c6', ellipse(.562, .333, .017, .050, .40)],
  ['#c68091', ellipse(.597, .455, .146, .127, .17)],
  ['#fff5e4', ellipse(.597, .456, .137, .118, .17)],
  ['#d591a1', ellipse(.448, .560, .087, .061, -.35)],
  ['#f0bac2', ellipse(.449, .556, .079, .053, -.35)],
  ['#f8cbd0', ellipse(.454, .546, .060, .034, -.35)],
  ['#d69c59', polygon([.695, .471], [.783, .484], [.717, .513])],
  ['#f2bc7c', polygon([.703, .478], [.767, .485], [.72, .504])],
  ['#efadb8', ellipse(.603, .500, .044, .025, .14)],
  [ink, ellipse(.654, .441, .020, .024)],
  ['#fffdf8', ellipse(.660, .433, .007, .007)],
];

function rgb(color) {
  return [1, 3, 5].map((index) => Number.parseInt(color.slice(index, index + 2), 16));
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const byte of body) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  const result = Buffer.alloc(body.length + 8);
  result.writeUInt32BE(data.length);
  body.copy(result, 4);
  result.writeUInt32BE((crc ^ 0xffffffff) >>> 0, result.length - 4);
  return result;
}

function renderPng(size, scale) {
  const layers = art.map(([color, contains]) => [rgb(color), contains]).reverse();
  const background = rgb(cream);
  const samples = [.25, .75];
  const stride = size * 3 + 1;
  const rows = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const pixel = [0, 0, 0];
      for (const dy of samples) {
        for (const dx of samples) {
          const u = ((x + dx) / size - .5) / scale + .5;
          const v = ((y + dy) / size - .5) / scale + .5;
          const color = layers.find(([, contains]) => contains(u, v))?.[0] ?? background;
          for (let channel = 0; channel < 3; channel++) pixel[channel] += color[channel];
        }
      }
      for (let channel = 0; channel < 3; channel++) {
        rows[y * stride + 1 + x * 3 + channel] = Math.round(pixel[channel] / 4);
      }
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 2;
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

await mkdir(output, { recursive: true });
for (const [file, size, scale] of [
  ['icon-192.png', 192, 1.17],
  ['icon-512.png', 512, 1.17],
  ['icon-maskable.png', 512, 1],
  ['apple-touch-icon.png', 180, 1.17],
]) {
  await writeFile(new URL(file, output), renderPng(size, scale));
}
