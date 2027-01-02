// Ba công cụ của buổi 11: mô hình ô mạng xoay được, máy tính hệ số dung nạp, đồ thị Tauc.
import { h } from '../../dom.js';
import { s, tron, chon, doi, thanh, thay, dk, luu, mau, doThi, noiVe } from '../pho/khung.js';
import { ION, dungNap, heSoTau, kubelkaMunk, khopThang, MAU_TAUC, phoMau } from './tinh.js';
const soO = (...c) => h('div', { class: 'mp-so', role: 'status' }, c.filter(Boolean).map(x => h('span', {}, x)));
const MA = mau(1), MB = mau(2), MX = mau(3);

export function oMang(cho) {
  let goc = 'A', bd = true, g1 = -.5, g2 = .32; const dem = h('div', { 'aria-live': 'polite' });
  const nhin = ([x, y, z]) => { const a = Math.cos(g1), b = Math.sin(g1), X = x * a - y * b, Y = x * b + y * a, c = Math.cos(g2), d = Math.sin(g2); return [X, z * c - Y * d, Y * c + z * d]; }; // phải, lên, xa dần
  const ve = noiVe(W => {
    const H = 300, L = Math.min(W - 60, 175), q = p => { const [x, y, z] = nhin(p.map(v => v - .5)); return [W / 2 + x * L, H / 2 - y * L, z]; };
    const g = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': `Ô mạng perovskite, ${goc} ở đỉnh. Kéo để xoay, hoặc dùng phím mũi tên.`, tabindex: 0, style: 'touch-action:pan-y;cursor:grab' });
    const h01 = [0, 1], dinh = h01.flatMap(a => h01.flatMap(b => h01.map(c => [a, b, c]))), vat = [], r = L / 175;
    dinh.forEach((p, i) => dinh.slice(i + 1).forEach(k => { if (p.reduce((t, v, j) => t + Math.abs(v - k[j]), 0) === 1) { const a = q(p), b = q(k); vat.push([(a[2] + b[2]) / 2, s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: 'stroke:var(--mo);stroke-width:1.3' })]); } }));
    const mat = [0, 1, 2].flatMap(k => h01.map(v => [0, 1, 2].map(j => j === k ? v : .5))), giua = [0, 1, 2].flatMap(k => h01.flatMap(a => h01.map(b => { const t = [a, b]; return [0, 1, 2].map(j => j === k ? .5 : t.shift()); })));
    const cau = (p, R, m, ten) => { const a = q(p); vat.push([a[2] - .02, s('g', {}, s('circle', { cx: a[0], cy: a[1], r: R * r, style: `fill:${m};stroke:var(--mat);stroke-width:1.5` }), s('text', { x: a[0], y: a[1] + 4, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:700;fill:#fff' }, ten))]); };
    dinh.forEach(p => cau(p, goc === 'A' ? 15 : 10, goc === 'A' ? MA : MB, goc)); cau([.5, .5, .5], goc === 'A' ? 10 : 16, goc === 'A' ? MB : MA, goc === 'A' ? 'B' : 'A'); (goc === 'A' ? mat : giua).forEach(p => cau(p, 12, MX, 'X'));
    if (bd && goc === 'A') for (const a of h01) for (const b of h01) for (const c of h01) { const f = [mat[a], mat[2 + b], mat[4 + c]].map(q); vat.push([(f[0][2] + f[1][2] + f[2][2]) / 3, s('path', { d: 'M' + f.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z', style: `fill:${MB};fill-opacity:.16;stroke:${MB};stroke-width:1` })]); }
    g.append(...vat.sort((a, b) => b[0] - a[0]).map(v => v[1])); return g;
  });
  let keo = null; const xoay = (a, b) => { g1 += a; g2 = Math.max(-1.5, Math.min(1.5, g2 + b)); ve.ve(); };
  ve.addEventListener('pointerdown', e => { keo = [e.clientX, e.clientY]; ve.setPointerCapture(e.pointerId); });
  ve.addEventListener('pointermove', e => { if (!keo) return; xoay((e.clientX - keo[0]) / 110, (e.clientY - keo[1]) / 110); keo = [e.clientX, e.clientY]; });
  ['pointerup', 'pointercancel'].forEach(t => ve.addEventListener(t, () => { keo = null; }));
  ve.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key]; if (k) { e.preventDefault(); xoay(...k); ve.querySelector('svg').focus(); } });
  const o = doi('Bát diện BX₆', [[true, 'Hiện bát diện'], [false, 'Ẩn bát diện']], bd, v => { bd = v; ve.ve(); });
  const doiGoc = v => { goc = v; o.hidden = v === 'B'; ve.ve(); thay(dem, v === 'A' ? h('p', {}, 'A: 8 đỉnh × 1/8 = 1. B: 1 ion ở tâm = 1. X: 6 mặt × 1/2 = 3. Nhìn vào tâm: B có 6 láng giềng X.') : h('p', {}, 'B: 8 đỉnh × 1/8 = 1. A: 1 ion ở tâm = 1. X: 12 cạnh × 1/4 = 3. Nhìn vào tâm: A có 12 láng giềng X.')); };
  thay(cho, dk(doi('Cách đặt gốc', [['A', 'A ở đỉnh'], ['B', 'B ở đỉnh']], goc, doiGoc), o), ve, dem, luu('Kéo để xoay. Các ion được vẽ nhỏ lại cho dễ nhìn.')); doiGoc('A');
}

export function goldschmidt(cho) {
  let a = 'Sr²⁺', a2 = 'Ba²⁺', f = 0, b = 'Ti⁴⁺', x = 'O²⁻'; const ra = h('div', { 'aria-live': 'polite' });
  const truc = noiVe(W => {
    const t = tinh().t, X = v => 12 + (Math.max(.7, Math.min(1.2, v)) - .7) / .5 * (W - 24), g = s('svg', { viewBox: `0 0 ${W} 76`, width: W, height: 76, role: 'img', 'aria-label': `t = ${tron(t, 3)} trên thang từ 0,7 đến 1,2` });
    g.append(s('rect', { x: X(.825), y: 26, width: X(1.059) - X(.825), height: 18, style: `fill:${MX};fill-opacity:.28` }), s('line', { x1: 12, x2: W - 12, y1: 44, y2: 44, class: 'pd-truc' }), s('text', { x: (X(.825) + X(1.059)) / 2, y: 14, 'text-anchor': 'middle', class: 'pd-so' }, 'thường là perovskite'),
      ...[.7, .8, .9, 1, 1.1, 1.2].flatMap(v => [s('line', { x1: X(v), x2: X(v), y1: 44, y2: 49, class: 'pd-truc' }), s('text', { x: X(v), y: 64, 'text-anchor': 'middle', class: 'pd-so' }, tron(v, 1))]), s('circle', { cx: X(t), cy: 35, r: 7, style: `fill:${MA};stroke:var(--mat);stroke-width:2` })); return g;
  });
  function tinh() { const [n1, r1] = ION.A[a], [n2, r2] = ION.A[a2], rA = r1 * (1 - f) + r2 * f, nA = n1 * (1 - f) + n2 * f, [nB, rB] = ION.B[b], [nX, rX] = ION.X[x]; return { rA, nA, nB, rB, nX, rX, t: dungNap(rA, rB, rX), mu: rB / rX, tau: heSoTau(nA, rA, rB, rX) }; }
  function ve() {
    const k = tinh(), du = k.nA + k.nB + 3 * k.nX, can = Math.abs(du) < 1e-9, tronA = f > 0 && a !== a2; truc.ve();
    const nx = [];
    if (!can) nx.push(`Điện tích chưa cân bằng: tổng là ${du > 0 ? '+' : '−'}${tron(Math.abs(du), Number.isInteger(du) ? 0 : 2)}. Các số bên trên chỉ có nghĩa hình học.`);
    else {
      nx.push(k.mu < .414 ? 'μ dưới 0,414: B quá nhỏ so với bát diện.' : 'μ từ 0,414 trở lên: B giữ được bát diện.');
      nx.push(k.t < .825 ? 'Theo t, A quá nhỏ: khó tạo perovskite.' : k.t < .99 ? 'Theo t, có thể là perovskite, bát diện nghiêng.' : k.t <= 1.02 ? 'Theo t, A vừa khít: gần lập phương lí tưởng.' : k.t <= 1.07 ? 'Theo t, A hơi lớn: B dễ lệch tâm.' : 'Theo t, A quá lớn: dễ chuyển sang cấu trúc khác.');
      if (tronA) nx.push('τ được lập cho một loại cation A nên không tính cho hỗn hợp.'); else nx.push(k.tau < 4.18 ? `τ = ${tron(k.tau, 2)} < 4,18: dự đoán là perovskite.` : `τ = ${tron(k.tau, 2)} ≥ 4,18: dự đoán không phải perovskite.`);
      if (k.t >= .825 && k.t <= 1.059 && !tronA && k.tau >= 4.18) nx.push('Hai hệ số cho kết quả trái nhau. Đây là lúc phải xem số liệu thực nghiệm.');
    }
    thay(ra, soO(`r(A) = ${tron(k.rA, 1)} pm`, `r(B) = ${tron(k.rB, 1)} pm`, `r(X) = ${tron(k.rX, 0)} pm`, `t = ${tron(k.t, 3)}`, `μ = ${tron(k.mu, 3)}`), h('ul', {}, nx.map(c => h('li', {}, c))));
  }
  const ds = k => Object.keys(ION[k]);
  thay(cho, dk(chon('Cation A', ds('A'), a, v => { a = v; ve(); }), chon('Cation B', ds('B'), b, v => { b = v; ve(); }), chon('Anion X', ds('X'), x, v => { x = v; ve(); })),
    dk(chon('Trộn thêm cation A thứ hai', ds('A'), a2, v => { a2 = v; ve(); }), thanh('Phần mol cation thứ hai', 0, 1, .01, 0, '', v => { f = v; ve(); }, 2)), truc, ra, luu('Bán kính hiệu dụng Shannon: A ở số phối trí 12, B ở số phối trí 6. Bán kính hỗn hợp lấy trung bình theo số mol.')); ve();
}

export function tauc(cho) {
  let m = 'P', n = 2, nen = false, tu = .5, den = .7; const ra = h('div', { 'aria-live': 'polite' });
  const M = () => MAU_TAUC[m], ds = () => phoMau(M(), nen ? .08 : 0), bien = c => c.map(([e, R]) => [e, (kubelkaMunk(R) * e) ** n]), X = v => M().x[0] + (M().x[1] - M().x[0]) * v;
  const tinh = () => { const p = bien(ds()), c = p.filter(q => q[0] >= X(tu) - 1e-9 && q[0] <= X(den) + 1e-9), y0 = nen ? p[0][1] : 0; return { p, c, y0, k: khopThang(c), kn: khopThang(c, y0) }; };
  const pho = noiVe(W => doThi(W, { cao: 190, x: [1239.84 / M().x[1], 1239.84 / M().x[0]], y: [0, 100], tenX: 'bước sóng (nm)', tenY: 'độ phản xạ R (%)', dai: 'nm', ten: 'Phổ phản xạ khuếch tán mô phỏng', duong: [{ p: ds().map(([e, R]) => [1239.84 / e, R * 100]), mau: MA }] }));
  const dt = noiVe(W => { const { p, c, y0, k, kn } = tinh(), cao = Math.max(...p.map(q => q[1])) * 1.05, ng = k && k.m > 0; return doThi(W, { cao: 280, x: M().x, y: [0, cao], tenX: 'hν (eV)', tenY: n === 2 ? '(F(R)·hν)²' : '(F(R)·hν)^½', ten: 'Đồ thị Tauc',
    vung: [{ p: [[X(tu), 0], [X(den), 0], [X(den), cao], [X(tu), cao]], mau: MX, mo: .15 }], duong: [{ p, mau: MA }, ng && { p: [[k.cat, 0], [M().x[1], k.m * M().x[1] + k.c]], mau: MB, dut: '6 4' }, nen && { p: [[M().x[0], y0], [M().x[1], y0]], mau: 'var(--mo)', dut: '3 4', day: 1.2 }].filter(Boolean), diem: ng ? [{ x: k.cat, y: 0, mau: MB }, nen && { x: kn.cat, y: y0, mau: mau(4) }].filter(Boolean) : [] }); });
  function ve() {
    pho.ve(); dt.ve(); const { c, k, kn } = tinh();
    if (!k || k.m <= 0) return thay(ra, h('p', {}, 'Đoạn đang chọn nằm ngang hoặc quá ngắn. Dời nó vào phần dốc.'));
    const E = nen ? kn.cat : k.cat, lech = Math.abs(E - M().Eg), dung = n === M().n;
    thay(ra, soO(`Giao trục hoành: ${tron(k.cat, 2)} eV`, nen && `Giao đường nền: ${tron(kn.cat, 2)} eV`, `λg = ${tron(1239.84 / E, 0)} nm`, `R² của đoạn = ${tron(k.r2, 4)}`, `${c.length} điểm`),
      h('p', {}, !dung ? 'Số mũ này không hợp với loại chuyển mức ghi ở tên mẫu. Đồ thị cong nên giao điểm phụ thuộc đoạn bạn chọn: thử dời đoạn và xem Eg chạy.' : c.length < 5 ? 'Đoạn quá ngắn: với số đo thật, nhiễu sẽ làm kết quả không tin được.' : k.r2 < .999 || lech > .02 ? 'Đoạn đang chọn chưa thẳng hẳn. Tránh phần chân cong và phần nền.' : nen ? 'Đoạn đã thẳng. Khi có nền, lấy giao điểm với đường nền.' : 'Đoạn đã thẳng. Giao điểm là Eg của mẫu.'));
  }
  const t1 = thanh('Mép trái của đoạn', 0, .95, .01, tu, '', v => { tu = v; if (den < v + .05) { den = Math.min(1, v + .05); t2.dat(den); } ve(); }, v => tron(X(v), 2) + ' eV'), t2 = thanh('Mép phải của đoạn', .05, 1, .01, den, '', v => { den = v; if (tu > v - .05) { tu = Math.max(0, v - .05); t1.dat(tu); } ve(); }, v => tron(X(v), 2) + ' eV');
  thay(cho, dk(chon('Mẫu', Object.entries(MAU_TAUC).map(([k, v]) => [k, v.ten]), m, v => { m = v; t1.dat(tu); t2.dat(den); ve(); }), doi('Số mũ', [[2, 'n = 2 (trực tiếp)'], [.5, 'n = 1/2 (gián tiếp)']], n, v => { n = v; ve(); })), dk(doi('Hấp thụ nền', [[false, 'Không có nền'], [true, 'Thêm hấp thụ nền']], nen, v => { nen = v; ve(); })), pho, dt, dk(t1, t2), ra, luu('Ba phổ đều là số liệu mô phỏng từ hệ thức Tauc, không phải số đo.')); ve();
}
