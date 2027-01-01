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
