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
