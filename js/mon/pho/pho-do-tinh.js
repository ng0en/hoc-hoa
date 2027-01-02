// Phần tính của trình xem phổ (không đụng tới trang web, kiểm thử được bằng node).
const K = 0.695035; // k/hc, cm⁻¹/K
// Vạch quay – dao động của H³⁵Cl, nhánh R và P; cường độ theo độ đông mức J ở nhiệt độ T
export function vachHCl(T) {
  const v0 = 2885.9775, Be = 10.59342, a = 0.30718, B0 = Be - a / 2, B1 = Be - 3 * a / 2, ra = [];
  const dan = J => Math.exp(-B0 * J * (J + 1) / (K * T));
  for (let J = 0; J <= 16; J++) {
    ra.push({ v: v0 + (B1 + B0) * (J + 1) + (B1 - B0) * (J + 1) ** 2, i: (J + 1) * dan(J), nhan: `R(${J})` });
    if (J > 0) ra.push({ v: v0 - (B1 + B0) * J + (B1 - B0) * J * J, i: J * dan(J), nhan: `P(${J})` });
  }
  const m = Math.max(...ra.map(x => x.i)); return ra.map(x => ({ ...x, i: x.i / m })).filter(x => x.i > .004);
}
// Tỉ số phản Stokes : Stokes = ((ν₀ + ν) : (ν₀ − ν))⁴ · e^(−hcν/kT)
export const tiSoPhanStokes = (v, v0, T) => ((v0 + v) / (v0 - v)) ** 4 * Math.exp(-v / (K * T));

export function cacVan(bo, pho, T) {
  if (bo.tinh === 'hcl') return vachHCl(T);
  const v = pho.van.map(([v, i, nhan, rong]) => ({ v, i, nhan, rong }));
  return bo.tinh === 'phanStokes' ? [...v, ...v.map(x => ({ ...x, v: -x.v, i: x.i * tiSoPhanStokes(x.v, bo.laser, T), nhan: x.nhan + ' (phản Stokes)' }))] : v;
}
// Hàm phổ tại số sóng x. heSo: nhân bề rộng riêng của từng vân theo thanh trượt (rong : rong mặc định)
export function hamPho(bo, van, rong) {
  const k = rong / bo.rong, ds = van.map(a => ({ ...a, s: (a.rong ? a.rong * k : rong) / 2.354820045 }));
  if (bo.loai === 'bo') return x => { let y = 0; for (const a of ds) y += a.i / (1 + Math.exp(-(x - a.v) / (rong / 4))); return y; };
  return x => { let y = 0; for (const a of ds) { const d = (x - a.v) / a.s; if (d * d < 60) y += a.i * Math.exp(-d * d / 2); } return y; };
}
