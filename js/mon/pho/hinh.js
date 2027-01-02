// Hình vẽ tĩnh trong bài đọc, chèn bằng [[hinh: tên | chú thích]].
const CAM = '#c2410c', XANH = '#0d7a99', XAM = '#66777e', DEN = '#1f3038';
const svg = (w, h, t, s) => `<svg viewBox="0 0 ${w} ${h}" style="margin:auto;max-width:${w}px;min-width:${Math.min(w, 560)}px" role="img" aria-label="${t}" font-family="'Ki hieu', system-ui, sans-serif" font-size="15" fill="${DEN}">${s}</svg>`;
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

/* ---------- Tuần 2: đại cương quang phổ ---------- */
const o = (x, y, w, h, nen, vien, k = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${nen}" stroke="${vien}" ${k}/>`;

// Cuvet trong phép đo độ hấp thụ: I₀ vào, I ra, bề dày l
function beerLambert() {
  return svg(560, 200, 'Chùm sáng cường độ I₀ đi qua cuvet bề dày l, ra khỏi cuvet còn cường độ I',
    o(220, 40, 120, 100, '#cfe6ee', XANH, 'stroke-width="2"') + chu(280, 28, 'dung dịch, nồng độ c', 'font-size="14"')
    + mui(50, 90, 214, 90, CAM, 7) + chu(120, 72, 'I₀', `font-weight="600" fill="${CAM}"`) + chu(120, 118, 'ánh sáng tới', `font-size="13" fill="${XAM}"`)
    + mui(346, 90, 510, 90, CAM, 2.5) + chu(440, 72, 'I', `font-weight="600" fill="${CAM}"`) + chu(440, 118, 'ánh sáng truyền qua', `font-size="13" fill="${XAM}"`)
    + doan(220, 150, 220, 172, XAM) + doan(340, 150, 340, 172, XAM) + mui(280, 164, 222, 164, XAM, 1.4) + mui(280, 164, 338, 164, XAM, 1.4) + chu(280, 190, 'bề dày l', 'font-size="14"'));
}

// Bản đồ phổ điện từ. Ranh giới vùng theo Hollas, Modern Spectroscopy 4e, Hình 3.1; các ô vẽ không theo tỉ lệ.
function phoDienTu() {
  const vung = [['Vô tuyến', 92], ['Vi sóng', 84], ['Hồng ngoại xa', 100], ['Hồng ngoại giữa', 110], ['Hồng ngoại gần', 106], ['Khả kiến', 70], ['Tử ngoại gần', 90], ['Tử ngoại xa', 84], ['Tia X', 56]];
  const moc = [['0,033', '300 mm'], ['10', '1 mm'], ['400', '25 µm'], ['4000', '2,5 µm'], ['13 000', '770 nm'], ['26 000', '390 nm'], ['50 000', '200 nm'], ['10⁶', '10 nm']];
  const X = [14]; vung.forEach(([, w]) => X.push(X.at(-1) + w));
  const thanh = (t, a, b, y, m, nen) => o(X[a] + 3, y, X[b + 1] - X[a] - 6, 26, nen, m, 'rx="6"') + chu((X[a] + X[b + 1]) / 2, y + 18, t, 'font-size="12.5"');
  const ngoac = (t, a, b) => { const x1 = X[a] + 6, x2 = X[b + 1] - 6; return `<path d="M${x1} 236 v8 H${x2} v-8" fill="none" stroke="${XAM}"/>` + chu((x1 + x2) / 2, 262, t, 'font-size="13" font-weight="600"'); };
  return svg(820, 300, 'Các vùng của phổ điện từ và loại chuyển mức ứng với mỗi vùng',
    chu(60, 26, 'Loại chuyển mức', `font-size="13" fill="${XAM}"`)
    + thanh('Spin electron', 1, 1, 42, XAM, '#f7f9fa') + thanh('Dao động', 2, 4, 42, XANH, '#e8f2f5') + thanh('Electron lõi, ion hoá', 7, 8, 42, XAM, '#f7f9fa')
    + thanh('Spin hạt nhân', 0, 0, 76, XAM, '#f7f9fa') + thanh('Quay', 1, 2, 76, XANH, '#e8f2f5') + thanh('Electron hoá trị', 4, 7, 76, CAM, '#fbdcc9')
    + vung.map(([t, w], i) => o(X[i], 116, w, 40, i === 5 ? '#fbdcc9' : i % 2 ? '#f7f9fa' : '#e8f2f5', '#cfd8dc') + chu(X[i] + w / 2, 141, t, 'font-size="12.5" font-weight="600"')).join('')
    + moc.map(([s, l], i) => doan(X[i + 1], 156, X[i + 1], 166, DEN) + chu(X[i + 1], 182, s, 'font-size="12.5"') + chu(X[i + 1], 202, l, `font-size="12.5" fill="${XAM}"`)).join('')
    + chu(X[0] + 30, 182, 'ν̃ / cm⁻¹', 'font-size="12.5"') + chu(X[0] + 30, 202, 'λ', `font-size="12.5" fill="${XAM}"`)
    + ngoac('NMR', 0, 0) + ngoac('IR (tuần 3)', 2, 4) + ngoac('UV-Vis (tuần 5, 6)', 5, 6)
    + mui(250, 286, 570, 286, XAM, 1.6) + chu(410, 280, 'năng lượng photon tăng', `font-size="13" fill="${XAM}"`));
}

// Ba tầng mức năng lượng: electron > dao động > quay
function mucNangLuong() {
  const muc = (y0, ten) => [0, 1, 2, 3].map(v => doan(120, y0 - v * 34, 360, y0 - v * 34, DEN, `stroke-width="${v ? 1.5 : 3}"`) + chu(96, y0 - v * 34 + 5, 'v = ' + v, 'font-size="13"')).join('') + chu(240, y0 + 26, ten, 'font-size="14" font-weight="600"');
  const J = [0, 1, 2, 3, 4].map(j => { const y = 338 - j * (j + 1) * 8; return doan(470, y, 590, y, XAM, 'stroke-width="1.5"') + chu(612, y + 5, 'J = ' + j, 'font-size="12.5"'); }).join('');
  return svg(680, 410, 'Mỗi trạng thái electron chứa nhiều mức dao động, mỗi mức dao động chứa nhiều mức quay',
    muc(350, 'Trạng thái electron cơ bản') + muc(150, 'Trạng thái electron kích thích')
    + mui(170, 348, 170, 152, CAM, 3) + chu(250, 218, 'chuyển mức electron', `font-size="13" fill="${CAM}"`)
    + mui(300, 348, 300, 318, XANH, 3) + chu(300, 306, 'dao động', `font-size="13" fill="${XANH}"`)
    + `<path d="M360 350 L462 348 M360 350 L462 166" fill="none" stroke="#cfd8dc" stroke-dasharray="4 4"/>` + o(462, 166, 186, 182, 'none', '#cfd8dc', 'stroke-dasharray="4 4" rx="6"')
    + J + mui(500, 338, 500, 323, XAM, 2) + chu(555, 372, 'các mức quay trong v = 0', 'font-size="13"') + chu(555, 390, '(phóng to; mũi tên: chuyển mức quay)', `font-size="12.5" fill="${XAM}"`));
}

// Hấp thụ hồng ngoại so với tán xạ Rayleigh, Raman Stokes và Raman phản Stokes
function raman() {
  const y0 = 265, y1 = 220, a = 75, b = a - (y0 - y1);
  const ao = (x, y) => doan(x - 42, y, x + 42, y, XAM, 'stroke-dasharray="5 4"');
  const cot = (x, ten, ct, s) => s + chu(x, 296, ten, 'font-size="13.5" font-weight="600"') + chu(x, 316, ct, 'font-size="13"');
  return svg(740, 330, 'So sánh hấp thụ hồng ngoại với tán xạ Rayleigh và tán xạ Raman',
    doan(70, y0, 720, y0, DEN, 'stroke-width="2.5"') + doan(70, y1, 720, y1, DEN, 'stroke-width="1.5"') + chu(40, y0 + 5, 'v = 0', 'font-size="13"') + chu(40, y1 + 5, 'v = 1', 'font-size="13"') + chu(40, a + 5, 'mức ảo', `font-size="13" fill="${XAM}"`)
    + cot(140, 'Hấp thụ hồng ngoại', 'photon ν̃ bị hấp thụ', mui(140, y0, 140, y1 + 2, XANH, 3))
    + cot(310, 'Rayleigh', 'ν̃₀ → ν̃₀', ao(310, a) + mui(296, y0, 296, a + 2, XAM, 2) + mui(324, a, 324, y0 - 2, XAM, 2))
    + cot(470, 'Raman Stokes', 'ν̃₀ → ν̃₀ − ν̃', ao(470, a) + mui(456, y0, 456, a + 2, XAM, 2) + mui(484, a, 484, y1 - 2, CAM, 3))
    + cot(630, 'Raman phản Stokes', 'ν̃₀ → ν̃₀ + ν̃', ao(630, b) + mui(616, y1, 616, b + 2, XAM, 2) + mui(644, b, 644, y0 - 2, CAM, 3)));
}

// Tích phân của hàm lẻ triệt tiêu, của hàm chẵn thì không
function chanLe() {
  const ve = (X, f, ten, ket) => {
    const Y = 120, p = []; for (let x = -3; x <= 3.001; x += .1) p.push([X + x * 44, Y - f(x) * 70]);
    const nua = (ds, m) => `<path d="M${ds[0][0].toFixed(1)} ${Y} ${ds.map(q => 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ')} L${ds.at(-1)[0].toFixed(1)} ${Y} Z" fill="${m}"/>`;
    const trai = p.slice(0, 31), phai = p.slice(30), am = f(-1) < 0;
    return chu(X, 24, ten, 'font-weight="600"') + nua(trai, am ? '#fbdcc9' : '#cfe6ee') + nua(phai, '#cfe6ee')
      + doan(X - 140, Y, X + 140, Y, XAM) + doan(X, 40, X, 190, XAM, 'stroke-dasharray="4 4"')
      + `<path d="M${p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L')}" fill="none" stroke="${DEN}" stroke-width="2"/>`
      + chu(X - 46, am ? Y + 28 : Y - 14, am ? '−' : '+', `font-size="20" fill="${am ? CAM : XANH}"`) + chu(X + 46, Y - 14, '+', `font-size="20" fill="${XANH}"`)
      + chu(X, 214, ket, 'font-size="14"');
  };
  return svg(680, 230, 'Hàm đổi dấu qua một phép đối xứng có tích phân bằng 0',
    ve(170, x => 1.5 * x * Math.exp(-x * x / 2), 'Hàm đổi dấu khi phản chiếu', 'hai nửa triệt tiêu: tích phân = 0')
    + ve(510, x => Math.exp(-x * x / 2), 'Hàm giữ nguyên khi phản chiếu', 'hai nửa cộng lại: tích phân ≠ 0'));
}
export const HINH = { 'hai-guong': haiGuong, 'dong-gop': dongGop, 'khoi': khoi, 'so-do-nhom-diem': soDo,
  'beer-lambert': beerLambert, 'pho-dien-tu': phoDienTu, 'muc-nang-luong': mucNangLuong, 'raman': raman, 'chan-le': chanLe };

/* ---------- Tuần 3: phổ hồng ngoại ---------- */
const t3Elip = (x, y, rx, ry, nen, vien, k = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${nen}" stroke="${vien}" ${k}/>`;
const t3Hop = (x, y, w, h, t, nen = '#e8f2f5', vien = XANH) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6" fill="${nen}" stroke="${vien}"/>` + chu(x, y + 5, t, 'font-size="13.5"');

// Giếng thế điều hoà (nét đứt) và giếng thế Morse (nét liền) với các mức dao động. Đơn vị vẽ: điểm ảnh, không theo số liệu của chất nào.
function t3GiengThe() {
  const re = 1.3, a = 1.5, De = 220, we = 44, wx = 2.2, X = r => 70 + (r - .5) * 150, Y = V => 300 - V;
  const morse = r => De * (1 - Math.exp(-a * (r - re))) ** 2, dh = r => De * a * a * (r - re) ** 2;
  const duong = (f, r1, r2) => { const p = []; for (let r = r1; r <= r2 + 1e-9; r += .02) p.push(`${X(r).toFixed(1)} ${Y(f(r)).toFixed(1)}`); return 'M' + p.join(' L'); };
  const E = v => we * (v + .5) - wx * (v + .5) ** 2, bien = e => { const s = Math.sqrt(e / De); return [re - Math.log(1 + s) / a, re - Math.log(1 - s) / a]; };
  const muc = [0, 1, 2, 3, 4, 5, 6].map(v => { const [r1, r2] = bien(E(v)); return doan(X(r1).toFixed(1), Y(E(v)).toFixed(1), X(Math.min(r2, 3.9)).toFixed(1), Y(E(v)).toFixed(1), v < 3 ? DEN : XAM, `stroke-width="${v < 3 ? 1.8 : 1.2}"`) + (v < 4 ? chu(X(Math.min(r2, 3.9)) + 30, Y(E(v)) + 5, 'v = ' + v, 'font-size="13"') : ''); }).join('');
  return svg(660, 350, 'Giếng thế điều hoà và giếng thế Morse với các mức năng lượng dao động',
    doan(70, 300, 640, 300, XAM) + doan(70, 300, 70, 30, XAM) + chu(40, 44, 'V', 'font-style="italic"') + chu(620, 322, 'r', 'font-style="italic"')
    + doan(X(re), 300, X(re), 306, DEN) + chu(X(re), 324, 'rₑ', 'font-size="13.5"')
    + doan(70, Y(De), 640, Y(De), XAM, 'stroke-dasharray="3 4"') + chu(585, Y(De) - 8, 'phân li', `font-size="13" fill="${XAM}"`)
    + `<path d="${duong(dh, re - .68, re + .68)}" fill="none" stroke="${XANH}" stroke-width="1.8" stroke-dasharray="6 5"/>` + `<path d="${duong(morse, .72, 3.9)}" fill="none" stroke="${DEN}" stroke-width="2.4"/>`
    + muc + mui(X(1.22), Y(E(0)), X(1.22), Y(E(1)) + 1, XANH, 2.5) + mui(X(1.42), Y(E(0)), X(1.42), Y(E(2)) + 1, CAM, 2.5)
    + mui(600, 300, 600, Y(De) + 2, XAM, 1.4) + chu(618, 200, 'Dₑ', `font-size="13.5" fill="${XAM}"`)
    + chu(330, 52, 'điều hoà: các mức cách đều, không có phân li', `font-size="13" fill="${XANH}"`) + doan(196, 48, 172, 48, XANH, 'stroke-width="1.8" stroke-dasharray="6 5"')
    + chu(470, 150, 'Morse: các mức sít dần', 'font-size="13"') + chu(470, 168, 'khi v tăng', 'font-size="13"')
    + chu(150, 338, 'vân cơ bản 0 → 1', `font-size="13" fill="${XANH}"`) + chu(310, 338, 'vân bội 0 → 2', `font-size="13" fill="${CAM}"`));
}

// Hai thành phần của liên kết M–CO: cho σ (CO → M) và cho ngược π (M → CO)
function t3ChoNhan() {
  const khung = (X, ten, than, ghi) => chu(X + 165, 26, ten, 'font-weight="600"') + doan(X + 82, 120, X + 178, 120, DEN, 'stroke-width="2"')
    + [-5, 0, 5].map(d => doan(X + 202, 120 + d, X + 248, 120 + d, DEN, 'stroke-width="1.6"')).join('') + than
    + chu(X + 70, 126, 'M', 'font-size="18" font-weight="600"') + chu(X + 190, 126, 'C', 'font-size="18" font-weight="600"') + chu(X + 260, 126, 'O', 'font-size="18" font-weight="600"')
    + ghi.map((t, i) => chu(X + 165, 214 + i * 19, t, 'font-size="13.5"')).join('');
  const sigma = t3Elip(112, 120, 26, 15, '#fff', XAM, 'stroke-dasharray="4 3"') + t3Elip(158, 120, 22, 13, '#cfe6ee', XANH) + mui(166, 92, 112, 92, XANH, 2.5) + chu(138, 82, '2 e', `font-size="13" fill="${XANH}"`);
  const X = 360, la = (x, y, g, nen) => `<ellipse cx="${x}" cy="${y}" rx="21" ry="11" transform="rotate(${g} ${x} ${y})" fill="${nen}" stroke="${CAM}"/>`;
  const pi = la(X + 88, 98, -50, '#fbdcc9') + la(X + 88, 142, 50, '#fff') + la(X + 52, 98, 50, '#fff') + la(X + 52, 142, -50, '#fbdcc9')
    + t3Elip(X + 190, 90, 12, 21, '#fbdcc9', XAM) + t3Elip(X + 190, 150, 12, 21, '#fff', XAM) + t3Elip(X + 260, 94, 10, 16, '#fff', XAM) + t3Elip(X + 260, 146, 10, 16, '#fbdcc9', XAM)
    + mui(X + 112, 70, X + 172, 70, CAM, 2.5) + mui(X + 112, 172, X + 172, 172, CAM, 2.5);
  return svg(720, 260, 'Liên kết M–CO: CO cho cặp electron σ vào orbital trống của kim loại, kim loại cho ngược electron d vào orbital π* của CO',
    khung(0, 'a) Cho σ: CO → M', sigma, ['cặp electron trên C vào orbital trống của M', 'làm tăng mật độ electron trên M'])
    + khung(X, 'b) Cho ngược π: M → CO', pi, ['electron d của M vào π* của CO:', 'M–C bền lên, C–O yếu đi, ν(CO) giảm']));
}

// Sáu phối tử quanh M: bốn kiểu sắp xếp CO và L, kèm số vân ν(CO) hoạt động IR
function t3DongPhanCO() {
  const vt = { tren: [0, -56], duoi: [0, 56], trai: [-60, 10], phai: [60, -10], truoc: [-30, 36], sau: [30, -36] };
  const ve = (cx, L, ten, nhom, soVan) => {
    const cy = 112; let s = '';
    for (const [k, [dx, dy]] of Object.entries(vt)) { const la = L.includes(k); s += doan(cx, cy, cx + dx * .78, cy + dy * .78, XAM, 'stroke-width="1.6"') + chu(cx + dx, cy + dy + 5, la ? 'L' : 'CO', la ? `font-weight="700" fill="${CAM}"` : 'font-size="14"'); }
    return s + `<circle cx="${cx}" cy="${cy}" r="13" fill="#e8f2f5" stroke="${XANH}"/>` + chu(cx, cy + 5, 'M', 'font-size="13" font-weight="600"')
      + chu(cx, 216, ten, 'font-weight="600" font-size="14"') + chu(cx, 237, nhom, `font-size="13.5" fill="${XAM}"`) + chu(cx, 260, soVan, `font-size="14" fill="${XANH}" font-weight="600"`);
  };
  return svg(780, 275, 'Các đồng phân cis, trans của M(CO)₄L₂ và fac, mer của M(CO)₃L₃ với số vân ν(CO) trong phổ IR',
    ve(100, ['tren', 'phai'], 'cis-M(CO)₄L₂', 'C₂v', '4 vân IR') + ve(293, ['tren', 'duoi'], 'trans-M(CO)₄L₂', 'D₄h', '1 vân IR')
    + ve(486, ['tren', 'phai', 'truoc'], 'fac-M(CO)₃L₃', 'C₃v', '2 vân IR') + ve(680, ['tren', 'duoi', 'phai'], 'mer-M(CO)₃L₃', 'C₂v', '3 vân IR'));
}

// Thang số sóng ν(CO). Khoảng: Miessler 5e, Bảng 13.2; dãy M(CO)₆ đẳng electron: Housecroft 5e, Bảng 24.1; CO tự do 2143 cm⁻¹.
function t3ThangCO() {
  const x = v => 50 + (2300 - v) * .85, dai = (a, b, y, nen, vien, t) => `<rect x="${x(a)}" y="${y}" width="${x(b) - x(a)}" height="26" rx="5" fill="${nen}" stroke="${vien}"/>` + chu((x(a) + x(b)) / 2, y + 18, t, 'font-size="13"');
  const diem = (v, t, y, dx = 0) => doan(x(v), y + 8, x(v), 196, CAM, 'stroke-width="1.4"') + `<circle cx="${x(v)}" cy="196" r="4" fill="${CAM}"/>` + chu(x(v) + dx, y, t, 'font-size="13"');
  let truc = doan(x(2300), 196, x(1500), 196, DEN, 'stroke-width="1.5"');
  for (let v = 2300; v >= 1500; v -= 100) truc += doan(x(v), 196, x(v), 204, DEN) + chu(x(v), 222, v, 'font-size="12.5"');
  return svg(780, 262, 'Thang số sóng của dao động hoá trị C–O: CO tự do, CO đầu mạch, CO cầu nối hai và ba kim loại',
    dai(2120, 1850, 128, '#e8f2f5', XANH, 'CO đầu mạch, M–CO') + dai(1860, 1700, 158, '#fbdcc9', CAM, 'cầu nối µ₂') + dai(1700, 1600, 128, '#f7f9fa', XAM, 'cầu nối µ₃')
    + doan(x(2143), 20, x(2143), 196, DEN, 'stroke-dasharray="5 4"') + chu(x(2143) - 4, 14, 'CO tự do 2143', 'font-size="13" font-weight="600"')
    + diem(2204, '[Fe(CO)₆]²⁺ 2204', 44) + diem(2101, '[Mn(CO)₆]⁺ 2101', 68, 34) + diem(1981, 'Cr(CO)₆ 1981', 92) + diem(1859, '[V(CO)₆]⁻ 1859', 116)
    + truc + chu(x(1900), 250, 'ν̃(CO) / cm⁻¹ (giảm dần về bên phải)', `font-size="13" fill="${XAM}"`));
}

// Ion sulfate tự do và ba kiểu phối trí; phổ vạch chỉ là sơ đồ số vân ν(S–O), không theo tỉ lệ số sóng
function t3Sulfate() {
  const ve = (cx, kl, ten, nhom, vach) => {
    const cy = 82, O = [[-34, -30], [34, -30], [-34, 30], [34, 30]]; let s = '';
    for (const [dx, dy] of O) s += doan(cx, cy, cx + dx * .72, cy + dy * .72, XAM, 'stroke-width="1.6"') + chu(cx + dx, cy + dy + 5, 'O', 'font-size="14"');
    for (const [dx, dy, i, j] of kl) { s += chu(cx + dx, cy + dy + 5, 'M', `font-weight="700" fill="${CAM}"`); for (const o of [i, j]) if (o != null) s += doan(cx + O[o][0] + (dx - O[o][0]) * .3, cy + O[o][1] + (dy - O[o][1]) * .3, cx + O[o][0] + (dx - O[o][0]) * .72, cy + O[o][1] + (dy - O[o][1]) * .72, CAM, 'stroke-width="1.6"'); }
    s += `<circle cx="${cx}" cy="${cy}" r="12" fill="#e8f2f5" stroke="${XANH}"/>` + chu(cx, cy + 5, 'S', 'font-size="13" font-weight="600"');
    s += chu(cx, 182, ten, 'font-weight="600" font-size="14"') + chu(cx, 202, nhom, `font-size="13.5" fill="${XAM}"`) + doan(cx - 62, 270, cx + 62, 270, DEN);
    vach.forEach(([dx, h, moi]) => { s += doan(cx + dx, 270, cx + dx, 270 - h, moi ? CAM : XANH, 'stroke-width="4"'); });
    return s + chu(cx, 292, vach.length + ' vân ν(S–O)', `font-size="13.5" fill="${XANH}" font-weight="600"`);
  };
  return svg(780, 300, 'Ion sulfate tự do (Td), phối trí một càng (C₃v), hai càng vòng càng và cầu nối (C₂v), kèm sơ đồ số vân hoá trị S–O trong phổ IR',
    ve(98, [], 'Ion tự do', 'Td', [[-10, 44]]) + ve(292, [[-76, 60, 2]], 'Một càng', 'C₃v', [[-24, 44], [4, 44], [40, 16, 1]])
    + ve(486, [[0, 72, 2, 3]], 'Hai càng (vòng càng)', 'C₂v', [[-36, 44], [-10, 44], [14, 44], [44, 16, 1]]) + ve(682, [[-76, 60, 2], [76, 60, 3]], 'Hai càng (cầu nối)', 'C₂v', [[-36, 44], [-10, 44], [14, 44], [44, 16, 1]]));
}

// Giao thoa kế Michelson trong máy FT-IR
function t3Michelson() {
  return svg(660, 380, 'Sơ đồ giao thoa kế Michelson: nguồn, bộ chia chùm, gương cố định, gương di động, mẫu và detector',
    t3Hop(70, 170, 100, 40, 'Nguồn IR') + mui(122, 170, 296, 170, CAM, 2.5)
    + doan(262, 208, 338, 132, XANH, 'stroke-width="5"') + chu(232, 226, 'bộ chia chùm', `font-size="13" fill="${XANH}"`)
    + doan(240, 40, 360, 40, DEN, 'stroke-width="6"') + chu(300, 26, 'gương cố định', 'font-size="13.5"') + mui(296, 164, 296, 48, CAM, 1.8) + mui(306, 46, 306, 162, CAM, 1.8)
    + doan(540, 110, 540, 230, DEN, 'stroke-width="6"') + chu(560, 96, 'gương di động', 'font-size="13.5"') + mui(306, 166, 532, 166, CAM, 1.8) + mui(534, 176, 308, 176, CAM, 1.8)
    + mui(556, 250, 600, 250, XAM, 1.6) + mui(556, 250, 512, 250, XAM, 1.6) + chu(556, 272, 'dịch chuyển x', `font-size="13" fill="${XAM}"`) + chu(556, 290, 'hiệu quang lộ δ = 2x', `font-size="13" fill="${XAM}"`)
    + mui(300, 180, 300, 246, CAM, 2.5) + t3Hop(300, 266, 90, 36, 'Mẫu', '#fbdcc9', CAM) + mui(300, 286, 300, 318, CAM, 2) + t3Hop(300, 340, 110, 36, 'Detector')
    + mui(360, 340, 440, 340, XAM, 1.6) + chu(530, 336, 'giao thoa đồ I(δ)', 'font-size="13.5"') + chu(530, 356, '→ biến đổi Fourier → phổ', `font-size="13" fill="${XAM}"`));
}
Object.assign(HINH, { 'gieng-the': t3GiengThe, 'cho-nhan-pi': t3ChoNhan, 'dong-phan-co': t3DongPhanCO, 'thang-co': t3ThangCO, 'phoi-tri-so4': t3Sulfate, 'michelson': t3Michelson });

/* ---------- Tuần 5: phổ hấp thụ electron I ---------- */
const t5Hop = (x, y, w, h, t, nen = '#e8f2f5', vien = XANH, k = 'font-size="13.5"') => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6" fill="${nen}" stroke="${vien}"/>` + chu(x, y + 5, t, k);
const t5Muc = (x, y, w, m = DEN, k = 'stroke-width="2.5"') => doan(x - w / 2, y, x + w / 2, y, m, k);

// Bánh xe màu bổ sung. Khoảng bước sóng: Miessler 5e, Bảng 11.1
function t5BanhXeMau() {
  const cx = 250, cy = 190, R = 130, mau = [['Đỏ', '650–700', '#d7263d', '#fff'], ['Cam', '580–650', '#f08a24', DEN], ['Vàng', '550–580', '#f4d03f', DEN], ['Lục', '490–550', '#2e9e5b', '#fff'], ['Lam', '450–490', '#2a6fdb', '#fff'], ['Tím', '400–450', '#7d3fbf', '#fff']];
  const p = (g, r) => [cx + r * Math.cos(g * Math.PI / 180), cy + r * Math.sin(g * Math.PI / 180)];
  let s = '';
  mau.forEach(([ten, kh, nen, chuMau], i) => {
    const a = -120 + i * 60, [x1, y1] = p(a, R), [x2, y2] = p(a + 60, R), [tx, ty] = p(a + 30, R * .62), [nx, ny] = p(a + 30, R + 34);
    s += `<path d="M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${nen}" stroke="#fff" stroke-width="2"/>`
      + chu(tx, ty + 5, ten, `font-weight="600" fill="${chuMau}"`) + chu(nx, ny + 5, kh + ' nm', 'font-size="13"');
  });
  const [ax, ay] = p(-90, R * .3), [bx, by] = p(90, R * .3);
  return svg(500, 405, 'Bánh xe màu: hai màu bổ sung cho nhau nằm ở hai ô đối diện',
    s + mui(ax, ay, bx, by, '#fff', 2.5) + mui(bx, by, ax, ay, '#fff', 2.5) + `<circle cx="${cx}" cy="${cy}" r="5" fill="#fff"/>`
    + chu(cx, 396, 'hấp thụ màu ở một ô → thấy màu ở ô đối diện', `font-size="13.5" fill="${XAM}"`));
}

// Sơ đồ mức năng lượng định tính: chuyển điện tích phối tử → kim loại (LMCT) và kim loại → phối tử (MLCT)
function t5ChuyenDienTich() {
  const e = (x, y) => `<circle cx="${x}" cy="${y - 7}" r="4" fill="${DEN}"/>`;
  const khung = (X, ten, than, ghi) => chu(X + 170, 24, ten, 'font-weight="600"') + chu(X + 80, 50, 'orbital chủ yếu', `font-size="12.5" fill="${XAM}"`) + chu(X + 80, 66, 'của kim loại', `font-size="12.5" fill="${XAM}"`)
    + chu(X + 260, 50, 'orbital chủ yếu', `font-size="12.5" fill="${XAM}"`) + chu(X + 260, 66, 'của phối tử', `font-size="12.5" fill="${XAM}"`) + than + ghi.map((t, i) => chu(X + 170, 300 + i * 19, t, 'font-size="13.5"')).join('');
  const lmct = t5Muc(80, 110, 80) + chu(22, 115, 'd', 'font-size="13"') + t5Muc(80, 150, 80) + e(66, 150) + chu(22, 155, 'd', 'font-size="13"')
    + t5Muc(260, 230, 80) + e(246, 230) + e(274, 230) + t5Muc(260, 260, 80) + e(246, 260) + e(274, 260) + chu(326, 250, 'σ, π', 'font-size="13"') + chu(326, 267, '(đầy)', `font-size="12.5" fill="${XAM}"`)
    + mui(232, 226, 112, 156, CAM, 3) + chu(196, 178, 'LMCT', `font-weight="600" fill="${CAM}"`) + mui(52, 148, 52, 114, XANH, 2) + chu(34, 136, 'd–d', `font-size="12.5" fill="${XANH}"`);
  const X = 380, mlct = t5Muc(X + 260, 100, 80) + t5Muc(X + 260, 124, 80) + chu(X + 326, 110, 'π*', 'font-size="13"') + chu(X + 326, 127, '(trống)', `font-size="12.5" fill="${XAM}"`)
    + t5Muc(X + 80, 150, 80) + chu(X + 22, 155, 'd', 'font-size="13"') + t5Muc(X + 80, 210, 80) + e(X + 58, 210) + e(X + 80, 210) + e(X + 102, 210) + chu(X + 22, 215, 'd', 'font-size="13"') + chu(X + 80, 232, '(có electron)', `font-size="12.5" fill="${XAM}"`)
    + mui(X + 112, 202, X + 228, 130, CAM, 3) + chu(X + 150, 152, 'MLCT', `font-weight="600" fill="${CAM}"`) + mui(X + 52, 206, X + 52, 154, XANH, 2) + chu(X + 34, 184, 'd–d', `font-size="12.5" fill="${XANH}"`);
  return svg(760, 345, 'Sơ đồ mức năng lượng của chuyển điện tích từ phối tử sang kim loại và từ kim loại sang phối tử',
    khung(0, 'a) LMCT: phối tử → kim loại', lmct, ['kim loại số oxi hoá cao, dễ bị khử;', 'phối tử dễ bị oxi hoá (O²⁻, Cl⁻, Br⁻, I⁻)'])
    + khung(X, 'b) MLCT: kim loại → phối tử', mlct, ['kim loại số oxi hoá thấp, dễ bị oxi hoá;', 'phối tử có π* trống thấp (bpy, phen, CO, CN⁻)'])
    + doan(370, 40, 370, 330, '#cfd8dc', 'stroke-dasharray="4 4"'));
}

// Máy quang phổ UV-Vis hai chùm tia (sơ đồ khối)
function t5MayHaiChum() {
  return svg(780, 270, 'Sơ đồ khối máy quang phổ tử ngoại – khả kiến hai chùm tia',
    t5Hop(70, 130, 110, 56, '') + chu(70, 124, 'Nguồn sáng', 'font-size="13.5"') + chu(70, 142, 'đèn D₂ + đèn W', `font-size="12.5" fill="${XAM}"`)
    + mui(126, 130, 172, 130, CAM, 3) + t5Hop(230, 130, 110, 56, '') + chu(230, 124, 'Bộ đơn sắc', 'font-size="13.5"') + chu(230, 142, 'chọn bước sóng λ', `font-size="12.5" fill="${XAM}"`)
    + mui(286, 130, 336, 130, CAM, 2.5) + doan(330, 150, 362, 110, XANH, 'stroke-width="5"') + chu(346, 176, 'chia chùm', `font-size="12.5" fill="${XANH}"`)
    + mui(350, 122, 448, 72, CAM, 2) + mui(350, 134, 448, 188, CAM, 2)
    + o(450, 40, 56, 64, '#fbdcc9', CAM, 'stroke-width="1.5"') + chu(478, 30, 'cuvet mẫu', 'font-size="13.5"') + chu(478, 77, 'I', `font-weight="600" fill="${CAM}"`)
    + o(450, 158, 56, 64, '#f7f9fa', XAM, 'stroke-width="1.5"') + chu(478, 242, 'cuvet so sánh (dung môi)', 'font-size="13.5"') + chu(478, 195, 'I₀', `font-weight="600" fill="${XAM}"`)
    + mui(508, 72, 598, 118, CAM, 1.6) + mui(508, 188, 598, 142, CAM, 2)
    + t5Hop(650, 130, 100, 56, 'Detector') + chu(650, 186, 'A = log(I₀/I)', 'font-size="13.5" font-weight="600"') + chu(650, 206, 'tại từng bước sóng', `font-size="12.5" fill="${XAM}"`));
}

// Vùng hoá trị, vùng dẫn, vùng cấm Eg và bờ hấp thụ của chất bán dẫn (sơ đồ định tính)
function t5VungCam() {
  const bo = []; for (let x = 0; x <= 240; x += 4) bo.push(`${(440 + x).toFixed(0)} ${(236 - 150 / (1 + Math.exp((x - 110) / 9))).toFixed(1)}`);
  return svg(760, 300, 'Vùng hoá trị, vùng dẫn và bờ hấp thụ của chất bán dẫn',
    chu(170, 22, 'a) Sơ đồ vùng năng lượng', 'font-weight="600"')
    + o(70, 44, 200, 56, '#f7f9fa', XAM) + chu(170, 77, 'vùng dẫn (trống)', 'font-size="13.5"')
    + o(70, 190, 200, 56, '#cfe6ee', XANH) + chu(170, 223, 'vùng hoá trị (đầy)', 'font-size="13.5"')
    + mui(290, 190, 290, 102, XAM, 1.4) + mui(290, 100, 290, 188, XAM, 1.4) + chu(316, 150, 'Eg', 'font-weight="600"')
    + mui(150, 190, 150, 102, CAM, 3) + chu(104, 140, 'hν ≥ Eg', `font-size="13" fill="${CAM}"`) + chu(104, 158, 'bị hấp thụ', `font-size="13" fill="${CAM}"`)
    + mui(210, 190, 210, 150, XAM, 2, 'stroke-dasharray="5 4"') + chu(226, 128, 'hν < Eg:', `font-size="13" fill="${XAM}"`) + chu(226, 144, 'đi qua', `font-size="13" fill="${XAM}"`)
    + chu(170, 276, 'năng lượng tăng từ dưới lên', `font-size="12.5" fill="${XAM}"`)
    + chu(570, 22, 'b) Phổ hấp thụ (sơ đồ định tính)', 'font-weight="600"')
    + doan(440, 236, 700, 236, XAM) + doan(440, 236, 440, 50, XAM) + chu(424, 60, 'A', 'font-style="italic"') + chu(690, 258, 'λ', 'font-style="italic"')
    + `<path d="M${bo.join(' L')}" fill="none" stroke="${CAM}" stroke-width="2.5"/>`
    + doan(574, 236, 574, 244, DEN) + chu(574, 262, 'λg = hc/Eg', 'font-size="13.5" font-weight="600"') + chu(490, 76, 'hấp thụ mạnh', 'font-size="13"') + chu(650, 220, 'trong suốt', 'font-size="13"') + chu(602, 150, 'bờ hấp thụ', `font-size="13" fill="${CAM}"`));
}

// Đồ thị Tauc minh hoạ (sơ đồ định tính, không theo số liệu của chất nào)
function t5Tauc() {
  const X = e => 80 + (e - 2) * 380, Y = v => 250 - v * 190, f = e => .02 + 1.55 * .025 * Math.log(1 + Math.exp((e - 2.5) / .025)), p = [];
  for (let e = 2; e <= 3.1001; e += .01) p.push(`${X(e).toFixed(1)} ${Y(Math.min(f(e), 1)).toFixed(1)}`);
  return svg(600, 320, 'Đồ thị Tauc: ngoại suy đoạn thẳng xuống trục hoành để tìm Eg',
    doan(80, 250, 540, 250, XAM) + doan(80, 250, 80, 40, XAM) + chu(70, 34, '(F(R)·hν)ⁿ', 'font-size="13.5"') + chu(520, 274, 'hν / eV', 'font-size="13.5"')
    + doan(X(2.44), Y(-.07), X(3.06), Y(.89), XANH, 'stroke-width="1.6" stroke-dasharray="6 5"')
    + `<path d="M${p.join(' L')}" fill="none" stroke="${CAM}" stroke-width="2.5"/>`
    + `<circle cx="${X(2.485)}" cy="250" r="5" fill="${XANH}"/>` + chu(X(2.485), 276, 'Eg', `font-weight="600" fill="${XANH}"`)
    + chu(X(2.2), 222, 'chân phổ: hν < Eg', `font-size="13" fill="${XAM}"`) + chu(X(2.62), 92, 'đoạn thẳng', `font-size="13" fill="${CAM}"`) + chu(X(2.62), 110, 'dùng để ngoại suy', `font-size="13" fill="${CAM}"`)
    + chu(310, 308, 'sơ đồ định tính', `font-size="12.5" fill="${XAM}"`));
}

// I₂ tự do và phức cho – nhận với dung môi: vân khả kiến dịch về phía năng lượng cao, xuất hiện vân chuyển điện tích. Theo ý của Miessler 5e, Hình 6.10 (định tính)
function t5Iod() {
  const e2 = (x, y) => `<circle cx="${x - 9}" cy="${y - 7}" r="4" fill="${DEN}"/><circle cx="${x + 9}" cy="${y - 7}" r="4" fill="${DEN}"/>`;
  const noi = (a, b, c, d) => doan(a, b, c, d, '#cfd8dc', 'stroke-dasharray="4 4"');
  return svg(720, 330, 'Mức năng lượng của I₂ tự do, của chất cho và của phức cho – nhận',
    chu(110, 24, 'I₂ tự do', 'font-weight="600"') + chu(360, 24, 'Phức I₂ · chất cho', 'font-weight="600"') + chu(610, 24, 'Chất cho (dung môi)', 'font-weight="600"')
    + t5Muc(110, 120, 80) + chu(40, 125, 'σ*', 'font-size="13.5"') + t5Muc(110, 210, 80) + e2(110, 210) + chu(40, 215, 'π*', 'font-size="13.5"')
    + t5Muc(360, 80, 80) + chu(430, 76, 'σ* của phức', 'font-size="13"') + t5Muc(360, 210, 80) + e2(360, 210) + t5Muc(360, 280, 80) + e2(360, 280) + chu(428, 300, 'σ của phức', 'font-size="13"')
    + t5Muc(610, 240, 80) + e2(610, 240) + chu(610, 262, 'cặp electron', `font-size="12.5" fill="${XAM}"`)
    + noi(150, 120, 320, 80) + noi(150, 210, 320, 210) + noi(570, 240, 400, 280) + noi(570, 240, 400, 80) + noi(150, 120, 320, 280)
    + mui(96, 208, 96, 124, XANH, 3) + chu(150, 170, 'khả kiến', `font-size="13" fill="${XANH}"`)
    + mui(340, 208, 340, 84, XANH, 3) + chu(296, 150, 'khả kiến,', `font-size="13" fill="${XANH}"`) + chu(296, 167, 'ΔE lớn hơn', `font-size="13" fill="${XANH}"`)
    + mui(384, 278, 384, 84, CAM, 3) + chu(436, 170, 'chuyển điện tích', `font-size="13" fill="${CAM}"`) + chu(436, 187, '(tử ngoại)', `font-size="13" fill="${CAM}"`));
}
Object.assign(HINH, { 't5-banh-xe-mau': t5BanhXeMau, 't5-chuyen-dien-tich': t5ChuyenDienTich, 't5-may-hai-chum': t5MayHaiChum, 't5-vung-cam': t5VungCam, 't5-tauc': t5Tauc, 't5-iod': t5Iod });

/* ---------- Tuần 6: phổ hấp thụ electron II ---------- */
const t6Chu = (x, y, t, neo = 'middle', k = '') => `<text x="${x}" y="${y}" text-anchor="${neo}" ${k}>${t}</text>`;
const t6Duong = (p, m, w, k = '') => p.length < 2 ? '' : `<path d="M${p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L')}" fill="none" stroke="${m}" stroke-width="${w}" ${k}/>`;

// Trị riêng (xếp tăng dần) của một ma trận đối xứng nhỏ, bằng phép quay Jacobi
function t6TriRieng(A0) {
  const n = A0.length, A = A0.map(r => r.slice());
  for (let lan = 0; lan < 60; lan++) {
    let ngoai = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) ngoai += A[i][j] ** 2;
    if (ngoai < 1e-20) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-15) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
    }
  }
  return A.map((r, i) => r[i]).sort((a, b) => a - b);
}
// Ma trận đối xứng từ đường chéo d và nửa trên (đọc theo hàng)
const t6MaTran = (d, tren = []) => { const n = d.length, M = d.map((x, i) => d.map((_, j) => i === j ? x : 0)); let k = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) M[i][j] = M[j][i] = tren[k++]; return M; };

// Ma trận năng lượng của Tanabe và Sugano (J. Phys. Soc. Jpn. 1954, 9, 753) cho d² và d³ trong trường bát diện, đơn vị B (B = 1), C = tỉ số C/B, D = Dq/B.
// Với d⁸ và d⁷ chỉ cần đổi dấu Dq. Đã đối chiếu với phép chéo hoá đầy đủ 45 (d², d⁸) và 120 (d³, d⁷) định thức Slater: lệch dưới 10⁻¹² B.
// Mỗi dòng: [nhãn, độ bội spin, hàm (C, D) → ma trận, nhãn riêng cho từng nghiệm (nếu cần)]
const T6_R2 = Math.SQRT2, T6_R3 = Math.sqrt(3), T6_R6 = Math.sqrt(6);
const T6_TS = {
  2: [
    ['T₁g', 3, (C, D) => t6MaTran([-5 - 8 * D, 4 + 2 * D], [6]), ['³T₁g(F)', '³T₁g(P)']],
    ['T₂g', 3, (C, D) => [[-8 + 2 * D]]],
    ['A₂g', 3, (C, D) => [[-8 + 12 * D]]],
    ['A₁g', 1, (C, D) => t6MaTran([10 + 5 * C - 8 * D, 8 + 4 * C + 12 * D], [T6_R6 * (2 + C)])],
    ['Eg', 1, (C, D) => t6MaTran([1 + 2 * C - 8 * D, 2 * C + 12 * D], [-2 * T6_R3])],
    ['T₂g', 1, (C, D) => t6MaTran([1 + 2 * C - 8 * D, 2 * C + 2 * D], [2 * T6_R3])],
    ['T₁g', 1, (C, D) => [[4 + 2 * C + 2 * D]]],
  ],
  3: [
    ['A₂g', 4, (C, D) => [[-15 - 12 * D]]],
    ['T₂g', 4, (C, D) => [[-15 - 2 * D]]],
    ['T₁g', 4, (C, D) => t6MaTran([-3 - 2 * D, -12 + 8 * D], [6]), ['⁴T₁g(F)', '⁴T₁g(P)']],
    ['Eg', 2, (C, D) => t6MaTran([-6 + 3 * C - 12 * D, 8 + 6 * C - 2 * D, -1 + 3 * C - 2 * D, -8 + 4 * C + 18 * D], [-6 * T6_R2, -3 * T6_R2, 0, 10, T6_R3 * (2 + C), 2 * T6_R3])],
    ['T₁g', 2, (C, D) => t6MaTran([-6 + 3 * C - 12 * D, 3 * C - 2 * D, -6 + 3 * C - 2 * D, -6 + 3 * C + 8 * D, -2 + 3 * C + 8 * D], [-3, 3, 0, -2 * T6_R3, -3, 3, 3 * T6_R3, -3, -T6_R3, 2 * T6_R3])],
    ['T₂g', 2, (C, D) => t6MaTran([5 * C - 12 * D, -6 + 3 * C - 2 * D, 4 + 3 * C - 2 * D, 6 + 5 * C + 8 * D, -2 + 3 * C + 8 * D], [-3 * T6_R3, -5 * T6_R3, 4 + 2 * C, 2, 3, -3 * T6_R3, -3 * T6_R3, -T6_R3, T6_R3, 10])],
    ['A₁g', 2, (C, D) => [[-11 + 3 * C - 2 * D]]],
    ['A₂g', 2, (C, D) => [[9 + 3 * C - 2 * D]]],
  ],
};
const T6_MU = ['', '¹', '²', '³', '⁴'];

// Giản đồ Tanabe–Sugano vẽ từ tính toán: n = 2, 3 hoặc 8; cb = C/B; tuDo = số hạng ion tự do [nhãn, E/B]
function t6TanabeSugano(n, cb, tuDo) {
  const bo = T6_TS[n === 8 ? 2 : n], dau = n === 8 ? -1 : 1, boiCoBan = Math.max(...bo.map(b => b[1]));
  const X0 = 96, X1 = 560, Y0 = 430, Y1 = 34, XM = 40, YM = 70, X = x => X0 + x / XM * (X1 - X0), Y = e => Y0 - e / YM * (Y0 - Y1);
  const cot = []; for (let x = 0; x <= XM + 1e-9; x += .5) cot.push(x);
  const tri = cot.map(x => bo.map(b => t6TriRieng(b[2](cb, dau * x / 10)))), day = tri.map(t => Math.min(...t.flat()));
  let s = '', phai = [], tren = [];
  bo.forEach((b, i) => b[2](cb, 0).forEach((_, r) => {
    const E = cot.map((x, k) => tri[k][i][r] - day[k]), chinh = b[1] === boiCoBan, ten = b[3]?.[r] ?? T6_MU[b[1]] + b[0];
    if (E.every(e => e < 1e-9)) { s += doan(X0, Y0, X1, Y0, CAM, 'stroke-width="3"') + t6Chu(X1 + 8, Y0 + 5, ten, 'start', `font-size="13" font-weight="600" fill="${CAM}"`); return; }
    const p = []; let ra = null;
    for (let k = 0; k < cot.length; k++) {
      if (E[k] <= YM) { p.push([X(cot[k]), Y(E[k])]); continue; }
      if (k > 0 && E[k - 1] <= YM) { const f = (YM - E[k - 1]) / (E[k] - E[k - 1]); ra = X(cot[k - 1] + f * .5); p.push([ra, Y1]); }
      break;
    }
    s += t6Duong(p, chinh ? CAM : XANH, chinh ? 2.6 : 1.1, chinh ? '' : 'opacity=".85"');
    if (ra === null && E.at(-1) <= YM) phai.push({ y: Y(E.at(-1)) + 4, ten, chinh });
    else if (ra !== null) tren.push({ x: ra, ten, chinh });
  }));
  phai.sort((a, b) => b.y - a.y); phai.forEach((l, i) => { if (i && phai[i - 1].y - l.y < 14) l.y = phai[i - 1].y - 14; });
  tren.sort((a, b) => a.x - b.x); let hang = 0; tren.forEach((l, i) => { hang = i && l.x - tren[i - 1].x < 40 ? (hang + 1) % 2 : 0; l.y = Y1 - 6 - hang * 14; });
  const nhan = l => `font-size="${l.chinh ? 13 : 12}" ${l.chinh ? `font-weight="600" fill="${CAM}"` : `fill="${XANH}"`}`;
  s += phai.map(l => t6Chu(X1 + 8, l.y, l.ten, 'start', nhan(l))).join('') + tren.map(l => t6Chu(l.x, l.y, l.ten, 'middle', nhan(l))).join('');
  let truc = doan(X0, Y0, X0, Y1, DEN) + doan(X0, Y1, X1, Y1, '#cfd8dc') + doan(X1, Y0, X1, Y1, '#cfd8dc');
  for (let x = 0; x <= XM; x += 10) truc += doan(X(x), Y0, X(x), Y0 + 6, DEN) + chu(X(x), Y0 + 22, x, 'font-size="13"') + (x ? doan(X(x), Y0, X(x), Y1, '#e3e9ec') : '');
  for (let e = 0; e <= YM; e += 10) truc += doan(X0 - 6, Y(e), X0, Y(e), DEN) + t6Chu(X0 - 10, Y(e) + 4.5, e, 'end', 'font-size="13"') + (e ? doan(X0, Y(e), X1, Y(e), '#e3e9ec') : '');
  const td = tuDo.map(([t, e]) => ({ t, y: Y(e) + 4 })).sort((a, b) => b.y - a.y); td.forEach((l, i) => { if (i && td[i - 1].y - l.y < 13) l.y = td[i - 1].y - 13; });
  truc += td.map(l => t6Chu(X0 - 38, l.y, l.t, 'end', `font-size="12.5" fill="${XAM}"`)).join('');
  return svg(650, 480, `Giản đồ Tanabe–Sugano của cấu hình d${n} trong trường bát diện, vẽ từ tính toán`,
    truc + s + chu((X0 + X1) / 2, Y0 + 44, 'Δo / B', 'font-size="14"') + `<text transform="translate(18 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle" font-size="14">E / B</text>`
    + t6Chu(X1 - 10, Y0 - 24, `d${'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]}, C/B = ${String(cb).replace('.', ',')}`, 'end', 'font-size="13.5" font-weight="600"'));
}
const t6TSd2 = () => t6TanabeSugano(2, 4.42, [['³F', 0], ['¹D', 5 + 2 * 4.42], ['³P', 15], ['¹G', 12 + 2 * 4.42], ['¹S', 22 + 7 * 4.42]]);
const t6TSd3 = () => t6TanabeSugano(3, 4.5, [['⁴F', 0], ['⁴P', 15], ['²G', 4 + 3 * 4.5], ['²H, ²P', 9 + 3 * 4.5], ['²D', 20 + 5 * 4.5 - Math.sqrt(193 + 8 * 4.5 + 4 * 4.5 ** 2)], ['²F', 24 + 3 * 4.5]]);
const t6TSd8 = () => t6TanabeSugano(8, 4.71, [['³F', 0], ['¹D', 5 + 2 * 4.71], ['³P', 15], ['¹G', 12 + 2 * 4.71], ['¹S', 22 + 7 * 4.71]]);

// Giản đồ Orgel cho số hạng D: một đường đi lên, một đường đi xuống, không có tương tác
function t6OrgelD() {
  const XC = 330, Y = 170, W = 230, x = d => XC + d * W, y = e => Y - e * 20;
  return svg(660, 330, 'Giản đồ Orgel cho số hạng cơ bản D: d¹, d⁴, d⁶, d⁹',
    doan(XC, 30, XC, 270, XAM, 'stroke-dasharray="4 4"') + doan(x(-1), Y, x(1), Y, '#cfd8dc')
    + doan(x(-1), y(-6), x(1), y(6), XANH, 'stroke-width="2.6"') + doan(x(-1), y(4), x(1), y(-4), CAM, 'stroke-width="2.6"')
    + t6Chu(x(1) + 8, y(6) + 5, 'Eg', 'start', `font-weight="600" fill="${XANH}"`) + t6Chu(x(1) + 8, y(-4) + 5, 'T₂g', 'start', `font-weight="600" fill="${CAM}"`)
    + t6Chu(x(-1) - 8, y(4) + 5, 'T₂g', 'end', `font-weight="600" fill="${CAM}"`) + t6Chu(x(-1) - 8, y(-6) + 5, 'Eg', 'end', `font-weight="600" fill="${XANH}"`)
    + t6Chu(XC - 10, Y - 8, 'D', 'end', 'font-weight="600"')
    + mui(x(.8), y(-3.2), x(.8), y(4.8) + 2, DEN, 1.8) + t6Chu(x(.8) - 8, Y - 14, 'Δo', 'end', 'font-size="14"')
    + mui(x(-.8), y(-4.8), x(-.8), y(3.2) + 2, DEN, 1.8) + t6Chu(x(-.8) + 8, Y - 14, 'Δo', 'start', 'font-size="14"')
    + t6Chu(x(.8) + 6, y(4.8) + 26, '+6Dq', 'start', `font-size="12.5" fill="${XAM}"`) + t6Chu(x(.8) + 6, y(-3.2) - 12, '−4Dq', 'start', `font-size="12.5" fill="${XAM}"`)
    + mui(XC + 12, 292, x(1), 292, XAM, 1.5) + mui(XC - 12, 292, x(-1), 292, XAM, 1.5) + chu(XC, 297, '0', `font-size="13" fill="${XAM}"`)
    + chu(x(.55), 284, 'Δ tăng', `font-size="13" fill="${XAM}"`) + chu(x(-.55), 284, 'Δ tăng', `font-size="13" fill="${XAM}"`)
    + chu(x(.55), 314, 'd¹, d⁶ bát diện;  d⁴, d⁹ tứ diện', 'font-size="13.5"') + chu(x(-.55), 314, 'd⁴, d⁹ bát diện;  d¹, d⁶ tứ diện', 'font-size="13.5"')
    + `<text transform="translate(20 ${Y}) rotate(-90)" text-anchor="middle" font-size="14">Năng lượng</text>`);
}

// Giản đồ Orgel cho số hạng F và P cùng độ bội, tính từ ma trận 2 × 2 của hai số hạng T₁ (đơn vị B; trục hoành Dq/B từ −2 đến 2)
function t6OrgelF() {
  const XC = 340, Y = 215, W = 235, DM = 2, x = d => XC + d / DM * W, y = e => Y - e * 5.2;
  const T1 = (d, k) => (15 - 6 * d + k * Math.sqrt((15 + 6 * d) ** 2 + 64 * d * d)) / 2;
  const ve = f => { const p = []; for (let d = -DM; d <= DM + 1e-9; d += .05) p.push([x(d), y(f(d))]); return p; };
  const thang = d => [[x(-DM), y(-6 * -DM)], [x(DM), y(-6 * DM)]];
  return svg(700, 440, 'Giản đồ Orgel cho số hạng cơ bản F: d², d³, d⁷, d⁸ spin cao',
    doan(XC, 24, XC, 380, XAM, 'stroke-dasharray="4 4"')
    + t6Duong(thang(), '#9fb0b7', 1.2, 'stroke-dasharray="5 4"') + doan(x(-DM), y(15), x(DM), y(15), '#9fb0b7', 'stroke-width="1.2" stroke-dasharray="5 4"')
    + t6Duong(ve(d => 12 * d), XANH, 2.4) + t6Duong(ve(d => 2 * d), DEN, 2.4) + t6Duong(ve(d => T1(d, -1)), CAM, 2.6) + t6Duong(ve(d => T1(d, 1)), CAM, 2.6)
    + t6Chu(XC - 8, y(0) - 8, 'F', 'end', 'font-weight="600"') + t6Chu(XC - 8, y(15) - 8, 'P', 'end', 'font-weight="600"') + mui(XC + 14, y(.6), XC + 14, y(14.4), XAM, 1.4) + t6Chu(XC + 20, y(7.5) + 5, '15B', 'start', `font-size="13" fill="${XAM}"`)
    + t6Chu(x(DM) + 8, y(24) + 5, 'A₂g', 'start', `font-weight="600" fill="${XANH}"`) + t6Chu(x(DM) + 8, y(T1(DM, 1)) + 5, 'T₁g(P)', 'start', `font-weight="600" fill="${CAM}"`)
    + t6Chu(x(DM) + 8, y(4) + 5, 'T₂g', 'start', 'font-weight="600"') + t6Chu(x(DM) + 8, y(T1(DM, -1)) + 5, 'T₁g(F)', 'start', `font-weight="600" fill="${CAM}"`)
    + t6Chu(x(-DM) - 8, y(T1(-DM, 1)) + 5, 'T₁g(P)', 'end', `font-weight="600" fill="${CAM}"`) + t6Chu(x(-DM) - 8, y(T1(-DM, -1)) + 5, 'T₁g(F)', 'end', `font-weight="600" fill="${CAM}"`)
    + t6Chu(x(-DM) - 8, y(-4) + 5, 'T₂g', 'end', 'font-weight="600"') + t6Chu(x(-DM) - 8, y(-24) + 5, 'A₂g', 'end', `font-weight="600" fill="${XANH}"`)
    + t6Chu(x(1.05), y(-6 * 1.05) - 5, 'nếu không tương tác', 'start', 'font-size="12" fill="#7d8e95"')
    + mui(XC + 12, 398, x(DM), 398, XAM, 1.5) + mui(XC - 12, 398, x(-DM), 398, XAM, 1.5) + chu(XC, 403, '0', `font-size="13" fill="${XAM}"`)
    + chu(x(1.1), 390, 'Δ tăng', `font-size="13" fill="${XAM}"`) + chu(x(-1.1), 390, 'Δ tăng', `font-size="13" fill="${XAM}"`)
    + chu(x(1.1), 424, 'd², d⁷ bát diện;  d³, d⁸ tứ diện', 'font-size="13.5"') + chu(x(-1.1), 424, 'd³, d⁸ bát diện;  d², d⁷ tứ diện', 'font-size="13.5"')
    + `<text transform="translate(20 ${Y}) rotate(-90)" text-anchor="middle" font-size="14">Năng lượng</text>`);
}

// Các mức orbital σ, π, n, π*, σ* và bốn loại chuyển mức của phân tử hữu cơ (sơ đồ định tính, không theo tỉ lệ)
function t6ChuyenMucHuuCo() {
  const muc = [['σ*', 50, XAM], ['π*', 100, CAM], ['n', 190, XANH], ['π', 240, CAM], ['σ', 300, XAM]], yy = Object.fromEntries(muc.map(m => [m[0], m[1]]));
  const len = (x, a, b, m, t, ghi) => mui(x, yy[a] - 3, x, yy[b] + 5, m, 2.4) + chu(x, 330, t, 'font-size="13.5" font-weight="600"') + chu(x, 350, ghi, `font-size="12.5" fill="${XAM}"`);
  return svg(640, 365, 'Các mức orbital σ, π, n, π*, σ* và bốn loại chuyển mức electron của phân tử hữu cơ',
    muc.map(([t, y, m]) => doan(110, y, 590, y, m, `stroke-width="${t.includes('*') ? 1.6 : 2.6}" ${t.includes('*') ? 'stroke-dasharray="7 4"' : ''}`) + t6Chu(96, y + 5, t, 'end', `font-weight="600" fill="${m}"`)).join('')
    + t6Chu(20, 80, 'trống', 'start', `font-size="12.5" fill="${XAM}"`) + t6Chu(20, 250, 'có electron', 'start', `font-size="12.5" fill="${XAM}"`)
    + len(170, 'σ', 'σ*', XAM, 'σ → σ*', 'dưới 200 nm') + len(290, 'n', 'σ*', XAM, 'n → σ*', 'quanh 200 nm')
    + len(410, 'π', 'π*', CAM, 'π → π*', 'mạnh') + len(530, 'n', 'π*', XANH, 'n → π*', 'yếu, sóng dài nhất'));
}

// Đồ thị Job cho phức ML₃: hai đường tiệm cận cắt nhau tại phần mol phối tử 0,75 (sơ đồ, không phải số liệu đo)
function t6Job() {
  const X0 = 80, X1 = 560, Y0 = 290, Y1 = 40, X = v => X0 + v * (X1 - X0), Y = a => Y0 - a * (Y0 - Y1), xm = .75;
  const t1 = v => v / xm * .9, t2 = v => (1 - v) / (1 - xm) * .9, thuc = v => -Math.log(Math.exp(-9 * t1(v)) + Math.exp(-9 * t2(v))) / 9;
  const p = []; for (let v = 0; v <= 1.0001; v += .01) p.push([X(v), Y(Math.max(0, thuc(v)))]);
  let truc = doan(X0, Y0, X1, Y0, DEN) + doan(X0, Y0, X0, Y1 - 10, DEN);
  for (let v = 0; v <= 1.001; v += .25) truc += doan(X(v), Y0, X(v), Y0 + 6, DEN) + chu(X(v), Y0 + 22, String(v).replace('.', ','), 'font-size="13"');
  return svg(640, 350, 'Đồ thị Job: độ hấp thụ theo phần mol của phối tử, cực đại tại 0,75 ứng với phức ML₃',
    truc + doan(X(0), Y(0), X(.86), Y(t1(.86)), XAM, 'stroke-dasharray="6 4"') + doan(X(1), Y(0), X(.66), Y(t2(.66)), XAM, 'stroke-dasharray="6 4"')
    + t6Duong(p, CAM, 2.6) + [.1, .2, .3, .4, .5, .6, .7, .8, .9].map(v => `<circle cx="${X(v).toFixed(1)}" cy="${Y(thuc(v)).toFixed(1)}" r="4" fill="${CAM}"/>`).join('')
    + doan(X(xm), Y(.9), X(xm), Y0, XANH, 'stroke-dasharray="3 4"') + t6Chu(X(xm) - 8, Y0 - 10, 'x = 0,75', 'end', `font-size="13" fill="${XANH}"`)
    + t6Chu(X(xm) + 12, Y(.9) + 2, 'giao điểm của hai tiếp tuyến', 'start', `font-size="13" fill="${XAM}"`) + t6Chu(X(.3), Y(.62), 'thiếu phối tử', 'middle', `font-size="13" fill="${XAM}"`) + t6Chu(X(.95), Y(.42), 'thiếu kim loại', 'middle', `font-size="13" fill="${XAM}"`)
    + chu((X0 + X1) / 2, Y0 + 46, 'phần mol của phối tử, x = n(L) : [n(M) + n(L)]', 'font-size="14"') + `<text transform="translate(26 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle" font-size="14">A (đã hiệu chỉnh)</text>`);
}
Object.assign(HINH, { 't6-chuyen-muc-huu-co': t6ChuyenMucHuuCo, 't6-orgel-d': t6OrgelD, 't6-orgel-f': t6OrgelF, 't6-ts-d2': t6TSd2, 't6-ts-d3': t6TSd3, 't6-ts-d8': t6TSd8, 't6-job': t6Job });

/* ---------- Sơ đồ bổ sung ---------- */
const bsHop = (x, y, w, h, dong, nen = '#e8f2f5', vien = XANH) => o(x - w / 2, y - h / 2, w, h, nen, vien, 'rx="7"') + dong.map((t, i) => chu(x, y + 5 + (i - (dong.length - 1) / 2) * 17, t, 'font-size="13.5"' + (i ? '' : ' font-weight="600"'))).join('');
// Máy quang phổ Raman
function t2MayRaman() {
  return svg(720, 300, 'Sơ đồ khối của máy quang phổ Raman',
    mui(122, 215, 155, 215, CAM) + mui(265, 215, 308, 215, CAM) + mui(412, 215, 470, 215, CAM) + mui(360, 186, 360, 142, XANH) + mui(360, 92, 360, 58, XANH, 2.5) + mui(416, 36, 458, 36, XANH) + mui(562, 36, 598, 36, XANH)
    + bsHop(66, 215, 108, 54, ['Laser', 'đơn sắc, ν̃₀'], '#fdeee6', CAM) + bsHop(210, 215, 108, 54, ['Kính lọc', 'làm sạch vạch']) + bsHop(360, 215, 102, 58, ['Mẫu', 'rắn, lỏng, khí'], '#fff7e0', '#b98900') + bsHop(526, 215, 110, 54, ['Bẫy sáng', 'chặn tia thẳng'], '#f1f4f5', XAM)
    + bsHop(360, 117, 196, 48, ['Kính lọc chặn vạch Rayleigh', 'giữ lại ν̃₀ ± ν̃']) + bsHop(360, 36, 110, 44, ['Cách tử', 'tách số sóng']) + bsHop(510, 36, 102, 44, ['Đầu dò', 'CCD']) + bsHop(655, 36, 112, 44, ['Máy tính', 'vẽ phổ'])
    + t6Chu(372, 170, 'ánh sáng tán xạ thu ở góc 90°', 'start', `font-size="13" fill="${XAM}"`) + chu(360, 284, 'Ánh sáng tán xạ Raman yếu hơn vạch Rayleigh rất nhiều, nên bộ lọc chặn vạch Rayleigh là bộ phận quyết định.', `font-size="13" fill="${XAM}"`));
}
// CO đầu mạch, cầu μ₂, cầu μ₃
function t3CauCO() {
  const nt = (x, y, t, m, r = 17) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${m}" stroke-width="2"/>` + chu(x, y + 5, t, `font-weight="600" fill="${m}"`), lk = (a, b, c, d, n = 1, m = XAM) => Array.from({ length: n }, (_, i) => { const e = (i - (n - 1) / 2) * 5, L = Math.hypot(c - a, d - b), u = -(d - b) / L * e, v = (c - a) / L * e; return doan(a + u, b + v, c + u, d + v, m, 'stroke-width="1.8"'); }).join('');
  const ve = (cx, kl, n, ten, kh, so) => { let t = ''; for (const [x, y] of kl) t += lk(cx + x, y, cx, 118, 1, CAM); if (kl.length === 3) t += doan(cx - 48, 176, cx + 48, 176, '#cbd5d9') + doan(cx - 48, 176, cx, 200, '#cbd5d9') + doan(cx + 48, 176, cx, 200, '#cbd5d9'); else if (kl.length === 2) t += doan(cx - 42, 182, cx + 42, 182, '#cbd5d9');
    t += lk(cx, 118, cx, 52, n); for (const [x, y] of kl) t += nt(cx + x, y, 'M', CAM); return t + nt(cx, 118, 'C', DEN, 15) + nt(cx, 52, 'O', XANH, 15) + chu(cx, 240, ten, 'font-weight="600" font-size="14.5"') + chu(cx, 260, kh, `font-size="13" fill="${XAM}"`) + chu(cx, 282, so, `font-size="14" font-weight="600" fill="${XANH}"`); };
  return svg(700, 300, 'Ba kiểu liên kết của CO với kim loại: đầu mạch, cầu nối hai kim loại, cầu nối ba kim loại',
    ve(120, [[0, 190]], 3, 'Đầu mạch', 'gắn với một M', '1850–2120 cm⁻¹') + ve(350, [[-42, 182], [42, 182]], 2, 'Cầu nối μ₂', 'bắc giữa hai M', '1700–1860 cm⁻¹') + ve(580, [[-48, 176], [48, 176], [0, 200]], 2, 'Cầu nối μ₃', 'úp trên mặt ba M', '1600–1700 cm⁻¹'));
}
// Kiểu phối trí của nitrate, cyanide và thiocyanate
function t3PhoiTriAnion() {
  const c = (x, y, t, m = DEN) => chu(x, y + 5, t, `font-size="15" font-weight="600" fill="${m}"`), l = (a, b, d, e, m = XAM) => { const L = Math.hypot(d - a, e - b), k = 13 / L; return doan(a + (d - a) * k, b + (e - b) * k, d - (d - a) * k, e - (e - b) * k, m, 'stroke-width="1.8"'); };
  const no3 = (cx, kl, ten, nhom) => { const cy = 84, O = [[0, -40], [-36, 22], [36, 22]].map(([x, y]) => [cx + x, cy + y]); return O.map(q => l(cx, cy, ...q) + c(...q, 'O', XANH)).join('') + c(cx, cy, 'N') + kl.map(([x, y, ds]) => ds.map(i => l(...O[i], cx + x, cy + y, CAM)).join('') + c(cx + x, cy + y, 'M', CAM)).join('') + chu(cx, 196, ten, 'font-size="13.5" font-weight="600"') + chu(cx, 214, nhom, `font-size="13" fill="${XAM}"`); };
  const day = (x0, y, nt, ten) => nt.map((t, i) => (i ? l(x0 + (i - 1) * 42, y, x0 + i * 42, y, nt[i - 1] === 'M' || t === 'M' ? CAM : XAM) : '') + c(x0 + i * 42, y, t, t === 'M' ? CAM : DEN)).join('') + t6Chu(x0 + nt.length * 42 - 8, y + 5, ten, 'start', 'font-size="13.5"');
  return svg(760, 400, 'Các kiểu phối trí của ion nitrate, cyanide và thiocyanate',
    no3(85, [], 'Nitrate tự do', 'D₃h') + no3(275, [[-72, 44, [1]]], 'Một càng', 'C₂v hoặc thấp hơn') + no3(470, [[0, 74, [1, 2]]], 'Hai càng, vòng càng', 'C₂v') + no3(660, [[-62, 62, [1]], [62, 62, [2]]], 'Cầu nối hai kim loại', 'C₂v')
    + doan(20, 236, 740, 236, '#cfd8dc') + day(40, 270, ['M', 'C', 'N'], 'cyanide đầu mạch') + day(40, 314, ['M', 'C', 'N', 'M'], 'cyanide cầu nối') + day(400, 270, ['M', 'S', 'C', 'N'], 'thiocyanato-κS') + day(400, 314, ['M', 'N', 'C', 'S'], 'thiocyanato-κN') + day(400, 358, ['M', 'N', 'C', 'S', 'M'], 'cầu nối N, S'));
}
// Từ công thức đến số vân: tám bước
function t4QuyTrinh() {
  const B = [['1', 'Hình học', 'Lewis, VSEPR'], ['2', 'Nhóm điểm', 'bảng đặc trưng'], ['3', 'Chọn cơ sở', '3N hoặc tập liên kết'], ['4', 'Đặc trưng χ', 'đếm phần đứng yên'], ['5', 'Rút gọn', 'nᵢ nguyên, không âm'], ['6', 'Trừ tịnh tiến, quay', 'chỉ khi dùng Γ₃N'], ['7', 'Quy tắc lọc lựa', 'đọc hai cột hàm'], ['8', 'Đối chiếu với phổ', 'số vân, rồi vị trí vân']];
  const P = i => i < 4 ? [95 + i * 180, 60] : [95 + (7 - i) * 180, 170]; let t = '';
  B.forEach((b, i) => { const [x, y] = P(i); if (i < 7) { const [u, v] = P(i + 1); t += i === 3 ? mui(x, y + 32, u, v - 34, DEN, 2) : mui(x + (u > x ? 78 : -78), y, u + (u > x ? -79 : 79), v, DEN, 2); } const m = i === 7; t += o(x - 76, y - 31, 152, 62, m ? '#fdeee6' : '#e8f2f5', m ? CAM : XANH, 'rx="8"') + chu(x, y - 5, b[0] + '. ' + b[1], 'font-size="13.5" font-weight="600"') + chu(x, y + 15, b[2], `font-size="${b[2].length > 24 ? 11.3 : 12.3}" fill="${XAM}"`); });
  return svg(730, 262, 'Tám bước từ công thức phân tử đến số vân IR và Raman', t + chu(365, 240, 'Không khớp với phổ? Quay lại bước 1 với cấu trúc khác.', `font-size="13.5" fill="${CAM}"`));
}
Object.assign(HINH, { 't2-may-raman': t2MayRaman, 't3-cau-co': t3CauCO, 't3-phoi-tri-anion': t3PhoiTriAnion, 't4-quy-trinh': t4QuyTrinh });
