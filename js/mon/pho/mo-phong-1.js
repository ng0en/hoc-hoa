// Mô phỏng tuần 1–4 của Phổ vô cơ. Phần tính ở mo-phong-tinh.js.
import { h } from '../../dom.js';
import { s, thay, tron, khoaHoc, thanh, chon, doi, nut, dk, luu, bang, mau, noiVe, doThi, DAI } from './khung.js';
import * as T from './mo-phong-tinh.js';
import { bangDT } from './ui.js';
import { kiHieu } from './lib.js';
const docSo = t => { const x = parseFloat(String(t).trim().replace(/\s/g, '').replace('−', '-').replace(',', '.')); return Number.isFinite(x) ? x : null; };

// Ghép hai phép đối xứng, tự điền bảng nhân nhóm
function nhanPhep(o) {
  let nhom = 'C₃v', a = 'C₃', b = 'σ₁', co = {}; const than = h('div');
  const hinh = noiVe(W => { const w = Math.min(W, 560), R = Math.min(78, w / 7.8), P = T.NHOM_NHAN[nhom].phep, g = s('svg', { viewBox: `0 0 ${w} ${R * 2 + 74}`, width: w, height: R * 2 + 74, role: 'img', 'aria-label': `Điểm gốc, sau phép ${b}, rồi sau phép ${a}` }), goc = [.78 * Math.cos(.3), .78 * Math.sin(.3), 1];
    const ap = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), d1 = ap(P[b], goc), d2 = ap(P[a], d1);
    [[goc, 'Lúc đầu'], [d1, `Sau phép B = ${b}`], [d2, `Rồi phép A = ${a}`]].forEach(([v, t], i) => { const x = w * (i + .5) / 3, y = R + 22; g.append(s('circle', { cx: x, cy: y, r: R, style: 'fill:none;stroke:var(--vien);stroke-width:1.5' }));
      for (const [k, M] of Object.entries(P)) if (k.startsWith('σv') || /^σ[₁₂₃]$/.test(k)) { const ph = { 'σ₂': 2, 'σ₃': 4 }[k] * Math.PI / 3 || Math.atan2(M[1][0], M[0][0]) / 2, c = Math.cos(ph) * R, n = Math.sin(ph) * R; g.append(s('line', { x1: x - c, y1: y + n, x2: x + c, y2: y - n, style: 'stroke:var(--mo);stroke-width:1;stroke-dasharray:5 4' })); if (!i) { const le = k.replace(/\(.*/, ''); g.append(s('text', { x: x + c * 1.16, y: y - n * 1.16 + 4, 'text-anchor': 'middle', class: 'pd-so' }, le)); } }
      const px = x + v[0] * R, py = y - v[1] * R; g.append(s('circle', { cx: px, cy: py, r: 8, style: v[2] > 0 ? `fill:${mau(i === 2 ? 2 : 1)};stroke:var(--mat);stroke-width:2` : `fill:var(--mat);stroke:${mau(i === 2 ? 2 : 1)};stroke-width:3` }), s('text', { x, y: R * 2 + 56, 'text-anchor': 'middle', class: 'pd-nhan' }, w < 420 ? ['Lúc đầu', 'Sau B', 'Rồi A'][i] : t)); }); return g; });
  const ve = (bao = '') => { const P = Object.keys(T.NHOM_NHAN[nhom].phep), dung = T.tichPhep(nhom, a, b), tong = P.length ** 2, da = Object.keys(co).length;
    than.replaceChildren(dk(chon('Nhóm', Object.keys(T.NHOM_NHAN), nhom, v => { nhom = v; co = {}; [, a, b] = ['', Object.keys(T.NHOM_NHAN[v].phep)[1], Object.keys(T.NHOM_NHAN[v].phep)[2]]; ve(); }), chon('Phép A (làm sau)', P, a, v => { a = v; ve(); }), chon('Phép B (làm trước)', P, b, v => { b = v; ve(); })), h('p', { class: 'mo' }, T.NHOM_NHAN[nhom].vd + '. Nhìn từ trên xuống; chấm đặc ở phía trên mặt giấy, chấm rỗng ở phía dưới.'), hinh,
      h('p', {}, h('b', {}, `A·B = ${a}·${b} là phép nào?`)), h('div', { class: 'pd-lua' }, P.map(p => h('button', { type: 'button', onclick: () => { const ok = p === dung; if (ok) co[a + '|' + b] = p; ve(ok ? `Đúng: ${a}·${b} = ${p}.${T.tichPhep(nhom, b, a) !== p ? ` Đổi thứ tự thì khác: ${b}·${a} = ${T.tichPhep(nhom, b, a)}.` : ''}` : `Chưa đúng. Phép ${p} một mình không đưa chấm từ vị trí đầu tới vị trí cuối.`); } }, p))), h('p', { 'aria-live': 'polite' }, bao),
      bang([`A·B (${da}/${tong} ô)`, ...P], P.map(x => [h('b', {}, x), ...P.map(y => { const k = co[x + '|' + y]; return k || h('button', { type: 'button', class: 'mp-o', 'aria-label': `Ô ${x}·${y}`, onclick: () => { a = x; b = y; ve(); } }, '?'); })])), h('div', { class: 'hang' }, nut('Điền hết bảng', () => { for (const x of P) for (const y of P) co[x + '|' + y] = T.tichPhep(nhom, x, y); ve(); }), nut('Xoá bảng', () => { co = {}; ve(); })));
    hinh.ve(); };
  o.replaceChildren(than); ve();
}

// Toạ độ của một điểm sau mỗi phép: nhìn từ trên xuống, tách thành đoạn đường theo x và theo y
function toaDo(o) {
  const DAU = [3, 1, 2]; let dau = [...DAU], truoc = [...DAU], phep = T.PHEP_TD[0], lan = 1; const so = v => `(${v.map(x => tron(x)).join(', ')})`, than = h('div', { 'aria-live': 'polite' });
  const sau = () => T.apToaDo(phep.M, truoc);
  const hinh = noiVe(W => { const w = Math.min(W, 560), cot = 74, B = Math.min(380, w - cot), u = B / 10.4, cx = B / 2, cy = B / 2 + 6, H = B + 14, v = truoc, m = sau(), X = x => cx + x * u, Y = y => cy - y * u, id = 'td' + Math.random().toString(36).slice(2, 7);
    const g = s('svg', { viewBox: `0 0 ${w} ${H}`, width: w, height: H, role: 'img', 'aria-label': `Phép ${phep.ten} đưa điểm ${so(v)} tới ${so(m)}` });
    for (let i = -4; i <= 4; i++) g.append(s('line', { x1: X(i), x2: X(i), y1: Y(4.3), y2: Y(-4.3), class: i ? 'pd-luoi' : 'pd-truc' }), s('line', { y1: Y(i), y2: Y(i), x1: X(-4.3), x2: X(4.3), class: i ? 'pd-luoi' : 'pd-truc' }));
    for (const i of [-4, -2, 2, 4]) g.append(s('text', { x: X(i), y: Y(0) + 15, 'text-anchor': 'middle', class: 'pd-so' }, tron(i)), s('text', { x: X(0) - 6, y: Y(i) + 4, 'text-anchor': 'end', class: 'pd-so' }, tron(i)));
    g.append(s('text', { x: X(4.7), y: Y(0) + 5, 'text-anchor': 'middle', class: 'pd-ten' }, 'x'), s('text', { x: X(0), y: Y(4.6) + 2, 'text-anchor': 'middle', class: 'pd-ten' }, 'y'));
    if (phep.ten === 'σ(xz)' || phep.ten === 'σ(yz)') { const ngang = phep.ten === 'σ(xz)'; g.append(s('line', { x1: ngang ? X(-4.3) : X(0), x2: ngang ? X(4.3) : X(0), y1: ngang ? Y(0) : Y(4.3), y2: ngang ? Y(0) : Y(-4.3), style: `stroke:${mau(7)};stroke-width:6;opacity:.3` })); }
    // đoạn x ô rồi đoạn y ô, trước (nét đứt) và sau (nét liền): dời cả hai đoạn theo phần nằm ngang của phép
    const duong = (M, dut) => { const a = T.apToaDo(M, [v[0], 0, 0]), b = T.apToaDo(M, [v[0], v[1], 0]), kieu = c => `stroke:${c};stroke-width:${dut ? 2.5 : 4.5};stroke-linecap:round;${dut ? 'stroke-dasharray:2 6;' : ''}`; g.append(s('line', { x1: X(0), y1: Y(0), x2: X(a[0]), y2: Y(a[1]), style: kieu(mau(1)) }), s('line', { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), style: kieu(mau(2)) })); };
    duong([[1, 0, 0], [0, 1, 0], [0, 0, 1]], true); duong(phep.M, false);
    const trung = v[0] === m[0] && v[1] === m[1], cham = (p, d, nhan) => { const tren = p[1] >= 0; g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 7, style: d ? 'fill:var(--muc);stroke:var(--mat);stroke-width:2' : 'fill:var(--mat);stroke:var(--mo);stroke-width:2.5' })); if (nhan) g.append(s('text', { x: Math.max(34, Math.min(B - 34, X(p[0]))), y: Y(p[1]) + (tren ? -13 : 23), 'text-anchor': 'middle', class: 'pd-nhan' }, nhan)); };
    cham(v, false, trung ? '' : 'trước phép'); cham(m, true, trung ? 'x, y không đổi' : 'sau phép');
    // cột độ cao z
    const zx = B + cot / 2 + 4; g.append(s('line', { x1: zx, x2: zx, y1: Y(4.3), y2: Y(-4.3), class: 'pd-truc' }), s('text', { x: zx, y: Y(4.6) + 2, 'text-anchor': 'middle', class: 'pd-ten' }, 'z'));
    for (const i of [-4, -2, 0, 2, 4]) g.append(s('line', { x1: zx - 4, x2: zx + 4, y1: Y(i), y2: Y(i), class: 'pd-truc' }), s('text', { x: zx - 10, y: Y(i) + 4, 'text-anchor': 'end', class: 'pd-so' }, tron(i)));
    g.append(s('line', { x1: zx, x2: zx, y1: Y(0), y2: Y(m[2]), style: `stroke:${mau(3)};stroke-width:4.5` }), s('circle', { cx: zx, cy: Y(v[2]), r: 7, style: 'fill:var(--mat);stroke:var(--mo);stroke-width:2.5' }), s('circle', { cx: zx, cy: Y(m[2]), r: 7, style: 'fill:var(--muc);stroke:var(--mat);stroke-width:2' }));
    return g; });
  const keo = ['x', 'y', 'z'].map((t, i) => thanh(t, -4, 4, 1, DAU[i], '', v => { dau[i] = v; truoc = [...dau]; lan = 1; ve(); }));
  const lua = h('div', { class: 'pd-lua', role: 'group', 'aria-label': 'Chọn phép' }, T.PHEP_TD.map(p => h('button', { type: 'button', onclick: () => { phep = p; truoc = [...dau]; lan = 1; ve(); } }, p.ten)));
  const ve = () => { const m = sau(); [...lua.children].forEach((b, i) => { const c = T.PHEP_TD[i] === phep; b.setAttribute('aria-pressed', c); b.style.cssText = c ? 'background:var(--mau);color:var(--tren-mau);border-color:var(--mau)' : ''; });
    thay(than, h('p', {}, h('b', {}, `${phep.ten}: (x, y, z) → ${phep.anh}`), h('br'), phep.vi), h('p', {}, `Lần ${lan}: ${so(truoc)} → `, h('b', {}, so(m)), lan > 1 ? `. Tính từ điểm đầu ${so(dau)}, đã làm ${phep.ten} ${lan} lần.` : '.')); hinh.ve(); };
  o.replaceChildren(dk(keo), lua, hinh, luu('Đoạn xanh dương: x ô. Đoạn cam: y ô. Cột bên phải: độ cao z. Chấm rỗng là điểm trước khi làm phép, chấm đặc là điểm sau.'), than, h('div', { class: 'hang' }, nut('Làm thêm một lần nữa', () => { truoc = sau(); lan++; ve(); }), nut('Về điểm đầu', () => { truoc = [...dau]; lan = 1; ve(); })));
  ve();
}

// Trò chơi đoán nhóm điểm
const DO = [['CHFClBr', 'bốn nguyên tử khác nhau quanh C', 'C₁', 'không có yếu tố đối xứng nào ngoài E'], ['SOCl₂', 'chóp tam giác, S ở đỉnh, hai Cl giống nhau', 'Cs', 'chỉ có một mặt gương, chứa S, O và đi giữa hai Cl'], ['H₂O₂', 'dạng gập, không phẳng', 'C₂', 'chỉ có một trục C₂, không có mặt gương'], ['SO₂', 'gấp khúc', 'C₂v', 'có C₂ và hai mặt σv'], ['NH₃', 'chóp tam giác', 'C₃v', 'có C₃ và ba mặt σv, không có trục C₂ vuông góc'], ['POCl₃', 'tứ diện lệch, ba Cl giống nhau', 'C₃v', 'trục C₃ trùng với liên kết P–O, ba mặt σv'], ['XeOF₄', 'chóp vuông, O ở đỉnh', 'C₄v', 'có C₄ và bốn mặt gương chứa trục'], ['trans-N₂F₂', 'phẳng', 'C₂h', 'có C₂ vuông góc với mặt phân tử, σh và i'], ['B(OH)₃', 'phẳng, ba nhóm OH xoay cùng chiều', 'C₃h', 'có C₃ và σh, không có trục C₂ vuông góc'], ['[Co(en)₃]³⁺', 'ba vòng càng như cánh quạt', 'D₃', 'có C₃ và ba C₂ vuông góc, không có mặt gương'], ['C₂H₄', 'phẳng', 'D₂h', 'ba trục C₂ vuông góc từng đôi, có σh'], ['BF₃', 'tam giác phẳng', 'D₃h', 'có C₃, ba C₂ vuông góc và σh'], ['PF₅', 'lưỡng chóp tam giác', 'D₃h', 'có C₃, ba C₂ vuông góc và σh'], ['[PtCl₄]²⁻', 'vuông phẳng', 'D₄h', 'có C₄, bốn C₂ vuông góc và σh'], ['Benzene', 'lục giác đều, phẳng', 'D₆h', 'có C₆, sáu C₂ vuông góc và σh'], ['Allene, CH₂=C=CH₂', 'hai nhóm CH₂ ở hai mặt phẳng vuông góc', 'D₂d', 'trục S₄, hai C₂ vuông góc, hai σd, không có σh'], ['C₂H₆ so le', 'hai nhóm CH₃ lệch nhau 60°', 'D₃d', 'có C₃, ba C₂ vuông góc, ba σd, không có σh'], ['HCN', 'thẳng', 'C∞v', 'phân tử thẳng không có tâm đối xứng'], ['CO₂', 'thẳng', 'D∞h', 'phân tử thẳng có tâm đối xứng'], ['P₄', 'bốn P ở bốn đỉnh tứ diện đều', 'Td', 'đối xứng tứ diện đều'], ['SF₆', 'bát diện đều', 'Oh', 'đối xứng bát diện đều']];
function doNhom(o) {
  const GAN = { 'C₁': ['Cs', 'C₂'], Cs: ['C₁', 'C₂v'], 'C₂': ['C₂v', 'C₂h'], 'C₂v': ['C₂h', 'D₂h'], 'C₃v': ['D₃h', 'C₃h'], 'C₄v': ['D₄h', 'D₂d'], 'C₂h': ['C₂v', 'D₂h'], 'C₃h': ['D₃h', 'C₃v'], 'D₃': ['D₃h', 'D₃d'], 'D₂h': ['D₂d', 'C₂h'], 'D₃h': ['C₃v', 'D₃d'], 'D₄h': ['Oh', 'C₄v'], 'D₆h': ['D₃h', 'D₃d'], 'D₂d': ['D₂h', 'Td'], 'D₃d': ['D₃h', 'D₃'], 'C∞v': ['D∞h', 'C₂v'], 'D∞h': ['C∞v', 'D₂h'], Td: ['C₃v', 'Oh'], Oh: ['D₄h', 'Td'] }, TAT = Object.keys(GAN);
  const tron1 = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let ds, i, dung, dau, gio = null; const dongHo = h('span', { class: 'so' }, '0 s');
  const moDau = () => { clearInterval(gio); o.replaceChildren(h('p', {}, 'Mười phân tử, chọn nhóm điểm cho từng phân tử. Web tính giờ từ lúc bấm bắt đầu.'), nut('Bắt đầu', batDau)); };
  const batDau = () => { ds = tron1(DO).slice(0, 10); i = 0; dung = 0; dau = Date.now(); clearInterval(gio); gio = setInterval(() => { if (!o.isConnected) return clearInterval(gio); dongHo.textContent = tron((Date.now() - dau) / 1000) + ' s'; }, 500); cau(); };
  const cau = () => { const [ten, ta, nhom, vi] = ds[i], lc = new Set([nhom, ...GAN[nhom]]); for (const x of tron1(TAT)) { if (lc.size >= 4) break; lc.add(x); } const kq = h('div', { 'aria-live': 'polite' });
    const lua = h('div', { class: 'pd-lua' }, tron1([...lc]).map(x => h('button', { type: 'button', onclick: e => { lua.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === nhom) b.classList.add('dung'); }); const ok = x === nhom; if (ok) dung++; else e.target.classList.add('sai'); kq.replaceChildren(h('p', {}, h('b', {}, ok ? 'Đúng. ' : `Chưa đúng, đáp án là ${nhom}. `), `${ten}: ${vi}.`), nut(i < 9 ? 'Phân tử tiếp theo' : 'Xem kết quả', () => { i++; i < 10 ? cau() : het(); })); } }, x)));
    o.replaceChildren(h('div', { class: 'mp-so' }, h('span', {}, `Câu ${i + 1}/10`), h('span', {}, `Đúng: ${dung}`), h('span', {}, 'Thời gian: ', dongHo)), h('p', { class: 'mp-to' }, h('b', {}, ten)), h('p', {}, ta.charAt(0).toUpperCase() + ta.slice(1) + '.'), lua, kq); };
  const het = () => { clearInterval(gio); o.replaceChildren(h('p', { class: 'mp-to' }, h('b', {}, `Đúng ${dung}/10 trong ${tron((Date.now() - dau) / 1000)} giây.`)), nut('Chơi lại', batDau)); };
  moDau();
}

// Hạ đối xứng: cây nhóm con và bảng tương quan
async function haDoiXung(o) {
  const B = await bangDT(); let i = 3; const ra = h('div'), ten = k => kiHieu(k);
  const CAY = [['Oh', 210, 24, 'SF₆, M(CO)₆'], ['D4h', 110, 92, 'trans-ML₄X₂'], ['C4v', 110, 160, 'ML₅X'], ['C2v', 210, 228, 'H₂O, cis-ML₄X₂'], ['Td', 430, 92, 'CH₄, SO₄²⁻'], ['C3v', 500, 160, 'NH₃'], ['D3h', 290, 92, 'BF₃, NO₃⁻']];
  const hinh = noiVe(W => { const k = Math.min(1, W / 560), g = s('svg', { viewBox: '0 0 560 256', width: 560 * k, height: 256 * k, role: 'img', 'aria-label': 'Cây nhóm con' }), v = Object.fromEntries(CAY.map(c => [c[0], c])); T.HA.forEach((a, j) => { const p = v[a.tu], q = v[a.den], t = j === i; g.append(s('line', { x1: p[1], y1: p[2] + 16, x2: q[1], y2: q[2] - 18, style: `stroke:${t ? mau(2) : 'var(--mo)'};stroke-width:${t ? 4 : 1.5}` })); });
    CAY.forEach(([n, x, y, vd]) => { const t = T.HA[i].tu === n || T.HA[i].den === n; g.append(s('rect', { x: x - 26, y: y - 16, width: 52, height: 32, rx: 8, style: `fill:var(--mat);stroke:${t ? mau(2) : 'var(--mo)'};stroke-width:${t ? 2.5 : 1.2}` }), s('text', { x, y: y + 5, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:600;fill:var(--muc);stroke:none' }, ten(n)), s('text', { x: x - 32, y: y + 4, 'text-anchor': 'end', style: `font-size:${W < 420 ? 15 : 12}px;fill:var(--mo);stroke:none` }, W < 420 ? '' : vd)); }); return g; });
  const ve = () => { const a = T.HA[i], r = T.haDoiXung(B, a), ir = k => /[xyz](?![²a-z])/.test((k || '').replace(/R[xyz]/g, '')); hinh.ve(); thay(ra, h('p', {}, h('b', {}, `${ten(a.tu)} → ${ten(a.den)}: `), a.vd + '.'),
    bang([`Trong ${ten(a.tu)}`, 'IR', `Trong ${ten(a.den)}`, 'Số vân IR'], r.map(x => [ten(x.nhan), ir(x.ham) ? 'có' : 'không', h('b', {}, x.kq.map(k => ten(k.nhan)).join(' + ')), String(x.kq.filter(k => ir(k.ham)).length)])), luu('Bảng tính trực tiếp từ hai bảng đặc trưng: giữ các phép còn lại trong nhóm con rồi rút gọn. Dòng có IR đổi từ "không" sang có vân là dao động hết bị cấm; dòng tách thành nhiều biểu diễn là vân bị tách.')); };
  o.replaceChildren(dk(chon('Chọn cách hạ đối xứng', T.HA.map((a, j) => [String(j), `${ten(a.tu)} → ${ten(a.den)}`]), String(i), v => { i = +v; ve(); })), hinh, ra); ve();
}

// Bộ đổi đơn vị
function donVi(o) {
  let v = 20000, dv = 'cm'; const ra = h('div', { 'aria-live': 'polite' }), i = h('input', { type: 'text', inputmode: 'decimal', value: '20000', oninput: () => tinh() });
  const tinh = () => { const x = docSo(i.value); if (!(x > 0)) { thay(ra, h('p', { class: 'mo' }, 'Nhập một số dương.')); return; } v = T.HE[dv].ra(x); thay(ra, bang(Object.values(T.HE).map(a => a.ten), [Object.values(T.HE).map(a => khoaHoc4(a.tu(v)))]), h('p', {}, h('b', {}, 'Vùng: '), T.vung(v) + '.'), h('p', { class: 'mo' }, `So với năng lượng nhiệt ở 298 K (207 cm⁻¹): gấp ${khoaHoc(v / 207.1)} lần.`)); };
  const khoaHoc4 = x => x >= 1e6 || x < .001 ? khoaHoc(x, 3) : tron(x, Math.max(0, 4 - Math.ceil(Math.log10(x))));
  o.replaceChildren(dk(h('label', {}, h('span', {}, 'Giá trị'), i), chon('Đơn vị', Object.entries(T.HE).map(([k, a]) => [k, a.ten]), dv, x => { dv = x; tinh(); })), h('div', { class: 'hang' }, [['500', 'nm', '500 nm'], ['2143', 'cm', 'ν(CO) 2143 cm⁻¹'], ['1,751', 'ev', 'Eg của CdSe 1,751 eV'], ['400', 'kj', '400 kJ/mol']].map(([a, b, t]) => nut(t, () => { i.value = a; dv = b; o.querySelector('select').value = b; tinh(); }))), ra); tinh();
}

// Beer–Lambert và ánh sáng lạc
function beer(o) {
  let eps = 2400, c = 2, l = 1, lac = 0, pt = false; const so = h('div', { class: 'mp-so', 'aria-live': 'polite' }), o2 = h('span', { class: 'mp-cuvet' });
  const A = x => eps * x * 1e-4 * l, do1 = x => -Math.log10((10 ** -A(x) + lac / 100) / (1 + lac / 100));
  const hinh = noiVe(W => doThi(W, { x: [0, 10], y: pt ? [0, 100] : [0, 3], tenX: 'c / (10⁻⁴ mol/L)', tenY: pt ? '%T' : 'A', duong: [{ f: x => pt ? 100 * 10 ** -A(x) : A(x), mau: 'var(--mo)', dut: true }, { f: x => pt ? 100 * 10 ** -do1(x) : do1(x), mau: mau(1), day: 2.5 }], diem: [{ x: c, y: pt ? 100 * 10 ** -do1(c) : Math.min(3, do1(c)), mau: mau(2) }] }));
  const ve = () => { hinh.ve(); thay(so, h('span', {}, `A theo định luật = ${tron(A(c), 3)}`), h('span', {}, `A máy ghi = ${tron(do1(c), 3)}`), h('span', {}, `%T = ${tron(100 * 10 ** -do1(c), 1)}`), lac ? h('span', {}, `A lớn nhất máy ghi được = ${tron(-Math.log10(lac / 100 / (1 + lac / 100)), 2)}`) : null, h('span', {}, 'Màu dung dịch: ', o2)); o2.style.background = T.mauTruyenQua(x => A(c) * T.gauss(x, 1e7 / 525, 4000)); };
  o.replaceChildren(h('div', { class: 'pd-thanh' }, doi('Trục tung', [[false, 'A'], [true, '%T']], pt, v => { pt = v; ve(); })), hinh, so, dk(thanh('Nồng độ c', 0, 10, .1, c, ' × 10⁻⁴ mol/L', v => { c = v; ve(); }, 1), thanh('ε', 200, 12000, 100, eps, ' L mol⁻¹ cm⁻¹', v => { eps = v; ve(); }), thanh('Bề dày cuvet l', .1, 5, .1, l, ' cm', v => { l = v; ve(); }, 1), thanh('Ánh sáng lạc', 0, 5, .1, lac, ' %', v => { lac = v; ve(); }, 1)), luu('Chất giả định có một vân ở 525 nm. Nét đứt: định luật Beer–Lambert; nét liền: số máy ghi khi có ánh sáng lạc lọt tới đầu dò.')); ve();
}

// Phân bố Boltzmann
function boltz(o) {
  let T1 = 298, v = 459; const so = h('div', { class: 'mp-so', 'aria-live': 'polite' });
  const hinh = noiVe(W => doThi(W, { cao: 230, x: [50, 1500], y: [0, 1], tenX: 'T / K', tenY: 'N(v = 1) / N(v = 0)', duong: [{ f: x => T.boltzmann(v, x), mau: mau(1), day: 2.5 }], diem: [{ x: T1, y: T.boltzmann(v, T1), mau: mau(2) }] }));
  const cot = noiVe(W => { const q = 1 - T.boltzmann(v, T1), w = Math.min(W, 560), g = s('svg', { viewBox: `0 0 ${w} 150`, width: w, height: 150, role: 'img', 'aria-label': 'Phần trăm phân tử ở mỗi mức dao động' }); for (let n = 0; n < 5; n++) { const p = q * (1 - q) ** n, y = 126 - n * 27; g.append(s('text', { x: 4, y: y + 5, class: 'pd-so' }, `v = ${n}`), s('rect', { x: 48, y: y - 8, width: Math.max(1, p * (w - 150)), height: 16, rx: 3, style: `fill:${mau(1)};stroke:none` }), s('text', { x: 56 + p * (w - 150), y: y + 5, class: 'pd-so' }, (p * 100 >= .01 ? tron(p * 100, p > .1 ? 1 : 2) : khoaHoc(p * 100)) + ' %')); } return g; });
  const tv = thanh('Số sóng của dao động', 20, 4000, 1, v, ' cm⁻¹', x => { v = x; ve(); });
  const ve = () => { hinh.ve(); cot.ve(); thay(so, h('span', {}, `kT/hc = ${tron(T.KT * T1, 1)} cm⁻¹`), h('span', {}, `ΔE/kT = ${tron(v / T.KT / T1, 2)}`), h('span', {}, h('b', {}, `N₁/N₀ = ${khoaHoc(T.boltzmann(v, T1))}`))); };
  o.replaceChildren(h('div', { class: 'hang' }, [[169, '[Hg₂]²⁺: 169'], [459, 'CCl₄: 459'], [2143, 'CO: 2143'], [2886, 'HCl: 2886']].map(([x, t]) => nut(t, () => { v = x; tv.dat(x); ve(); }))), dk(tv, thanh('Nhiệt độ', 50, 1500, 1, T1, ' K', x => { T1 = x; ve(); })), so, hinh, cot, luu('Mô hình dao động điều hoà: các mức cách đều. Các số sóng lấy từ ví dụ trong bài.')); ve();
}

// Dạng vân và độ phân giải
function beRong(o) {
  let kieu = 'g', w = 10, d = 14, khe = 1; const bao = h('p', { 'aria-live': 'polite' });
  const f0 = x => { const f = kieu === 'g' ? T.gauss : T.lorentz; return f(x, -d / 2, w) + f(x, d / 2, w); };
  const nhoe = x => { if (khe < .3) return f0(x); let a = 0, b = 0; for (let i = -12; i <= 12; i++) { const u = i / 12, k = 1 - Math.abs(u) + 1e-9; a += k * f0(x + u * khe); b += k; } return a / b; };
  const hinh = noiVe(W => { const dinh = Math.max(nhoe(0), nhoe(d / 2), nhoe(-d / 2), .2), f = kieu === 'g' ? T.gauss : T.lorentz; return doThi(W, { x: [-60, 60], y: [0, Math.max(1.1, dinh * 1.1)], anY: true, tenX: 'Khoảng cách tới điểm giữa / cm⁻¹', tenY: 'Độ hấp thụ', duong: [{ f: x => f(x, -d / 2, w), mau: mau(3), dut: true, day: 1.5 }, { f: x => f(x, d / 2, w), mau: mau(3), dut: true, day: 1.5 }, { f: nhoe, mau: mau(1), day: 2.5 }] }); });
  const ve = () => { hinh.ve(); let m = 0, t = 0; for (let x = 0; x <= 60; x += .25) { const y = nhoe(x); if (y > m) { m = y; t = x; } } const k = 1 - nhoe(0) / m; bao.textContent = k > .19 ? `Thấy rõ hai vân: chỗ trũng ở giữa sâu ${tron(k * 100)} % so với đỉnh.` : k > .005 && t > .5 ? `Hai vân bắt đầu tách: chỗ trũng chỉ sâu ${tron(k * 100, 1)} %.` : 'Hai vân chập thành một. Đường ghi được không cho biết bên trong có hai vân.'; };
  o.replaceChildren(h('div', { class: 'pd-thanh' }, doi('Dạng vân', [['g', 'Gauss'], ['l', 'Lorentz']], kieu, v => { kieu = v; ve(); })), hinh, bao, dk(thanh('Khoảng cách hai vân', 0, 60, 1, d, ' cm⁻¹', v => { d = v; ve(); }), thanh('Bề rộng mỗi vân', 1, 40, 1, w, ' cm⁻¹', v => { w = v; ve(); }), thanh('Độ rộng phổ của khe', 0, 40, 1, khe, ' cm⁻¹', v => { khe = v; ve(); })), luu('Hai vân giả định, cao bằng nhau (nét đứt). Nét liền là đường máy ghi, đã làm nhoè bằng hàm khe tam giác. Bề rộng là bề rộng ở nửa chiều cao.')); ve();
}

// Phổ vạch của nguyên tử H
function vachH(o) {
  let n1 = 2; const ra = h('div'), R = 109677.58;
  const ds = () => Array.from({ length: 8 }, (_, i) => { const n2 = n1 + 1 + i, v = R * (1 / n1 ** 2 - 1 / n2 ** 2); return { n2, v, l: 1e7 / v }; });
  const mauL = l => DAI.filter(d => d[0] <= l).at(-1)[1];
  const hinh = noiVe(W => { const a = ds(), gh = 1e7 / (R / n1 ** 2), x1 = a[0].l * 1.06, x0 = gh * .97; return doThi(W, { cao: 150, tren: 24, x: [x0, x1], y: [0, 1], anY: true, dai: 'nm', tenX: 'Bước sóng trong chân không / nm', tenY: '', them: (X, Y, g) => { let cu = 1e9; a.forEach(q => { const nk = q.l > 380 && q.l < 750; g.append(s('line', { x1: X(q.l), x2: X(q.l), y1: 26, y2: Y(0), style: `stroke:${nk ? mauL(q.l) : 'var(--muc)'};stroke-width:3` })); if (cu - X(q.l) > 34) { g.append(s('text', { x: X(q.l), y: 20, 'text-anchor': 'middle', class: 'pd-nhan' }, tron(q.l, 0))); cu = X(q.l); } }); g.append(s('line', { x1: X(gh), x2: X(gh), y1: 26, y2: Y(0), style: 'stroke:var(--mo);stroke-width:1;stroke-dasharray:3 3' })); } }); });
  const ve = () => { hinh.ve(); thay(ra, bang(['Chuyển mức', 'ν̃ (cm⁻¹)', 'λ (nm)'], ds().slice(0, 5).map(q => [`${q.n2} → ${n1}`, tron(q.v), tron(q.l, 1)]))); };
  o.replaceChildren(dk(chon('Mức dưới', [['1', 'n = 1 (dãy Lyman)'], ['2', 'n = 2 (dãy Balmer)'], ['3', 'n = 3 (dãy Paschen)']], '2', v => { n1 = +v; ve(); })), hinh, ra, luu('Tính từ công thức Rydberg với R(H) = 109 677,58 cm⁻¹. Nét đứt là giới hạn của dãy. Chiều cao vạch không biểu diễn cường độ.')); ve();
}

// Lò xo: k, μ, ν̃
function loXo(o) {
  let X = '¹H', Y = '³⁵Cl', k = 515.74, chay = false; const so = h('div', { class: 'mp-so', 'aria-live': 'polite' }), cho = h('div', { class: 'pd-khung' });
  const g = s('svg', { viewBox: '0 0 560 110', role: 'img', 'aria-label': 'Hai nguyên tử nối bằng lò xo' }); cho.append(g); const c1 = s('circle', { cy: 50 }), c2 = s('circle', { cy: 50 }), lx = s('path', { style: 'fill:none;stroke:var(--mo);stroke-width:2.5' }), t1 = s('text', { y: 103, 'text-anchor': 'middle', class: 'pd-nhan', style: 'font-size:16px' }), t2 = s('text', { y: 103, 'text-anchor': 'middle', class: 'pd-nhan', style: 'font-size:16px' }); g.append(lx, c1, c2, t1, t2);
  const khung = t => { const a = T.KL[X], b = T.KL[Y], A = 46 * Math.cos(t), x1 = 170 - A * b / (a + b), x2 = 390 + A * a / (a + b), r = m => 10 + 4.6 * Math.cbrt(m); let p = `M${x1} 50`; const n = 18; for (let i = 1; i < n; i++) p += `L${x1 + (x2 - x1) * i / n} ${50 + (i % 2 ? 11 : -11)}`; lx.setAttribute('d', p + `L${x2} 50`); [[c1, t1, x1, a, 1, X], [c2, t2, x2, b, 2, Y]].forEach(([c, tx, x, m, i, n]) => { c.setAttribute('cx', x); c.setAttribute('r', r(m)); c.setAttribute('style', `fill:${mau(i)};stroke:var(--mat);stroke-width:2`); tx.setAttribute('x', x); tx.textContent = n; }); };
  let t0 = 0, pha = 0; const chayAnh = ts => { if (!chay || !o.isConnected) return; if (t0) pha += (ts - t0) / 1000 * T.soSong(k, T.muy(T.KL[X], T.KL[Y])) / 1000 * 3.2; t0 = ts; khung(pha); requestAnimationFrame(chayAnh); };
  const nc = nut('Cho dao động', () => { chay = !chay; nc.textContent = chay ? 'Dừng' : 'Cho dao động'; t0 = 0; if (chay) requestAnimationFrame(chayAnh); });
  const hinh = noiVe(W => doThi(W, { x: [0, 34], y: [0, 4500], tenX: '√(k/μ), k tính bằng N/m, μ bằng u', tenY: 'ν̃ / cm⁻¹', duong: [{ p: [[0, 0], [34.5, 130.28 * 34.5]], mau: 'var(--mo)' }], diem: [...Object.entries(T.PT2).map(([t, q]) => ({ x: Math.sqrt(q[2] / T.muy(T.KL[q[3]], T.KL[q[4]])), y: q[0], mau: mau(1), nhan: t, ...(t === 'HI' || t === 'HBr' ? { neo: 'start', dx: 9, dy: 12 } : t === 'N₂' ? { neo: 'end', dx: -1, dy: -9 } : { neo: 'end', dx: -8, dy: 0 }), r: 4.5 })), { x: Math.sqrt(k / T.muy(T.KL[X], T.KL[Y])), y: T.soSong(k, T.muy(T.KL[X], T.KL[Y])), mau: mau(2), r: 7 }] }));
  const tk = thanh('Hằng số lực k', 100, 2500, 1, k, ' N/m', v => { k = v; ve(); }), ca = chon('Nguyên tử 1', Object.keys(T.KL), X, v => { X = v; ve(); }), cb = chon('Nguyên tử 2', Object.keys(T.KL), Y, v => { Y = v; ve(); });
  const ve = () => { khung(pha); hinh.ve(); const m = T.muy(T.KL[X], T.KL[Y]); thay(so, h('span', {}, `μ = ${tron(m, 4)} u`), h('span', {}, h('b', {}, `ν̃ = ${tron(T.soSong(k, m))} cm⁻¹`)), h('span', {}, `Nguyên tử 1 đi ${tron(100 * T.KL[Y] / (T.KL[X] + T.KL[Y]), 1)} % biên độ`)); };
  o.replaceChildren(h('div', { class: 'hang' }, ['HF', 'HCl', 'HI', 'CO', 'N₂', 'O₂'].map(t => nut(t, () => { [, , k, X, Y] = T.PT2[t]; tk.dat(k); ca.querySelector('select').value = X; cb.querySelector('select').value = Y; ve(); }))), cho, h('div', { class: 'hang' }, nc), dk(ca, cb, tk), so, hinh, luu('Chấm xanh: tám phân tử của Bảng 1 (Harris & Bertolucci, Bảng 3-3), trục tung là ωₑ. Chấm cam: cặp nguyên tử đang chọn. Chuyển động được làm chậm lại cỡ 10¹⁴ lần, biên độ phóng to.')); ve();
}

// Giếng Morse và các mức
function morse(o) {
  let ten = 'HCl', v = 1; const so = h('div', { class: 'mp-so', 'aria-live': 'polite' });
  const E = n => { const [w, x] = T.PT2[ten]; return w * (n + .5) - x * (n + .5) ** 2; };
  const hinh = noiVe(W => { const [w, x] = T.PT2[ten], De = w * w / (4 * x), nm = Math.floor(w / (2 * x) - .5), V = u => De * (1 - Math.exp(-u)) ** 2, a = -Math.log(2.06), b = 4.6, duong = []; for (let n = 0; n <= nm; n++) { const q = Math.sqrt(E(n) / De), u1 = -Math.log(1 + q), u2 = -Math.log(1 - q); duong.push({ p: [[u1, E(n)], [Math.min(b, u2), E(n)]], mau: n === v ? mau(2) : mau(3), day: n === v || n === 0 ? 2.4 : 1 }); }
    return doThi(W, { cao: 320, trai: 62, x: [a, b], y: [0, De * 1.12], tenX: W < 460 ? 'a(r − rₑ), độ dãn của liên kết' : 'a(r − rₑ), độ dãn của liên kết (không thứ nguyên)', tenY: 'E/hc / cm⁻¹', duong: [{ f: u => De * u * u, mau: 'var(--mo)', dut: true, day: 1.5 }, ...duong, { f: V, mau: mau(1), day: 2.5 }, { p: [[a, De], [b, De]], mau: 'var(--mo)', dut: true, day: 1 }], them: (X, Y, g) => { const x = X(0); g.append(s('line', { x1: x, x2: x, y1: Y(E(0)), y2: Y(E(v)) + 6, style: `stroke:${mau(2)};stroke-width:2.5` }), s('path', { d: `M${x - 5} ${Y(E(v)) + 8}L${x} ${Y(E(v))}L${x + 5} ${Y(E(v)) + 8}Z`, style: `fill:${mau(2)};stroke:none` }), s('text', { x: X(b) - 4, y: Y(De) - 6, 'text-anchor': 'end', class: 'pd-nhan' }, `Dₑ ≈ ${tron(De)} cm⁻¹`)); } }); });
  const tv = thanh('Chuyển mức từ v = 0 lên v', 1, 6, 1, v, '', x => { v = x; ve(); });
  const ve = () => { hinh.ve(); const [w, x] = T.PT2[ten], d = E(v) - E(0), c = E(1) - E(0); thay(so, h('span', {}, h('b', {}, `ν̃(0 → ${v}) = ${tron(d, 1)} cm⁻¹`)), v > 1 ? h('span', {}, `${v} × vân cơ bản = ${tron(v * c, 1)} cm⁻¹, lệch ${tron(v * c - d, 1)}`) : h('span', {}, `Nếu điều hoà: ωₑ = ${tron(w, 1)} cm⁻¹, lệch ${tron(w - d, 1)}`), h('span', {}, `Khoảng cách hai mức ${v - 1} và ${v}: ${tron(E(v) - E(v - 1), 1)} cm⁻¹`)); };
  o.replaceChildren(dk(chon('Phân tử', Object.keys(T.PT2), ten, x => { ten = x; ve(); }), tv), hinh, so, luu('ωₑ và ωₑxₑ lấy từ Bảng 1. Dₑ ước lượng theo hàm Morse, Dₑ = ωₑ² : 4ωₑxₑ, thường cao hơn giá trị thực nghiệm. Nét đứt cong: giếng điều hoà cùng ωₑ.')); ve();
}

// Giao thoa đồ và biến đổi Fourier
function fourier(o) {
  let d = 4, D = .5; const so = h('div', { class: 'mp-so', 'aria-live': 'polite' }), N = 2000, sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x), S = v => .5 * (sinc(2 * D * (v - N + d / 2)) + sinc(2 * D * (v - N - d / 2)));
  const a = noiVe(W => { const e = x => Math.abs(Math.cos(Math.PI * d * x)), p = []; for (let i = 0; i <= 500; i++) p.push([i / 500 * D, e(i / 500 * D)]); return doThi(W, { cao: 190, x: [0, 2], y: [-1.1, 1.1], anY: true, tenX: 'Hiệu quang lộ δ / cm', tenY: 'Giao thoa đồ', vung: [{ p: [...p, ...p.slice().reverse().map(([x, y]) => [x, -y])], mau: mau(1), mo: .45 }], doc: [{ x: D, nhan: `gương dừng: δmax = ${tron(D, 2)} cm` }] }); });
  const b = noiVe(W => doThi(W, { cao: 230, x: [N + 15, N - 15], y: [-.3, 1.1], anY: true, tenX: 'Số sóng ν̃ / cm⁻¹', tenY: 'Phổ sau biến đổi Fourier', duong: [{ f: S, mau: mau(2), day: 2.5 }], doc: d ? [{ x: N + d / 2, mau: 'var(--mo)' }, { x: N - d / 2, mau: 'var(--mo)' }] : [] }));
  const ve = () => { a.ve(); b.ve(); const r = 1 / D; thay(so, h('span', {}, `Độ phân giải 1/δmax = ${tron(r, 2)} cm⁻¹`), h('span', {}, `Gương đi ${tron(D * 5, 2)} mm`), h('span', {}, h('b', {}, d >= r * .999 ? 'Hai vạch tách được' : 'Hai vạch chưa tách rõ'))); };
  o.replaceChildren(a, b, so, dk(thanh('Hai vạch cách nhau', .5, 12, .5, d, ' cm⁻¹', v => { d = v; ve(); }, 1), thanh('Hiệu quang lộ lớn nhất δmax', .05, 2, .05, D, ' cm', v => { D = v; ve(); }, 2)), luu('Hai vạch giả định, mảnh và mạnh như nhau, quanh 2000 cm⁻¹. Sóng cosin dao động 2000 lần mỗi cm nên trên hình hoà thành mảng; chỗ thắt của mảng là nơi hai sóng ngược pha. Các gợn phụ quanh vạch sinh ra vì giao thoa đồ bị cắt ở δmax.')); ve();
}

// Từ cấu trúc đến số vân ν(CO)
function soVanCO(o) {
  let ten = 'M(CO)₆', k = 1650, ki = 25, rong = 8, lo = false; const than = h('div'), bao = h('div', { 'aria-live': 'polite' });
  const cau = noiVe(W => { const c = T.CO[ten], w = Math.min(W, 300), g = s('svg', { viewBox: '0 0 300 210', width: w, height: w * .7, role: 'img', 'aria-label': 'Cấu trúc ' + ten }), P = ([x, y, z]) => [150 + (x * .92 - y * .55) * 84, 105 - z * 80 + (x * .28 + y * .42) * 62], td = c.nhom === 'Td', q = v => td ? [(v[0] + v[1]) * .75, (v[0] - v[1]) * .75, v[2]] : v; [...c.co.map(v => [v, 'CO', 1]), ...(c.L || []).map(v => [v, 'L', 3])].sort((a, b) => a[0][1] - b[0][1]).forEach(([v, t, m]) => { const [x, y] = P(q(v)); g.append(s('line', { x1: 150, y1: 105, x2: x, y2: y, style: 'stroke:var(--mo);stroke-width:2' }), s('circle', { cx: x, cy: y, r: 15, style: `fill:var(--mat);stroke:${mau(m)};stroke-width:2.5` }), s('text', { x, y: y + 4.5, 'text-anchor': 'middle', style: 'font-size:12.5px;font-weight:600;fill:var(--muc);stroke:none' }, t)); }); g.append(s('circle', { cx: 150, cy: 105, r: 14, style: 'fill:var(--muc);stroke:none' }), s('text', { x: 150, y: 110, 'text-anchor': 'middle', style: 'font-size:13px;font-weight:700;fill:var(--mat);stroke:none' }, 'M')); return g; });
  const pho = noiVe(W => { const v = T.vanCO(ten, k, ki), mx = Math.max(...v.map(x => x.i)); return doThi(W, { cao: 230, x: [2250, 1700], y: [0, 105], tenX: 'Số sóng ν̃ / cm⁻¹', tenY: '%T', duong: [{ f: x => 100 * 10 ** -v.reduce((t, a) => t + a.i / mx * T.gauss(x, a.v, rong), 0), mau: mau(1), day: 2 }], doc: [{ x: 2143, mau: 'var(--mo)', nhan: 'CO tự do' }] }); });
  const mo = doan => { const c = T.CO[ten], v = T.vanCO(ten, k, ki), mx = Math.max(...v.map(x => x.i)); lo = true; bao.replaceChildren(h('p', {}, doan === undefined ? '' : h('b', {}, doan === c.ir ? 'Đúng. ' : `Chưa đúng, lí thuyết nhóm cho ${c.ir} vân. `), `Nhóm ${c.nhom}, Γ(CO) = ${c.gamma}: ${c.ir} vân IR, ${c.ra} vạch Raman.`), bang(['ν̃ (cm⁻¹)', 'Số dao động trùng nhau', 'Cường độ IR so với vân mạnh nhất'], v.map(a => [tron(a.v), String(a.bac), a.i < 1e-6 ? 'cấm trong IR' : tron(100 * a.i / mx, 1) + ' %']))); phan.hidden = false; pho.ve(); };
  const phan = h('div', { hidden: true }, pho, dk(thanh('Hằng số lực k(C–O)', 1400, 1860, 5, k, ' N/m', x => { k = x; mo(); }), thanh('Bề rộng vân', 2, 30, 1, rong, ' cm⁻¹', x => { rong = x; pho.ve(); })), luu('Phổ mô phỏng theo mô hình trường lực đơn giản kiểu Cotton–Kraihanzel: mỗi CO là một lò xo, hai CO đối nhau tương tác mạnh gấp đôi hai CO kề nhau. Hằng số lực và hằng số tương tác (25 và 50 N/m) là giả định. Kéo k xuống tương ứng với kim loại giàu electron hơn, cho nhận ngược π mạnh hơn.'));
  const hoi = h('div'); const ve = () => { lo = false; bao.replaceChildren(); phan.hidden = true; cau.ve(); hoi.replaceChildren(h('p', {}, h('b', {}, `${ten} có bao nhiêu vân ν(CO) trong phổ IR?`)), h('div', { class: 'pd-lua' }, [1, 2, 3, 4].map(n => h('button', { type: 'button', onclick: () => mo(n) }, String(n))))); };
  o.replaceChildren(dk(chon('Cấu trúc', Object.keys(T.CO), ten, x => { ten = x; ve(); })), cau, hoi, bao, phan, than); ve();
}
export const MP1 = { 'toa-do': toaDo, 'nhan-phep': nhanPhep, 'do-nhom': doNhom, 'ha-doi-xung': haDoiXung, 'don-vi': donVi, beer, boltzmann: boltz, 'be-rong': beRong, 'vach-h': vachH, 'lo-xo': loXo, morse, fourier, 'so-van-co': soVanCO };
