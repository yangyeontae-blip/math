#!/usr/bin/env node
// pixelfx(https://github.com/patch-gg/pixelfx, MIT, Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez)의
// 효과 세 가지를 베리숲 색으로 다시 칠해 PNG 스프라이트 시트로 구워요. 게임은 pixelfx 코드를 불러오지 않고
// 구운 PNG(public/art/vfx/)와 표(src/vfx/pixelfx/sheets.ts)만 써요. 갤러리 글꼴은 쓰지 않아요.
//
//   node scripts/bake-pixelfx-vfx.mjs /path/to/pixelfx
//
// 고치는 법: 아래 PICKS의 팔레트·자르는 시각(until)·뭉툭 배율(block)을 바꾸고 다시 구워요.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const pixelfx = resolve(process.argv[2] ?? '../pixelfx');
const lib = await import(pathToFileURL(join(pixelfx, 'tools/lib/fxlib.mjs')).href);
const { encodePNG } = await import(pathToFileURL(join(pixelfx, 'tools/lib/png.mjs')).href);

// 베리숲 색: 크림·연두·분홍·노랑. 어두운 끝(외곽선·그림자 색)은 넣지 않아요.
const PICKS = [
  { key: 'hitPop', id: 'impacts/hit-spark', fps: 24, until: .42, block: 2, lift: 20, confetti: ['#ffb3c7', '#ffe27a'],
    palette: ['#ffb3c7', '#ffa3bb', '#ffc98a', '#ffd86b', '#ffeb9a', '#fff6d6', '#fffdf2'] },
  { key: 'critBurst', id: 'impacts/crit-hit', fps: 20, until: .7, block: 2, lift: 26, confetti: ['#ffb3c7', '#ffe27a', '#ffc98a'],
    palette: ['#ff9fbd', '#ff9fbd', '#ffb3c7', '#ffc2a0', '#ffd86b', '#ffe98f', '#fff6d6', '#fffdf2'] },
  { key: 'defeatSparkle', id: 'pickups/collect-burst', fps: 20, until: 1.0, block: 2, lift: 30, confetti: ['#ffb3c7', '#b9e48a', '#ffe27a', '#fff6d6'], berries: true,
    palette: ['#8fd16a', '#9ed97a', '#b9e48a', '#ffd86b', '#ffb3c7', '#ffe98f', '#fff6d6', '#fffdf2'] },
];

/** 칸(block×block)마다 가장 진한 점 하나로 줄여요. 1px 선이 굵고 뭉툭한 도트가 돼요. */
function chunky(rgba, w, h, k) {
  const W = Math.ceil(w / k), H = Math.ceil(h / k), out = new Uint8ClampedArray(W * H * 4);
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    let best = -1, score = -1;
    for (let y = Y * k; y < Math.min(h, Y * k + k); y++) for (let x = X * k; x < Math.min(w, X * k + k); x++) {
      const i = (y * w + x) * 4, s = rgba[i + 3] * 4 + rgba[i] + rgba[i + 1] + rgba[i + 2];
      if (s > score) { score = s; best = i; }
    }
    const o = (Y * W + X) * 4;
    // 반투명 빛 번짐은 조금 덜고, 또렷한 점은 그대로 둬요.
    const a = rgba[best + 3], alpha = a > 170 ? 255 : Math.round(a * .8);
    out[o] = rgba[best]; out[o + 1] = rgba[best + 1]; out[o + 2] = rgba[best + 2]; out[o + 3] = alpha;
  }
  return { rgba: out, w: W, h: H };
}

const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** 가운데 빛에서 떨어진 하얀 불티를 베리숲 색 반짝이로 바꿔요(자리마다 색이 정해져 반짝여요). */
function confetti(f, cx, cy, colors, core) {
  const C = colors.map(hex);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const i = (y * f.w + x) * 4; if (f.rgba[i + 3] < 120 || Math.hypot(x - cx, y - cy) < core) continue;
    if (f.rgba[i] + f.rgba[i + 1] + f.rgba[i + 2] < 690) continue;
    const c = C[((x * 7 + y * 13) >> 1) % C.length]; f.rgba[i] = c[0]; f.rgba[i + 1] = c[1]; f.rgba[i + 2] = c[2];
  }
}
// 잎·열매 조각: 베리숲이 직접 그린 작은 도트(원본 pixelfx 아님). 크림 테두리, 어두운 외곽선 없음.
const LEAF = ['.gG', 'gGl', 'Gl.'], BERRY = ['.pp.', 'pPwp', 'pPPp', '.pp.'];
const INK = { g: hex('#7fc65a'), G: hex('#9fd877'), l: hex('#d9f2a8'), p: hex('#f58fb0'), P: hex('#ff6f9a'), w: hex('#fffdf2') };
function stamp(f, art, x0, y0, flip, alpha) {
  art.forEach((row, dy) => [...row].forEach((ch, dx) => {
    if (ch === '.') return; const x = Math.round(x0 + (flip ? art[0].length - 1 - dx : dx)), y = Math.round(y0 + dy);
    if (x < 0 || y < 0 || x >= f.w || y >= f.h) return; const i = (y * f.w + x) * 4, c = INK[ch];
    f.rgba[i] = c[0]; f.rgba[i + 1] = c[1]; f.rgba[i + 2] = c[2]; f.rgba[i + 3] = Math.max(f.rgba[i + 3], alpha);
  }));
}
function berries(frames, cx, cy, fps) {
  // 열 조각이 둥근 빛 고리에서 사방으로 튀었다가 떨어지고, 하나씩 톡 사라져요(반투명으로 흐려지지 않게).
  const chips = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 + .3, v = 30 + (i * 37 % 13); return { berry: i % 3 === 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 - 16, flip: i % 2 === 1, end: .5 + (i * 7 % 10) / 22 }; });
  frames.forEach((f, n) => {
    const t = n / fps; if (t < .1) return;
    for (const c of chips) if (t < c.end) stamp(f, c.berry ? BERRY : LEAF, cx + c.vx * t - 1.5, cy + c.vy * t + 34 * t * t - 1.5, c.flip, 255);
  });
}

const outDir = resolve('public/art/vfx'), table = {};
mkdirSync(outDir, { recursive: true });
for (const pick of PICKS) {
  const fx = await lib.loadEffect(pick.id, join(pixelfx, 'src/fx'));
  const r = lib.renderFrames(fx, { bg: 'none', fps: pick.fps, actor: false, options: { palette: pick.palette } });
  const frames = r.frames.filter(f => f.t <= pick.until + 1e-6).map(f => chunky(f.clear, r.w, r.h, pick.block));
  const { w, h } = frames[0], [cx, cy] = fx.meta.origin.map(v => v / pick.block);
  const cz = cy - pick.lift / pick.block;
  if (pick.confetti) for (const f of frames) confetti(f, cx, cz, pick.confetti, 4);
  if (pick.berries) berries(frames, cx, cz, pick.fps);
  // 모든 장을 덮는 가장 작은 상자로 잘라 텍스처를 줄여요.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (const f of frames) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (f.rgba[(y * w + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(w - 1, x1 + 1); y1 = Math.min(h - 1, y1 + 1);
  const fw = x1 - x0 + 1, fh = y1 - y0 + 1, n = frames.length, cols = Math.ceil(Math.sqrt(n * fh / fw)), rows = Math.ceil(n / cols);
  const sheet = new Uint8ClampedArray(cols * fw * rows * fh * 4);
  frames.forEach((f, i) => {
    const ox = (i % cols) * fw, oy = Math.floor(i / cols) * fh;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const s = ((y + y0) * w + (x + x0)) * 4, d = ((oy + y) * cols * fw + ox + x) * 4;
      sheet[d] = f.rgba[s]; sheet[d + 1] = f.rgba[s + 1]; sheet[d + 2] = f.rgba[s + 2]; sheet[d + 3] = f.rgba[s + 3];
    }
  });
  const file = pick.key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + '.png';
  writeFileSync(join(outDir, file), encodePNG(cols * fw, rows * fh, sheet));
  table[pick.key] = { file, source: pick.id, fps: pick.fps, frames: n, columns: cols, rows, frame: [fw, fh], pivot: [+(cx - x0).toFixed(2), +(cz - y0).toFixed(2)] }; // 기준점 = 터지는 가운데
  console.log(`${pick.key}: ${pick.id} ${n}장 ${fw}x${fh} -> public/art/vfx/${file}`);
}
const ts = `// scripts/bake-pixelfx-vfx.mjs가 만든 표예요. 손으로 고치지 말고 다시 구워요.
// 그림 원본: pixelfx (https://github.com/patch-gg/pixelfx), MIT License,
// Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez. 베리숲 색으로 다시 칠하고 2배 뭉툭하게 줄였어요.
export type PixelSheet = { file: string; source: string; fps: number; frames: number; columns: number; rows: number; frame: [number, number]; pivot: [number, number] };
export const PIXEL_SHEETS = ${JSON.stringify(table, null, 2)} as const satisfies Record<string, PixelSheet>;
export type PixelBurstKind = keyof typeof PIXEL_SHEETS;
`;
mkdirSync(resolve('src/vfx/pixelfx'), { recursive: true });
writeFileSync(resolve('src/vfx/pixelfx/sheets.ts'), ts);
