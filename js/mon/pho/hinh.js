// Hình vẽ tĩnh trong bài đọc, chèn bằng [[hinh: tên | chú thích]].
const CAM = '#c2410c', XANH = '#0d7a99', XAM = '#66777e', DEN = '#1f3038';
const svg = (w, h, t, s) => `<svg viewBox="0 0 ${w} ${h}" style="margin:auto;max-width:${w}px;min-width:${Math.min(w, 560)}px" role="img" aria-label="${t}" font-family="system-ui, sans-serif" font-size="15" fill="${DEN}">${s}</svg>`;
const chu = (x, y, t, k = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${k}>${t}</text>`;
const doan = (a, b, c, d, m, k = '') => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${m}" ${k}/>`;
const mui = (x1, y1, x2, y2, m, w = 2.5, k = '') => { const g = Math.atan2(y2 - y1, x2 - x1), f = (d, a) => `${(x2 - d * Math.cos(g + a)).toFixed(1)},${(y2 - d * Math.sin(g + a)).toFixed(1)}`; return doan(x1, y1, (x2 - 6 * Math.cos(g)).toFixed(1), (y2 - 6 * Math.sin(g)).toFixed(1), m, `stroke-width="${w}" ${k}`) + `<polygon points="${x2},${y2} ${f(10, .45)} ${f(10, -.45)}" fill="${m}"/>`; };

// Hai gương hợp góc θ: P → P′ (gương 1) → P″ (gương 2), góc giữa P và P″ là 2θ
function haiGuong() {
  const O = [230, 170], R = 130, th = 40, p = g => [O[0] + R * Math.cos(g * Math.PI / 180), O[1] - R * Math.sin(g * Math.PI / 180)], q = (g, r) => [O[0] + r * Math.cos(g * Math.PI / 180), O[1] - r * Math.sin(g * Math.PI / 180)];
  const g0 = -18, g1 = -g0, g2 = 2 * th - g1, cham = (g, t, m) => { const [x, y] = p(g), [a, b] = q(g, R + 20); return `<circle cx="${x}" cy="${y}" r="7" fill="${m}"/>` + chu(a, b + 5, t); };
  const cung = (a, b, r, m) => { const [x, y] = q(a, r), [u, v] = q(b, r); return `<path d="M${x} ${y} A${r} ${r} 0 0 0 ${u} ${v}" fill="none" stroke="${m}" stroke-width="2"/>`; };
  const guong = (g, t) => { const [x, y] = q(g, 185), [a, b] = q(g + 180, 60), [c, d] = q(g, 205); return doan(a, b, x, y, XANH, 'stroke-width="3"') + chu(c, d + 5, t, `fill="${XANH}"`); };
  const tia = g => { const [x, y] = p(g); return doan(O[0], O[1], x, y, XAM, 'stroke-dasharray="4 4"'); };
  const [tx, ty] = q(th / 2 + 8, 62), [ux, uy] = q(48, 104);
  return svg(460, 250, 'Hai mặt gương hợp góc θ cho phép quay 2θ', guong(0, 'σ') + guong(th, 'σ′') + tia(g0) + tia(g1) + tia(g2) + cung(0, th, 42, XANH) + chu(tx, ty + 4, 'θ', `fill="${XANH}"`) + cung(g0, g2, 84, CAM) + chu(ux, uy, '2θ', `fill="${CAM}" font-weight="600"`) + cham(g0, 'P', DEN) + cham(g1, 'P′', XAM) + cham(g2, 'P″', CAM) + `<circle cx="${O[0]}" cy="${O[1]}" r="4" fill="${DEN}"/>` + chu(O[0] - 14, O[1] + 24, 'ℓ'));
}

// Ba vectơ x, y, z trên một nguyên tử đứng yên trước và sau phép
function dongGop() {
  const e = { x: [-38, 16], y: [30, 22], z: [0, -50] }; // hướng vẽ của ba trục
  const o = (i, ten, m, ket) => {
    const X = 95 + i * 180, Y = 105; let s = chu(X, 24, ten, 'font-weight="600"');
    'xyz'.split('').forEach((k, j) => { const v = m[j].reduce((a, c, n) => { const u = e['xyz'[n]]; return [a[0] + c * u[0], a[1] + c * u[1]]; }, [0, 0]); s += doan(X, Y, X + e[k][0], Y + e[k][1], XAM, 'stroke-width="2" stroke-dasharray="3 3"') + mui(X, Y, X + v[0], Y + v[1], CAM) + chu(X + v[0] * 1.3, Y + v[1] * 1.3 + 5, k + '′', `font-size="13" fill="${CAM}"`); });
    return s + `<circle cx="${X}" cy="${Y}" r="7" fill="${DEN}"/>` + ket.map((t, j) => chu(X, 190 + j * 21, t, j ? 'font-weight="600"' : 'font-size="14"')).join('');
  };
  const c = -.5, s = Math.sqrt(3) / 2;
  return svg(730, 225, 'Đóng góp của một nguyên tử đứng yên', o(0, 'C₂ quanh z', [[-1, 0, 0], [0, -1, 0], [0, 0, 1]], ['(−1) + (−1) + 1', 'đóng góp −1']) + o(1, 'σ(xz)', [[1, 0, 0], [0, -1, 0], [0, 0, 1]], ['1 + (−1) + 1', 'đóng góp 1']) + o(2, 'i', [[-1, 0, 0], [0, -1, 0], [0, 0, -1]], ['(−1) + (−1) + (−1)', 'đóng góp −3']) + o(3, 'C₃ quanh z', [[c, s, 0], [-s, c, 0], [0, 0, 1]], ['(−1/2) + (−1/2) + 1', 'đóng góp 0']));
}

// Ma trận khối chéo
function khoi() {
  const o = 38, bang = (X, tren, m, k, ghi) => { let s = chu(X + 1.5 * o, 22, tren, 'font-weight="600"'); m.forEach((r, i) => r.forEach((v, j) => { const c = k(i, j); s += `<rect x="${X + j * o}" y="${36 + i * o}" width="${o}" height="${o}" fill="${c || '#f7f9fa'}" stroke="#cfd8dc"/>` + chu(X + (j + .5) * o, 36 + (i + .5) * o + 5, v, `font-size="13" ${c ? '' : `fill="${XAM}"`}`); })); return s + ghi.map((t, i) => chu(X + 1.5 * o, 176 + i * 20, t, 'font-size="13"')).join(''); };
  return svg(620, 205, 'Ma trận chéo và ma trận có khối 2 × 2', bang(90, 'C₂ của H₂O', [['−1', 0, 0], [0, '−1', 0], [0, 0, 1]], (i, j) => i === j ? '#cfe6ee' : '', ['ba khối 1 × 1:', 'x, y, z tách rời']) + bang(400, 'C₃ của NH₃', [['−1/2', '−√3/2', 0], ['√3/2', '−1/2', 0], [0, 0, 1]], (i, j) => i < 2 && j < 2 ? '#fbdcc9' : i === j ? '#cfe6ee' : '', ['khối 2 × 2 cho (x, y),', 'khối 1 × 1 cho z']));
}

// Sơ đồ xác định nhóm điểm
function soDo() {
  const hoi = (x, y, w, t) => `<rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="44" rx="8" fill="#e8f2f5" stroke="${XANH}"/>` + chu(x, y + 5, t, 'font-size="14"');
  const ket = (x, y, t, w = 64) => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="16" fill="#fbdcc9" stroke="${CAM}"/>` + chu(x, y + 5, t, 'font-size="14" font-weight="600"');
  const n = (a, b, c, d, t, dx = 0, dy = -6) => mui(a, b, c, d, XAM, 1.6) + (t ? chu((a + c) / 2 + dx, (b + d) / 2 + dy, t, `font-size="13" fill="${XAM}"`) : '');
  return svg(760, 560, 'Sơ đồ xác định nhóm điểm',
    hoi(300, 34, 200, 'Phân tử thẳng?') + n(400, 34, 480, 34, 'có') + hoi(545, 34, 120, 'Có i?') + n(605, 26, 672, 22, 'có') + ket(706, 20, 'D∞h') + n(605, 44, 672, 54, 'không', 0, 18) + ket(706, 60, 'C∞v')
    + n(300, 56, 300, 100, 'không', 26, 5) + hoi(300, 124, 280, 'Tứ diện, bát diện, khối 20 mặt đều?') + n(440, 124, 560, 124, 'có') + ket(640, 124, 'Td, Oh, Ih', 150)
    + n(300, 146, 300, 190, 'không', 26, 5) + hoi(300, 214, 220, 'Có trục Cₙ (n ≥ 2)?') + n(410, 214, 470, 214, 'không') + ket(615, 214, 'σ → Cs;  i → Ci;  không có gì → C₁', 280)
    + n(300, 236, 300, 280, 'có', 16, 5) + hoi(300, 304, 260, 'Chỉ có S₂ₙ, không còn phép nào khác?') + n(430, 304, 560, 304, 'đúng') + ket(604, 304, 'S₂ₙ')
    + n(300, 326, 300, 370, 'sai', 18, 5) + hoi(300, 394, 260, 'Có n trục C₂ ⊥ trục chính?')
    + n(230, 416, 175, 456, 'không', -28, 0) + n(370, 416, 540, 456, 'có', 6, -8) + hoi(175, 480, 180, 'Nhánh C: gương?') + hoi(560, 480, 180, 'Nhánh D: gương?')
    + [[60, 'Cₙh', 'σh'], [175, 'Cₙv', 'n σv'], [290, 'Cₙ', 'không']].map(([x, t, g]) => n(175 + (x - 175) * .5, 502, x, 528, '') + ket(x, 544, t) + chu(x + (x > 175 ? 12 : x < 175 ? -12 : 26), 521, g, `font-size="13" fill="${XAM}"`)).join('')
    + [[445, 'Dₙh', 'σh'], [560, 'Dₙd', 'n σd'], [675, 'Dₙ', 'không']].map(([x, t, g]) => n(560 + (x - 560) * .5, 502, x, 528, '') + ket(x, 544, t) + chu(x + (x > 560 ? 12 : x < 560 ? -12 : 26), 521, g, `font-size="13" fill="${XAM}"`)).join(''));
}
export const HINH = { 'hai-guong': haiGuong, 'dong-gop': dongGop, 'khoi': khoi, 'so-do-nhom-diem': soDo };
