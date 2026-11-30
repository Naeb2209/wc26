// Tách nền phẳng (trắng / vàng) của ảnh xem trước JPG -> PNG trong suốt.
// Chỉ xoá vùng nền NỐI VỚI MÉP ẢNH (flood fill), nên phần trắng bên trong hình được giữ.
// Viền: "color to alpha" theo màu nền cho các điểm sát vùng nền, để không bị quầng sáng.
//   node scripts/cutout-bg.mjs <in.jpg> <out.png> [tol=38]   (chạy từ thư mục dự án, cần sharp)
// Sau đó in ra bbox các mảng hình lớn để cắt từng icon.
import { createRequire } from "node:module";
const sharp = createRequire(process.cwd() + "/package.json")("sharp");

const [inp, outp, tolArg] = process.argv.slice(2);
const TOL = Number(tolArg || 38);
const { data, info } = await sharp(inp).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;

// Màu nền = trung vị các điểm ở 4 mép.
const edge = [];
for (let x = 0; x < W; x += 3) edge.push(0 * W + x, (H - 1) * W + x);
for (let y = 0; y < H; y += 3) edge.push(y * W, y * W + W - 1);
const med = (k) => edge.map((p) => data[p * 3 + k]).sort((a, b) => a - b)[edge.length >> 1];
const bg = [med(0), med(1), med(2)];
const dist = (p) => Math.max(Math.abs(data[p * 3] - bg[0]), Math.abs(data[p * 3 + 1] - bg[1]), Math.abs(data[p * 3 + 2] - bg[2]));

// Flood fill từ mép.
const isBg = new Uint8Array(N);
const stack = [];
for (const p of edge) if (dist(p) <= TOL && !isBg[p]) { isBg[p] = 1; stack.push(p); }
for (let x = 0; x < W; x++) for (const p of [x, (H - 1) * W + x]) if (dist(p) <= TOL && !isBg[p]) { isBg[p] = 1; stack.push(p); }
for (let y = 0; y < H; y++) for (const p of [y * W, y * W + W - 1]) if (dist(p) <= TOL && !isBg[p]) { isBg[p] = 1; stack.push(p); }
while (stack.length) {
  const p = stack.pop(), x = p % W, y = (p / W) | 0;
  for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
    if (q >= 0 && !isBg[q] && dist(q) <= TOL) { isBg[q] = 1; stack.push(q); }
  }
}

// Vành 3px quanh vùng nền: tách màu nền ra khỏi điểm ảnh (color-to-alpha).
const ring = new Uint8Array(N);
for (let p = 0; p < N; p++) {
  if (isBg[p]) continue;
  const x = p % W, y = (p / W) | 0;
  outer: for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    const xx = x + dx, yy = y + dy;
    if (xx >= 0 && yy >= 0 && xx < W && yy < H && isBg[yy * W + xx]) { ring[p] = 1; break outer; }
  }
}
const out = Buffer.alloc(N * 4);
for (let p = 0; p < N; p++) {
  let r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2], a = 255;
  if (isBg[p]) a = 0;
  else if (ring[p]) {
    // alpha tối thiểu để c = a*fg + (1-a)*bg với fg trong [0,255]
    let al = 0;
    for (const [c, k] of [[r, bg[0]], [g, bg[1]], [b, bg[2]]]) {
      const v = c > k ? (c - k) / (255 - k || 1) : (k - c) / (k || 1);
      al = Math.max(al, v);
    }
    al = Math.min(1, al * 1.15);
    if (al < 0.04) a = 0;
    else {
      a = Math.round(al * 255);
      r = Math.round(Math.min(255, Math.max(0, (r - (1 - al) * bg[0]) / al)));
      g = Math.round(Math.min(255, Math.max(0, (g - (1 - al) * bg[1]) / al)));
      b = Math.round(Math.min(255, Math.max(0, (b - (1 - al) * bg[2]) / al)));
    }
  }
  out[p * 4] = r; out[p * 4 + 1] = g; out[p * 4 + 2] = b; out[p * 4 + 3] = a;
}
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toFile(outp);

// Các mảng hình (component) lớn để biết chỗ cắt icon.
const lab = new Int32Array(N).fill(-1);
const comps = [];
for (let p = 0; p < N; p++) {
  if (isBg[p] || lab[p] >= 0) continue;
  let x0 = W, y0 = H, x1 = 0, y1 = 0, n = 0;
  const st = [p]; lab[p] = comps.length;
  while (st.length) {
    const q = st.pop(), x = q % W, y = (q / W) | 0; n++;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const r of [x > 0 ? q - 1 : -1, x < W - 1 ? q + 1 : -1, y > 0 ? q - W : -1, y < H - 1 ? q + W : -1])
      if (r >= 0 && !isBg[r] && lab[r] < 0) { lab[r] = comps.length; st.push(r); }
  }
  comps.push({ x0, y0, x1, y1, n });
}
console.log(`bg=${bg} size=${W}x${H}`);
for (const c of comps.filter((c) => c.n > N * 0.004).sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0))
  console.log(`  comp x${c.x0}-${c.x1} y${c.y0}-${c.y1} (${c.x1 - c.x0}x${c.y1 - c.y0}) px=${c.n}`);
