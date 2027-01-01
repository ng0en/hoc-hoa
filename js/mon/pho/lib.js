// Mấy hàm nhỏ mà trình xem 3D và hình vẽ của Phổ vô cơ cần.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// nᵢ = (1/h)·Σ g·χΓ·χᵢ — cùng thuật toán với hàm red() trong noi-dung/pho/tools/verify_group_theory.py
export function rutGon(bang, chi) {
  const kq = bang.irreps.map(ir => {
    const hang = bang.class_sizes.map((g, i) => ({ g, x: chi[i], xi: ir.chars[i], tich: g * chi[i] * ir.chars[i] }));
    const tong = hang.reduce((s, t) => s + t.tich, 0);
    return { nhan: ir.label, hang, tong, n: tong / bang.order, ham: ir.linear_rotation, bac2: ir.quadratic };
  });
  return { kq, hopLe: kq.every(k => Math.abs(k.n - Math.round(k.n)) < 1e-9 && k.n > -1e-9) };
}
const CD = '₀₁₂₃₄₅₆₇₈₉';
// "C2v" → "C₂v", "8C3" → "8C₃", "3C2(=C4²)" → "3C₂(=C₄²)"
export const kiHieu = s => s.replace(/([CSDTAB])(\d)/g, (_, a, b) => a + CD[b]).replaceAll("'", '′').replaceAll('′′', '″');
