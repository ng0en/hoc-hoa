// Các phép tính của bài Clinker xi măng Portland (Vật liệu vô cơ, buổi 1). Không đụng tới trang web: kiểm thử chạy thẳng file này.
// Mọi hệ số lấy đúng như trong bài: mục 2.3 (pha lỏng), 3.1–3.3 (KH, LSF, n, p), 4.2–4.3 (Bogue), bảng mục 1.4 (nhiệt thuỷ hoá).
export const NHIET = { C3S: 120, C2S: 62, C3A: 207, C4AF: 100 }; // cal/g
export const P_NGUONG = 0.64;

// o: % khối lượng { C (CaO tổng), Ctd (CaO tự do), S, A, F, Sb (SO3), M, K, N }
export function heSo(o) {
  const { C, Ctd = 0, S, A, F, Sb = 0, M = 0, K = 0, N = 0 } = o;
  return {
    KH: (C - Ctd - (1.65 * A + 0.35 * F + 0.7 * Sb)) / (2.8 * S),
    LSF: (C - 0.7 * Sb) / (2.8 * S + 1.18 * A + 0.65 * F),
    n: S / (A + F), p: A / F,
    L1450: 3.0 * A + 2.25 * F + M + K + N,
  };
}
export function bogue(o) {
  const { C, Ctd = 0, S, A, F, Sb = 0 } = o, c = C - Ctd, p = A / F, thapA = p < P_NGUONG;
  const C3S = thapA ? 4.071 * c - 7.600 * S - 4.479 * A - 2.859 * F - 2.852 * Sb : 4.071 * c - 7.600 * S - 6.718 * A - 1.430 * F - 2.852 * Sb;
  const C2S = 2.867 * S - 0.7544 * C3S, C3A = thapA ? 0 : 2.650 * A - 1.692 * F, ferit = thapA ? 2.100 * A + 1.702 * F : 3.043 * F;
  // Với p < 0,64 lấy nhiệt thuỷ hoá của pha ferit bằng của C4AF, như bài tập 10.
  const nhiet = (C3S * NHIET.C3S + C2S * NHIET.C2S + C3A * NHIET.C3A + ferit * NHIET.C4AF) / 100;
  return { thapA, C3S, C2S, C3A, ferit, tong: C3S + C2S + C3A + ferit, nhiet };
}

// ---------- Giản đồ tam giác CaO–SiO2–Al2O3 (% khối lượng) ----------
const M = { C: 56.08, S: 60.08, A: 101.96 };
const phan = k => { const t = Object.entries(k).reduce((s, [x, n]) => s + n * M[x], 0); return Object.fromEntries(['C', 'S', 'A'].map(x => [x, (k[x] || 0) * M[x] / t * 100])); };
export const KHOANG = { C3S: phan({ C: 3, S: 1 }), C2S: phan({ C: 2, S: 1 }), C3A: phan({ C: 3, A: 1 }) };
export function chuan({ C, S, A }) { const t = C + S + A; return t > 0 ? { C: C / t * 100, S: S / t * 100, A: A / t * 100 } : null; }
// Quy tắc đòn bẩy trong tam giác C3S–C2S–C3A: giải C, S, A = tổ hợp của ba khoáng. Có số âm nghĩa là điểm nằm ngoài tam giác.
export function chiaPha(d) {
  const { C3S: a, C2S: b, C3A: c } = KHOANG;
  const z = d.A / c.A;                               // chỉ C3A có Al2O3
  const S1 = d.S, C1 = d.C - z * c.C;                // phần còn lại cho hai silicat
  const det = a.C * b.S - b.C * a.S, x = (C1 * b.S - b.C * S1) / det, y = (a.C * S1 - C1 * a.S) / det;
  return { C3S: x * 100, C2S: y * 100, C3A: z * 100, trong: x >= -1e-9 && y >= -1e-9 && z >= -1e-9 };
}

// ---------- Perovskite (buổi 11). Bán kính hiệu dụng Shannon (pm): A ở số phối trí 12, B ở số phối trí 6; cation hữu cơ theo Kieslich và cộng sự. [điện tích, bán kính] ----------
export const ION = {
  A: { 'Ca²⁺': [2, 134], 'Sr²⁺': [2, 144], 'Pb²⁺': [2, 149], 'Ba²⁺': [2, 161], 'La³⁺': [3, 136], 'K⁺': [1, 164], 'Cs⁺': [1, 188], 'CH₃NH₃⁺': [1, 217], 'CH(NH₂)₂⁺': [1, 253] },
  B: { 'Ti⁴⁺': [4, 60.5], 'Zr⁴⁺': [4, 72], 'Fe³⁺': [3, 64.5], 'Mg²⁺': [2, 72], 'Pb²⁺': [2, 119] },
  X: { 'O²⁻': [-2, 140], 'F⁻': [-1, 133], 'Cl⁻': [-1, 181], 'Br⁻': [-1, 196], 'I⁻': [-1, 220] },
};
export const dungNap = (a, b, x) => (a + x) / (Math.SQRT2 * (b + x));
export const heSoTau = (n, a, b, x) => a > b ? x / b - n * (n - (a / b) / Math.log(a / b)) : NaN;
export const kubelkaMunk = R => (1 - R) ** 2 / (2 * R);
export const nguocKM = F => 1 + F - Math.sqrt(F * F + 2 * F);
// Đường thẳng bình phương tối thiểu qua các điểm [x, y]; giao với đường nền y = nen
export function khopThang(ds, nen = 0) {
  const n = ds.length; if (n < 2) return null;
  const mx = ds.reduce((s, p) => s + p[0], 0) / n, my = ds.reduce((s, p) => s + p[1], 0) / n;
  const xx = ds.reduce((s, p) => s + (p[0] - mx) ** 2, 0), xy = ds.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0), yy = ds.reduce((s, p) => s + (p[1] - my) ** 2, 0);
  const m = xy / xx, c = my - m * mx; return { m, c, r2: yy ? xy * xy / (xx * yy) : 1, cat: (nen - c) / m };
}
// Mẫu mô phỏng: (F·hν)ⁿ = B(hν − Eg), chân bờ làm tròn. nen (eV) nâng cả đường Tauc lên B·nen, nên ngoại suy xuống trục hoành sẽ thấp hơn Eg đúng nen. Trả các điểm [hν, R].
export const MAU_TAUC = { P: { ten: 'Mẫu 1 (cam, trực tiếp)', n: 2, Eg: 2.34, B: 400, x: [2.1, 2.7] }, Q: { ten: 'Mẫu 2 (trắng, gián tiếp)', n: .5, Eg: 3.25, B: 5, x: [3, 3.8] }, S: { ten: 'Mẫu 3 (đen, trực tiếp)', n: 2, Eg: 1.6, B: 300, x: [1.4, 1.95] } };
export function phoMau({ n, Eg, B, x }, nen = 0, so = 61) {
  const w = .006; return Array.from({ length: so }, (_, i) => { const e = x[0] + (x[1] - x[0]) * i / (so - 1), u = w * Math.log(1 + Math.exp((e - Eg) / w)); return [e, nguocKM((B * (u + nen)) ** (1 / n) / e + 1e-4)]; });
}
