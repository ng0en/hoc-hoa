// Phân tử mẫu, nhóm điểm và dao động chuẩn. Hàm thuần, kiểm thử bằng Node: tools/kiem-tra-3d.mjs
// Nhóm được dựng từ ma trận, cùng quy ước trục với tools/verify_group_theory.py.
// Dao động: trường lực đơn giản (kéo dãn liên kết + đổi góc), chỉ dùng để dựng DẠNG chuyển động; không dùng để lấy tần số.

/* ---------- Ma trận 3×3 ---------- */
export const nhan = (A, B) => A.map(r => B[0].map((_, j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const ap = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
export const vet = M => M[0][0] + M[1][1] + M[2][2];
const chuan = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tru = (a, b) => a.map((x, i) => x - b[i]);
const dinhThuc = M => cham(M[0], cheo(M[1], M[2]));
export const quay = (truc, th) => {
  const [x, y, z] = chuan(truc), c = Math.cos(th), s = Math.sin(th), C = 1 - c;
  return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]];
};
export const phanChieu = n => { const u = chuan(n); return [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) - 2 * u[i] * u[j])); };
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], AM = I3.map(r => r.map(x => -x || 0));
export const bang = (A, B, e = 1e-6) => A.every((r, i) => r.every((x, j) => Math.abs(x - B[i][j]) < e));

function sinhNhom(gs) {
  const G = [I3];
  for (let i = 0; i < G.length; i++) for (const g of gs) { const p = nhan(g, G[i]); if (!G.some(x => bang(x, p))) G.push(p); if (G.length > 200) throw new Error('nhóm quá lớn'); }
  return G;
}

/* ---------- Phân tích một phép ---------- */
const so = '₀₁₂₃₄₅₆₇₈₉', mu = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const duoi = n => [...String(n)].map(c => so[c]).join(''), tren = n => [...String(n)].map(c => mu[c]).join('');
const ucln = (a, b) => (b ? ucln(b, a % b) : a);
// → { loai: E|C|s|i|S, truc, goc (độ, 0–360 quanh trục đã định hướng), n, k }
export function phanTich(M) {
  const d = Math.round(dinhThuc(M)), R = d > 0 ? M : M.map(r => r.map(x => -x)); // R: phần quay thực (M = R hoặc −R)
  if (bang(R, I3)) return d > 0 ? { loai: 'E' } : { loai: 'i' };
  // trục: cột khác 0 lớn nhất của R + Rᵀ + (1 − vết)·I
  const t = vet(R), S = R.map((r, i) => r.map((x, j) => x + R[j][i] + (i === j ? 1 - t : 0)));
  let u = [0, 1, 2].map(j => S.map(r => r[j])).sort((a, b) => Math.hypot(...b) - Math.hypot(...a))[0]; u = chuan(u);
  const dau = [u[2], u[1], u[0]].find(x => Math.abs(x) > 1e-6); if (dau < 0) u = u.map(x => -x);
  const w = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]];
  let g = Math.atan2(cham(w, u) / 2, (t - 1) / 2) * 180 / Math.PI; g = Math.round((g + 360) % 360 * 1000) / 1000;
  if (d < 0) { g = (g + 180) % 360; } // −R(θ) = σ·C(θ + 180°)
  if (d < 0 && g < 1e-6) return { loai: 's', truc: u };
  let a = Math.round(g), n = 360; const c = ucln(a, 360); a /= c; n /= c;
  if (d > 0) return { loai: 'C', truc: u, goc: g, n, k: a };
  return { loai: 'S', truc: u, goc: g, n, k: a % 2 ? a : a + n };
}
const huong = u => { const a = u.map(Math.abs), m = a.filter(x => x > 1e-3).length; return m === 1 ? 'xyz'[a.indexOf(Math.max(...a))] : m === 2 ? 'cheo2' : 'cheo3'; };

/* ---------- Tên lớp, khớp nhãn cột trong character-tables.json ---------- */
function tenLop(nhom, p) {
  const { loai, truc: u, n } = p;
  if (loai === 'E' || loai === 'i') return loai;
  const h = huong(u), doc = h === 'z', goc60 = Math.round(Math.atan2(u[1], u[0]) * 180 / Math.PI / 30 + 12) % 2; // cho họ D₆h
  if (loai === 'S') return 'S' + n;
  if (loai === 'C') {
    if (n > 2 || nhom === 'Td') return 'C' + n;
    if (nhom === 'Oh') return h.length === 1 ? 'C2(=C4²)' : 'C2';
    if (nhom === 'D2h') return `C2(${h})`;
    if (doc) return 'C2';
    if (nhom === 'D4h') return h.length === 1 ? "C2'" : "C2''";
    if (nhom === 'D6h') return goc60 ? "C2''" : "C2'";
    return nhom === 'D2d' ? "C2'" : 'C2';
  }
  if (nhom === 'Cs') return 'σ';
  if (nhom === 'C∞v') return 'σv';
  if (nhom === 'Td') return 'σd';
  if (nhom === 'Oh') return h.length === 1 ? 'σh' : 'σd';
  if (nhom === 'C2v') return h === 'y' ? 'σv(xz)' : "σv'(yz)";
  if (nhom === 'D2h') return { z: 'σ(xy)', y: 'σ(xz)', x: 'σ(yz)' }[h];
  if (doc) return 'σh';
  if (nhom === 'D2d' || nhom === 'D3d') return 'σd';
  if (nhom === 'D4h' || nhom === 'C4v') return h.length === 1 ? 'σv' : 'σd';
  if (nhom === 'D6h' || nhom === 'C6v') return goc60 ? 'σd' : 'σv';
  return 'σv';
}
const dep = s => s.replace(/([CS])(\d+)/g, (_, a, b) => a + duoi(b)).replaceAll("''", '″').replaceAll("'", '′');

/* ---------- Dựng danh sách phép của một phân tử ---------- */
const THU = ['E', 'C', 'i', 'S', 's'];
export function dungNhom(pt) {
  const ops = sinhNhom(pt.sinh).map(M => { const p = phanTich(M); return { M, ...p, lop: tenLop(pt.nhom, p) }; });
  const lop = new Map();
  for (const o of ops) (lop.get(o.lop) || lop.set(o.lop, []).get(o.lop)).push(o);
  for (const [ten, ds] of lop) {
    const pt2 = []; // các yếu tố (trục, mặt) khác nhau trong lớp
    ds.sort((a, b) => (a.k || 0) - (b.k || 0));
    for (const o of ds) if (o.truc) { let j = pt2.findIndex(u => Math.abs(cham(u, o.truc)) > 1 - 1e-6); if (j < 0) j = pt2.push(o.truc) - 1; o.j = j; }
    ds.sort((a, b) => (a.j - b.j) || (a.k || 0) - (b.k || 0));
    for (const o of ds) {
      const goc = o.loai === 'S' || (o.loai === 'C' && o.n > 2) ? `${o.loai}${duoi(o.n)}${o.k > 1 ? tren(o.k) : ''}` : dep(ten);
      o.ten = goc + (pt2.length > 1 ? `(${o.j + 1})` : '');
      o.nhanLop = (ds.length > 1 ? ds.length : '') + dep(ten); o.cot = (ds.length > 1 ? ds.length : '') + ten;
    }
  }
  const lops = [...lop.values()].sort((a, b) => THU.indexOf(a[0].loai) - THU.indexOf(b[0].loai) || (b[0].n || 0) - (a[0].n || 0));
  return { ops, lops };
}
export const timPhep = (ops, M) => ops.find(o => bang(o.M, M, 1e-5));
// Hoán vị nguyên tử do M gây ra; null nếu M không phải phép đối xứng
export function hoanVi(pt, M) {
  const P = pt.nt.map(([k, r]) => { const v = ap(M, r); return pt.nt.findIndex(([k2, r2]) => k2 === k && Math.hypot(...tru(v, r2)) < 1e-2); });
  return P.includes(-1) ? null : P;
}

/* ---------- Dao động chuẩn ---------- */
const KL = { H: 1.008, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, P: 30.974, S: 32.06, Cl: 35.45, Co: 58.933, Br: 79.904, Pt: 195.08, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Ni: 58.693, As: 74.922, Sn: 118.71, I: 126.904, Xe: 131.293, Hg: 200.59, Cu: 63.546, Tc: 98, Os: 190.23, Ru: 101.07, M: 96, L: 40, 'CH₃': 15.035, 'H₂O': 18.015, 'NH₃': 17.031 };
function theNang(pt) {
  const r0 = pt.nt.map(a => a[1]), ke = r0.map(() => []), hs = [];
  const d = (r, i, j) => tru(r[j], r[i]);
  for (const [i, j, b = 1] of pt.lk) { ke[i].push(j); ke[j].push(i); const l0 = Math.hypot(...d(r0, i, j)), k = 5 * b; hs.push(['r', r => k * (Math.hypot(...d(r, i, j)) - l0) ** 2 / 2]); }
  const goc = (r, i, c, j) => Math.acos(Math.max(-1, Math.min(1, cham(chuan(d(r, c, i)), chuan(d(r, c, j))))));
  ke.forEach((K, c) => {
    for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) {
      const t0 = goc(r0, K[a], c, K[b]);
      const la = Math.hypot(...d(r0, c, K[a])), lb = Math.hypot(...d(r0, c, K[b])), tt = t0 > 3.1 ? 0.5 : 0.15; // tương tác kéo dãn–kéo dãn
      hs.push(['r', r => tt * (Math.hypot(...d(r, c, K[a])) - la) * (Math.hypot(...d(r, c, K[b])) - lb)]);
      if (t0 > 3.1) hs.push(['g', r => 0.5 * (1 + cham(chuan(d(r, c, K[a])), chuan(d(r, c, K[b]))))]);
      else hs.push(['g', r => 0.35 * (goc(r, K[a], c, K[b]) - t0) ** 2]);
    }
    if (K.length === 3) { const v = r => cham(cheo(chuan(d(r, c, K[0])), chuan(d(r, c, K[1]))), chuan(d(r, c, K[2]))); if (Math.abs(v(r0)) < 1e-6) hs.push(['g', r => 0.3 * v(r) ** 2]); }
  });
  for (const [i, j] of pt.lk) for (const a of ke[i]) for (const b of ke[j]) if (a !== j && b !== i && a !== b) {
    const v = r => cham(cheo(chuan(d(r, i, a)), chuan(d(r, i, j))), chuan(d(r, j, b)));
    if (Math.abs(v(r0)) < 1e-6) hs.push(['g', r => 0.15 * v(r) ** 2]); // xoắn quanh liên kết của phân tử phẳng
  }
  return hs;
}
function jacobi(A) {
  const n = A.length, a = A.map(r => [...r]), V = a.map((_, i) => a.map((_, j) => +(i === j)));
  for (let vong = 0; vong < 100; vong++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) off += a[i][j] ** 2;
    if (off < 1e-22) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-15) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.hypot(th, 1)), c = 1 / Math.hypot(t, 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
    }
  }
  return a.map((_, j) => ({ l: a[j][j], v: V.map(r => r[j]) })).sort((x, y) => x.l - y.l);
}
const tichV = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

// → [{ nhan, suy (số suy biến), ir, raman, kieu, dv: [vectơ dịch chuyển từng nguyên tử] × suy }]
export function daoDong(pt, bangDT) {
  const n = pt.nt.length, m = pt.nt.map(a => KL[a[0]]), hs = theNang(pt), x0 = pt.nt.flatMap(a => a[1]);
  const V = (x, loai) => { const r = pt.nt.map((_, i) => x.slice(3 * i, 3 * i + 3)); return hs.reduce((s, [k, f]) => s + (loai && k !== loai ? 0 : f(r)), 0); };
  const h = 1e-3, H = x0.map(() => []);
  const dich = (...c) => { const x = [...x0]; for (const [i, e] of c) x[i] += e; return V(x); };
  for (let i = 0; i < 3 * n; i++) for (let j = 0; j <= i; j++)
    H[i][j] = H[j][i] = (dich([i, h], [j, h]) - dich([i, h], [j, -h]) - dich([i, -h], [j, h]) + dich([i, -h], [j, -h])) / (4 * h * h) / Math.sqrt(m[i / 3 | 0] * m[j / 3 | 0]);
  const E = jacobi(H), khong = pt.thang ? 5 : 6;
  if (Math.abs(E[khong - 1].l) > 1e-3 * E.at(-1).l || E[khong].l < 1e-3 * E.at(-1).l) throw new Error(`${pt.id}: sai số bậc tự do dao động`);
  const { ops, lops } = dungNhom(pt);
  // R tác dụng lên vectơ chuyển vị (đã nhân căn khối lượng): xoay và chuyển sang nguyên tử ảnh
  const tac = (o, v) => { const P = hoanVi(pt, o.M), w = Array(3 * n); for (let i = 0; i < n; i++) { const u = ap(o.M, v.slice(3 * i, 3 * i + 3)); for (let k = 0; k < 3; k++) w[3 * P[i] + k] = u[k]; } return w; };
  const cum = []; for (const e of E.slice(khong)) { const c = cum.at(-1); c && Math.abs(c[0].l - e.l) < 1e-4 * e.l ? c.push(e) : cum.push([e]); }
  // chọn cơ sở đẹp trong không gian suy biến: chéo hoá tổng các phép đối hợp theo trục
  const doiHop = ops.filter(o => o.truc && (o.loai === 's' || (o.loai === 'C' && o.n === 2))).sort((a, b) => huong(a.truc).length - huong(b.truc).length);
  return cum.reverse().map(c => {
    let B = c.map(e => e.v);
    if (B.length > 1) {
      const A = B.map(a => B.map(b => doiHop.slice(0, 6).reduce((s, o, j) => s + (huong(o.truc).length === 1 ? 1 + 0.37 * j : 0.01) * tichV(a, tac(o, b)), 0)));
      for (let i = 0; i < A.length; i++) for (let j = 0; j < i; j++) A[i][j] = A[j][i] = (A[i][j] + A[j][i]) / 2;
      B = jacobi(A).map(e => B[0].map((_, k) => e.v.reduce((s, x, i) => s + x * B[i][k], 0)));
    }
    const chi = lops.map(L => B.reduce((s, b) => s + tichV(b, tac(L[0], b)), 0));
    let ir, raman, nh, h1 = '', h2 = '';
    if (pt.thang) {
      const tam = lops.findIndex(L => L[0].loai === 'i'), g = tam >= 0 && chi[tam] > 0; nh = (B.length === 2 ? 'Π' : 'Σ') + (tam < 0 ? '' : g ? 'g' : 'u') + (B.length === 2 ? '' : '⁺'); ir = !g; raman = g || tam < 0;
      h1 = g ? '' : B.length === 2 ? '(x, y)' : 'z'; h2 = raman ? (B.length === 2 ? '(xz, yz)' : 'x²+y², z²') : '';
    } else {
      const T = bangDT[pt.nhom], r = T.irreps.find(r => T.classes.every((c, i) => Math.abs(r.chars[i] - chi[lops.findIndex(L => L[0].cot === c)]) < 1e-3));
      if (!r) throw new Error(`${pt.id}: không gán được biểu diễn ${chi.map(x => x.toFixed(2))}`);
      nh = r.label; h1 = r.linear_rotation; h2 = r.quadratic; ir = /(^|[^R])[xyz]/.test(h1.replace(/R[xyz]/g, '')); raman = !!h2;
    }
    const dv = B.map(b => { const u = pt.nt.map((_, i) => [0, 1, 2].map(k => b[3 * i + k] / Math.sqrt(m[i]))), l = Math.max(...u.map(v => Math.hypot(...v))); return u.map(v => v.map(x => x / l)); });
    const x = dv[0].flat().map((d, i) => x0[i] + 0.01 * d), ti = V(x, 'r') / V(x);
    return { nhan: nh, suy: B.length, ir, raman, h1: h1.replace(/,?\s*\(?R[^)]*\)?/g, '').trim(), h2, kieu: ti > 0.6 ? 'kéo dãn liên kết' : ti < 0.4 ? 'biến dạng góc' : 'vừa kéo dãn vừa biến dạng góc', dv };
  });
}

// Bảng tính Γ₃N theo lớp: số nguyên tử không dời × đóng góp mỗi nguyên tử
export function gamma3N(pt, T) {
  const { lops } = dungNhom(pt);
  return T.classes.map(c => { const o = lops.find(L => L[0].cot === c)[0], P = hoanVi(pt, o.M), k = P.filter((p, i) => p === i).length, d = Math.round(vet(o.M)); return { cot: c, khongDoi: k, dongGop: d, chi: k * d }; });
}

// khoa: 'tuần' → ẩn nhãn dao động tới khi mở đáp án; an: 'tuần' → ẩn cả phân tử.
/* ---------- Thư viện phân tử (Å, hình học lí tưởng hoá để đúng đối xứng) ---------- */
const PI = Math.PI, Cz = n => quay([0, 0, 1], 2 * PI / n), C2x = quay([1, 0, 0], PI), sig = phanChieu;
const vong = (k, n, r, z = 0, t0 = 0) => Array.from({ length: n }, (_, i) => { const t = (t0 + 360 * i / n) * PI / 180; return [k, [r * Math.cos(t), r * Math.sin(t), z]]; });
const sao = n => Array.from({ length: n }, (_, i) => [0, i + 1]);
const s3 = Math.sqrt(3);
const den = (g, r) => [r * Math.sin(g * PI / 180), r * Math.cos(g * PI / 180)];
const S4z = nhan(sig([0, 0, 1]), Cz(4)), S6z = nhan(sig([0, 0, 1]), Cz(6));
const hh = den(52.25, 0.96), nf = den(66, 1.4);
const goc2 = (X, Y, g, r) => { const [a, b] = den(g, r); return [[X, [0, 0, .4]], [Y, [0, a, .4 - b]], [Y, [0, -a, .4 - b]]]; };
const dinhTD = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], canhTD = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const tuDien = (id, ten, X, Y, r) => ({ id, ten, nhom: 'Td', sinh: [quay([1, 1, 1], 2 * PI / 3), Cz(2), sig([1, -1, 0])], nt: [[X, [0, 0, 0]], ...dinhTD.map(v => [Y, v.map(x => x * r / s3)])], lk: sao(4) });
// ba phối tử 2,2′-bipyridine phẳng (không vẽ H) quanh trục C₃; toạ độ trong mặt phối tử: r hướng ra ngoài, b dọc cạnh N–N
const bpy3 = (id, ten, M) => {
  const v6 = [[1.5, 1.32]]; let a = Math.atan2(-0.58, 1.27);
  for (let k = 0; k < 5; k++) { const [x, y] = v6.at(-1); v6.push([x + 1.39 * Math.cos(a), y + 1.39 * Math.sin(a)]); a += PI / 3; }
  const nt = [[M, [0, 0, 0]]], lk = [];
  for (let i = 0; i < 3; i++) { const R = quay([0, 0, 1], 2 * PI * i / 3), o = nt.length;
    for (const d of [1, -1]) v6.forEach(([x, b], k) => nt.push([k ? 'C' : 'N', ap(R, [x, d * b * .578, d * b * .816])]));
    for (const q of [0, 6]) { lk.push([0, o + q]); for (let k = 0; k < 6; k++) lk.push([o + q + k, o + q + (k + 1) % 6]); } lk.push([o + 1, o + 7]); }
  return { id, ten, nhom: 'D3', chiPhep: true, sinh: [Cz(3), C2x], nt, lk };
};
const huong3 = (t0, d) => vong('', 3, Math.sqrt(2 / 3), d / s3, t0).map(a => a[1]); // ba đỉnh cùng một mặt tam giác của bát diện
const carbonyl = (id, ten, nhom, sinh, co, l, M = 'M') => { const u = (v, r) => chuan(v).map(x => x * r), c = co.length; return { id, ten, nhom, sinh, soCO: c, nt: [[M, [0, 0, 0]], ...co.map(v => ['C', u(v, 1.85)]), ...co.map(v => ['O', u(v, 3)]), ...l.map(v => ['L', u(v, 2.1)])], lk: [...co.flatMap((_, i) => [[0, 1 + i], [1 + i, 1 + c + i, 3]]), ...l.map((_, i) => [0, 1 + 2 * c + i])] }; };
export const PHANTU = [
  { id: 'h2o', ten: 'H₂O', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [['O', [0, 0, 0.2]], ['H', [0, hh[0], 0.2 - hh[1]]], ['H', [0, -hh[0], 0.2 - hh[1]]]], lk: sao(2) },
  { id: 'nh3', ten: 'NH₃', nhom: 'C3v', khoa: '1', nhin: [-.75, .25], sinh: [Cz(3), sig([0, 1, 0])], nt: [['N', [0, 0, 0.25]], ...vong('H', 3, 0.94, -0.13)], lk: sao(3) },
  { id: 'bf3', ten: 'BF₃', nhom: 'D3h', khoa: '1', nhin: [-.95, .25], sinh: [Cz(3), C2x, sig([0, 0, 1])], nt: [['B', [0, 0, 0]], ...vong('F', 3, 1.31)], lk: sao(3) },
  { id: 'ch4', ten: 'CH₄', nhom: 'Td', khoa: '1', sinh: [quay([1, 1, 1], 2 * PI / 3), Cz(2), sig([1, -1, 0])], nt: [['C', [0, 0, 0]], ...[[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => ['H', v.map(x => x * 0.63)])], lk: sao(4),
    thu: [{ ten: 'C₄', M: Cz(4), loi: 'Các H không trùng vị trí ban đầu: trục z không phải trục C₄.' }, { ten: 'σh', loai: 's', M: sig([0, 0, 1]), loi: 'Các H không trùng vị trí ban đầu: mặt xy không phải mặt gương của CH₄.' }] },
  { id: 'ptcl4', ten: '[PtCl₄]²⁻', nhom: 'D4h', khoa: '1', sinh: [Cz(4), C2x, AM], nt: [['Pt', [0, 0, 0]], ...vong('Cl', 4, 2.3)], lk: sao(4) },
  { id: 'pf5', ten: 'PF₅', nhom: 'D3h', sinh: [Cz(3), C2x, sig([0, 0, 1])], nt: [['P', [0, 0, 0]], ...vong('F', 3, 1.53), ['F', [0, 0, 1.58]], ['F', [0, 0, -1.58]]], lk: sao(5) },
  { id: 'sf6', ten: 'SF₆', nhom: 'Oh', khoa: '1', sinh: [Cz(4), quay([1, 1, 1], 2 * PI / 3), AM], nt: [['S', [0, 0, 0]], ...[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => ['F', v.map(x => x * 1.56)])], lk: sao(6) },
  { id: 'sf5cl', ten: 'SF₅Cl', nhom: 'C4v', sinh: [Cz(4), sig([0, 1, 0])], nt: [['S', [0, 0, 0]], ...vong('F', 4, 1.57), ['F', [0, 0, -1.57]], ['Cl', [0, 0, 2.05]]], lk: sao(6) },
  { id: 'co2', ten: 'CO₂', nhom: 'D∞h', thang: true, sinh: [Cz(4), C2x, AM], nt: [['C', [0, 0, 0]], ['O', [0, 0, 1.16]], ['O', [0, 0, -1.16]]], lk: [[0, 1, 2], [0, 2, 2]] },
  { id: 'cis-n2f2', ten: 'cis-N₂F₂', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [['N', [0, 0.61, 0.4]], ['N', [0, -0.61, 0.4]], ['F', [0, 0.61 + nf[1], 0.4 - nf[0]]], ['F', [0, -0.61 - nf[1], 0.4 - nf[0]]]], lk: [[0, 1, 2], [0, 2], [1, 3]] },
  { id: 'trans-n2f2', ten: 'trans-N₂F₂', nhom: 'C2h', sinh: [Cz(2), sig([0, 0, 1])], nt: [['N', [0.61, 0, 0]], ['N', [-0.61, 0, 0]], ['F', [0.61 + nf[1], nf[0], 0]], ['F', [-0.61 - nf[1], -nf[0], 0]]], lk: [[0, 1, 2], [0, 2], [1, 3]] },
  { id: 'cisplatin', ten: 'cis-[PtCl₂(NH₃)₂]', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [['Pt', [0, 0, 0]], ['Cl', [0, 1.63, 1.63]], ['Cl', [0, -1.63, 1.63]], ['NH₃', [0, 1.45, -1.45]], ['NH₃', [0, -1.45, -1.45]]], lk: sao(4) },
  { id: 'transplatin', ten: 'trans-[PtCl₂(NH₃)₂]', nhom: 'D2h', sinh: [Cz(2), C2x, AM], nt: [['Pt', [0, 0, 0]], ['Cl', [0, 0, 2.3]], ['Cl', [0, 0, -2.3]], ['NH₃', [0, 2.05, 0]], ['NH₃', [0, -2.05, 0]]], lk: sao(4) },
  { id: 'c2h4', ten: 'C₂H₄', nhom: 'D2h', sinh: [Cz(2), C2x, AM], nt: [['C', [0, 0, 0.67]], ['C', [0, 0, -0.67]], ...[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => ['H', [0, a * 0.93, b * 1.24]])], lk: [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]] },
  { id: 'co-en3', ten: '[Co(en)₃]³⁺', nhom: 'D3', chiPhep: true, ghiChu: 'Không vẽ các nguyên tử H.', sinh: [Cz(3), C2x],
    nt: [['Co', [0, 0, 0]], ...vong('N', 3, 1.6, 1.13, 30), ...vong('N', 3, 1.6, -1.13, -30), ...vong('C', 3, 2.66, 0.69, 6), ...vong('C', 3, 2.66, -0.69, -6)],
    lk: [...sao(6), ...[0, 1, 2].flatMap(i => [[1 + i, 7 + i], [4 + i, 10 + i], [7 + i, 10 + i]])] },
  { id: 'allene', ten: 'Allene, C₃H₄', nhom: 'D2d', chiPhep: true, sinh: [S4z, quay([1, 1, 0], PI)], nt: [['C', [0, 0, 0]], ['C', [0, 0, 1.31]], ['C', [0, 0, -1.31]], ['H', [0.93, 0, 1.87]], ['H', [-0.93, 0, 1.87]], ['H', [0, 0.93, -1.87]], ['H', [0, -0.93, -1.87]]], lk: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]],
    thu: [{ ten: 'C₄', M: Cz(4), loi: 'Mới quay 90°: bốn H rơi vào chỗ trống. Bấm tiếp σh để làm bước còn lại.' }, { ten: 'σh', loai: 's', M: sig([0, 0, 1]), loi: 'Mới soi gương: bốn H rơi vào chỗ trống. Bấm tiếp C₄ để làm bước còn lại.' }] },
  { id: 'ethane', ten: 'C₂H₆ so le', nhom: 'D3d', chiPhep: true, an: '1', sinh: [S6z, quay([0, 1, 0], PI)], nt: [['C', [0, 0, 0.77]], ['C', [0, 0, -0.77]], ...vong('H', 3, 1.02, 1.16), ...vong('H', 3, 1.02, -1.16, 60)], lk: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [1, 7]] },
  { id: 'benzene', ten: 'C₆H₆', nhom: 'D6h', chiPhep: true, sinh: [Cz(6), C2x, AM], nt: [...vong('C', 6, 1.39), ...vong('H', 6, 2.48)], lk: [...Array(6).keys()].flatMap(i => [[i, (i + 1) % 6], [i, i + 6]]) },
  { id: 'h2o2', ten: 'H₂O₂', nhom: 'C2', chiPhep: true, sinh: [Cz(2)], nt: [['O', [0.73, 0, 0]], ['O', [-0.73, 0, 0]], ['H', [0.9, 0.78, 0.52]], ['H', [-0.9, -0.78, 0.52]]], lk: [[0, 1], [0, 2], [1, 3]] },
  /* ---------- Phân tử thêm cho phần lí thuyết ---------- */
  { id: 'bf2cl', ten: 'BF₂Cl', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [['B', [0, 0, 0]], ['Cl', [0, 0, 1.75]], ['F', [0, 1.31 * s3 / 2, -0.655]], ['F', [0, -1.31 * s3 / 2, -0.655]]], lk: sao(3),
    thu: [{ ten: 'C₃', truc: [1, 0, 0], goc: 120, n: 3, M: quay([1, 0, 0], 2 * PI / 3), loi: 'Cl rơi vào chỗ của F: nhìn là biết đã bị xoay. Trục C₃ không còn.' }] },
  { id: 'hcl', ten: 'HCl', nhom: 'C∞v', thang: true, sinh: [Cz(4), sig([1, 0, 0])], nt: [['H', [0, 0, -0.9]], ['Cl', [0, 0, 0.37]]], lk: [[0, 1]] },
  { id: 'co', ten: 'CO', nhom: 'C∞v', thang: true, sinh: [Cz(4), sig([1, 0, 0])], nt: [['C', [0, 0, -0.56]], ['O', [0, 0, 0.56]]], lk: [[0, 1, 3]] },
  { id: 'hg2', ten: '[Hg₂]²⁺', nhom: 'D∞h', thang: true, sinh: [Cz(4), C2x, AM], nt: [['Hg', [0, 0, 1.25]], ['Hg', [0, 0, -1.25]]], lk: [[0, 1]] },
  { id: 'sncl2', ten: 'SnCl₂', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: goc2('Sn', 'Cl', 47.5, 2.35), lk: sao(2) },
  { id: 'h2s', ten: 'H₂S', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: goc2('S', 'H', 46, 1.34), lk: sao(2) },
  { id: 'socl2', nhin: [-1.05, -1.2], ten: 'SOCl₂', nhom: 'Cs', chiPhep: true, sinh: [sig([0, 1, 0])], nt: [['S', [0, 0, 0.35]], ['O', [1.3, 0, -0.2]], ['Cl', [-0.85, 1.6, -0.55]], ['Cl', [-0.85, -1.6, -0.55]]], lk: sao(3),
    thu: [{ ten: 'C₃', truc: [0, 0, 1], goc: 120, n: 3, M: Cz(3), loi: 'Cl và O đổi chỗ cho nhau: không phải trục C₃.' }] },
  { id: 'chfclbr', ten: 'CHFClBr', nhom: 'C1', chiPhep: true, sinh: [], nt: [['C', [0, 0, 0]], ['H', [0, 0, 1.08]], ['F', [1.27, 0, -0.45]], ['Cl', [-0.83, 1.44, -0.59]], ['Br', [-0.91, -1.58, -0.64]]], lk: sao(4),
    thu: [{ ten: 'σ', loai: 's', truc: [0, 1, 0], M: sig([0, 1, 0]), loi: 'Cl và Br rơi vào chỗ của nhau. Ảnh gương không trùng với phân tử: phân tử bất đối.' }] },
  { id: 'ch2cl2', ten: 'CH₂Cl₂', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [['C', [0, 0, 0]], ['Cl', [0, 1.45, 1.02]], ['Cl', [0, -1.45, 1.02]], ['H', [0.88, 0, -0.62]], ['H', [-0.88, 0, -0.62]]], lk: sao(4) },
  { id: 'chcl3', ten: 'CHCl₃', nhom: 'C3v', sinh: [Cz(3), sig([0, 1, 0])], nt: [['C', [0, 0, 0]], ['H', [0, 0, 1.08]], ...vong('Cl', 3, 1.66, -0.59)], lk: sao(4) },
  tuDien('ccl4', 'CCl₄', 'C', 'Cl', 1.77), tuDien('so4', '[SO₄]²⁻', 'S', 'O', 1.49), tuDien('mno4', '[MnO₄]⁻', 'Mn', 'O', 1.63), tuDien('cro4', '[CrO₄]²⁻', 'Cr', 'O', 1.65), tuDien('cocl4', '[CoCl₄]²⁻', 'Co', 'Cl', 2.27),
  { id: 'xef4', ten: 'XeF₄', nhom: 'D4h', sinh: [Cz(4), C2x, AM], nt: [['Xe', [0, 0, 0]], ...vong('F', 4, 1.95)], lk: sao(4) },
  { id: 'xeof4', ten: 'XeOF₄', nhom: 'C4v', sinh: [Cz(4), sig([0, 1, 0])], nt: [['Xe', [0, 0, 0]], ...vong('F', 4, 1.9, -0.05), ['O', [0, 0, 1.7]]], lk: sao(5) },
  { id: 'p4', ten: 'P₄', nhom: 'Td', sinh: [quay([1, 1, 1], 2 * PI / 3), Cz(2), sig([1, -1, 0])], nt: dinhTD.map(v => ['P', v.map(x => x * 0.78)]), lk: canhTD },
  { id: 'asp3', ten: 'AsP₃', nhom: 'C3v', sinh: [Cz(3), sig([0, 1, 0])], nt: [['As', [0, 0, 1.45]], ...vong('P', 3, 1.26, -0.45)], lk: canhTD },
  /* carbonyl: M là kim loại, L là phối tử khác coi như một quả cầu */
  carbonyl('co6', 'M(CO)₆', 'Oh', [Cz(4), quay([1, 1, 1], 2 * PI / 3), AM], [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], []),
  carbonyl('co5l', 'M(CO)₅L', 'C4v', [Cz(4), sig([0, 1, 0])], [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1]], [[0, 0, 1]]),
  carbonyl('trans-co4l2', 'trans-M(CO)₄L₂', 'D4h', [Cz(4), C2x, AM], [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], [[0, 0, 1], [0, 0, -1]]),
  carbonyl('cis-co4l2', 'cis-M(CO)₄L₂', 'C2v', [Cz(2), sig([0, 1, 0])], [[1, 0, 0], [-1, 0, 0], [0, 1, -1], [0, -1, -1]], [[0, 1, 1], [0, -1, 1]]),
  carbonyl('fac-co3l3', 'fac-M(CO)₃L₃', 'C3v', [Cz(3), sig([0, 1, 0])], huong3(0, 1), huong3(180, -1)),
  carbonyl('mer-co3l3', 'mer-M(CO)₃L₃', 'C2v', [Cz(2), sig([0, 1, 0])], [[0, 0, 1], [0, 1, 0], [0, -1, 0]], [[0, 0, -1], [1, 0, 0], [-1, 0, 0]]),
  carbonyl('cis-l2co2', 'cis-ML₂(CO)₂', 'C2v', [Cz(2), sig([0, 1, 0])], [[0, 1, 1], [0, -1, 1]], [[0, 1, -1], [0, -1, -1]]),
  carbonyl('trans-l2co2', 'trans-ML₂(CO)₂', 'D2h', [Cz(2), C2x, AM], [[0, 0, 1], [0, 0, -1]], [[0, 1, 0], [0, -1, 0]]),
  carbonyl('co4-td', 'Ni(CO)₄', 'Td', [quay([1, 1, 1], 2 * PI / 3), Cz(2), sig([1, -1, 0])], dinhTD, [], 'Ni'),
  carbonyl('co5-tbp', 'Fe(CO)₅', 'D3h', [Cz(3), C2x, sig([0, 0, 1])], [...vong('', 3, 1).map(a => a[1]), [0, 0, 1], [0, 0, -1]], [], 'Fe'),
  { id: 'fe2co9', ten: 'Fe₂(CO)₉', nhom: 'D3h', chiPhep: true, sinh: [Cz(3), C2x, sig([0, 0, 1])],
    nt: [['Fe', [0, 0, 1.26]], ['Fe', [0, 0, -1.26]], ...vong('C', 3, 1.55), ...vong('O', 3, 2.72), ...[1, -1].flatMap(d => [...vong('C', 3, 1.5, d * 2.3, 60), ...vong('O', 3, 2.42, d * 2.95, 60)])],
    lk: [[0, 1], ...[2, 3, 4].flatMap(i => [[0, i], [1, i], [i, i + 3, 2]]), ...[0, 1].flatMap(f => [0, 1, 2].flatMap(i => [[f, 8 + 6 * f + i], [8 + 6 * f + i, 11 + 6 * f + i, 3]]))] },
  /* anion tự do và phối trí: M là kim loại, coi M–O–X thẳng hàng để giữ đối xứng của riêng anion */
  { id: 'so4-1', ten: 'M–OSO₃', nhom: 'C3v', sinh: [Cz(3), sig([0, 1, 0])], nt: [['S', [0, 0, 0]], ['O', [0, 0, 1.5]], ...vong('O', 3, 1.4, -0.5), ['M', [0, 0, 3.4]]], lk: [...sao(4), [1, 5, .3]] },
  { id: 'so4-2', ten: 'M(O₂SO₂)', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [['S', [0, 0, 0]], ['O', [0, 1.18, 0.9]], ['O', [0, -1.18, 0.9]], ['O', [1.22, 0, -0.85]], ['O', [-1.22, 0, -0.85]], ['M', [0, 0, 2.5]]], lk: [...sao(4), [1, 5, .3], [2, 5, .3]] },
  { id: 'co3', ten: '[CO₃]²⁻', nhom: 'D3h', sinh: [Cz(3), C2x, sig([0, 0, 1])], nt: [['C', [0, 0, 0]], ...vong('O', 3, 1.29)], lk: sao(3) },
  { id: 'no3', ten: '[NO₃]⁻', nhom: 'D3h', sinh: [Cz(3), C2x, sig([0, 0, 1])], nt: [['N', [0, 0, 0]], ...vong('O', 3, 1.24)], lk: sao(3) },
  ...[['co3', 'C', 'CO'], ['no3', 'N', 'NO']].flatMap(([id, X, v]) => [
    { id: id + '-1', ten: `M–O${v}₂`.replace('OCO₂', 'OCO₂'), nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [[X, [0, 0, 0]], ['O', [0, 0, 1.3]], ['O', [0, 1.1, -0.64]], ['O', [0, -1.1, -0.64]], ['M', [0, 0, 3.2]]], lk: [...sao(3), [1, 4, .3]] },
    { id: id + '-2', ten: `M(O₂${X}O)`, nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [[X, [0, 0, 0]], ['O', [0, 1.1, 0.64]], ['O', [0, -1.1, 0.64]], ['O', [0, 0, -1.25]], ['M', [0, 0, 2.3]]], lk: [...sao(3), [1, 4, .3], [2, 4, .3]] }]),
  { id: 'no2-n', ten: 'Nitro, M–NO₂', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [['N', [0, 0, 0]], ['O', [0, 1.07, -0.6]], ['O', [0, -1.07, -0.6]], ['M', [0, 0, 1.95]]], lk: sao(3) },
  { id: 'no2-o', ten: 'Nitrito, M–ONO', nhom: 'Cs', chiPhep: true, sinh: [sig([1, 0, 0])], nt: [['N', [0, 0.75, -0.55]], ['O', [0, -0.45, -0.1]], ['O', [0, 1.65, 0.2]], ['M', [0, -0.9, 1.75]]], lk: [[0, 1], [0, 2, 2], [1, 3]] },
  /* phức bát diện: mỗi phối tử coi như một quả cầu */
  ...[['ti-h2o6', '[Ti(H₂O)₆]³⁺', 'Ti', 'H₂O'], ['v-h2o6', '[V(H₂O)₆]³⁺', 'V', 'H₂O'], ['cr-h2o6', '[Cr(H₂O)₆]³⁺', 'Cr', 'H₂O'], ['mn-h2o6', '[Mn(H₂O)₆]²⁺', 'Mn', 'H₂O'], ['co-h2o6', '[Co(H₂O)₆]²⁺', 'Co', 'H₂O'], ['ni-h2o6', '[Ni(H₂O)₆]²⁺', 'Ni', 'H₂O'], ['cu-h2o6', '[Cu(H₂O)₆]²⁺', 'Cu', 'H₂O'], ['oscl6', '[OsCl₆]²⁻', 'Os', 'Cl'], ['ni-nh36', '[Ni(NH₃)₆]²⁺', 'Ni', 'NH₃'], ['co-nh36', '[Co(NH₃)₆]³⁺', 'Co', 'NH₃'], ['ml6', 'ML₆ bát diện', 'M', 'L']].map(([id, ten, M, L]) =>
    ({ id, ten, nhom: 'Oh', sinh: [Cz(4), quay([1, 1, 1], 2 * PI / 3), AM], nt: [[M, [0, 0, 0]], ...[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => [L, v.map(x => x * 2.1)])], lk: sao(6) })),
  tuDien('tco4', '[TcO₄]⁻', 'Tc', 'O', 1.72),
  { id: 'h2co', ten: 'Formaldehyde, H₂CO', nhom: 'C2v', sinh: [Cz(2), sig([0, 1, 0])], nt: [['C', [0, 0, 0]], ['O', [0, 0, 1.21]], ['H', [0, 0.94, -0.59]], ['H', [0, -0.94, -0.59]]], lk: [[0, 1, 2], [0, 2], [0, 3]] },
  bpy3('fe-bpy3', '[Fe(bpy)₃]²⁺', 'Fe'), bpy3('ru-bpy3', '[Ru(bpy)₃]²⁺', 'Ru'),
  tuDien('ml4', 'ML₄ tứ diện', 'M', 'L', 2),
  { id: 'ni-en3', ten: '[Ni(en)₃]²⁺', nhom: 'D3', chiPhep: true, sinh: [Cz(3), C2x],
    nt: [['Ni', [0, 0, 0]], ...vong('N', 3, 1.7, 1.2, 30), ...vong('N', 3, 1.7, -1.2, -30), ...vong('C', 3, 2.76, 0.69, 6), ...vong('C', 3, 2.76, -0.69, -6)],
    lk: [...sao(6), ...[0, 1, 2].flatMap(i => [[1 + i, 7 + i], [4 + i, 10 + i], [7 + i, 10 + i]])] },
  { id: 'cr-ox3', ten: '[Cr(C₂O₄)₃]³⁻', nhom: 'D3', chiPhep: true, sinh: [Cz(3), C2x],
    nt: [['Cr', [0, 0, 0]], ...[['O', 1.386, 1.385], ['C', 2.28, .78], ['O', 2.9, 1.83]].flatMap(([k, r, b]) => [1, -1].flatMap(d => [0, 1, 2].map(i => [k, ap(quay([0, 0, 1], 2 * PI * i / 3), [r, d * b * .578, d * b * .816])])))],
    lk: [...sao(6), ...[0, 1, 2].flatMap(i => [[1 + i, 7 + i], [4 + i, 10 + i], [7 + i, 10 + i], [7 + i, 13 + i, 2], [10 + i, 16 + i, 2]])] },
  /* phân tử hữu cơ và phức chuyển điện tích của iod */
  { id: 'ch3no2', ten: 'Nitromethane, CH₃NO₂', nhom: 'Cs', chiPhep: true, sinh: [sig([1, 0, 0])], nt: [['N', [0, 0, 0]], ['O', [0, 1.07, 0.58]], ['O', [0, -1.07, 0.58]], ['C', [0, 0, -1.49]], ['H', [0, 1.02, -1.85]], ['H', [0.89, -0.51, -1.85]], ['H', [-0.89, -0.51, -1.85]]], lk: [[0, 1, 2], [0, 2], [0, 3], [3, 4], [3, 5], [3, 6]] },
  { id: 'hmb-i2', ten: 'I₂ và hexamethylbenzene', nhom: 'C6v', chiPhep: true, sinh: [Cz(6), sig([0, 1, 0])], nt: [...vong('C', 6, 1.4, -1.6), ...vong('CH₃', 6, 2.9, -1.6), ['I', [0, 0, 1.5]], ['I', [0, 0, 4.2]]], lk: [...[...Array(6).keys()].flatMap(i => [[i, (i + 1) % 6], [i, i + 6]]), [12, 13]] },
];
export const timPT = id => PHANTU.find(p => p.id === id);
