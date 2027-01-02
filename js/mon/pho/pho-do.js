// Trình xem phổ IR, Raman, UV-Vis đặt trong bài: [[mo-phong: pho-do-<tên bộ> | …]]. Số liệu: pho-do-so-lieu.js; phần tính: pho-do-tinh.js.
import { h } from '../../dom.js';
import { BO } from './pho-do-so-lieu.js';
import { cacVan, hamPho } from './pho-do-tinh.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (the, tt = {}, ...con) => { const e = document.createElementNS(NS, the); for (const [k, v] of Object.entries(tt)) if (v !== null && v !== undefined) e.setAttribute(k, v); e.append(...con.filter(x => x !== null && x !== undefined)); return e; };
const tron = (x, n = 0) => { const [a, b] = Math.abs(x).toFixed(n).split('.'); return (x < 0 && +x.toFixed(n) ? '−' : '') + (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, ' ') : a) + (b ? ',' + b : ''); };
function vach(a, b, n) { const d = Math.abs(b - a) / n, m = 10 ** Math.floor(Math.log10(d)), k = [1, 2, 2.5, 5, 10].find(x => x * m >= d) * m, ra = []; for (let x = Math.ceil(Math.min(a, b) / k) * k; x <= Math.max(a, b) + 1e-9; x += k) ra.push(x); return ra; }
const DAI = [[380, '#7a3fc0'], [450, '#3f6fd8'], [490, '#3a9e5c'], [560, '#efd24a'], [590, '#e88c2e'], [630, '#d0323f'], [750, null]];

function dung(cho, ten) {
  const bo = BO[ten]; if (!bo) throw new Error('Không có bộ phổ ' + ten);
  const quang = bo.loai === 'uv' || bo.loai === 'bo', loaiCua = p => p.loai || bo.loai, coIR = bo.pho.some(p => loaiCua(p) === 'ir');
  const tt = { hien: new Set(bo.hien || bo.pho.map((_, i) => i)), xep: !!bo.xep, nm: !!bo.nmTruc, T: coIR, rong: bo.rong, nhiet: bo.nhiet?.[2] ?? 298, c: bo.nongDo?.[2], nhan: true, vung: null, tro: null, do: null };
  const khung = h('div', { class: 'pd-khung' }), doc = h('p', { class: 'pd-doc' }), chu = h('div', { class: 'pd-chu' }), oDo = h('div', { 'aria-live': 'polite' });
  const uid = 'pd' + Math.random().toString(36).slice(2, 8);
  let H = null; // hình học của lần vẽ gần nhất

  const nutDoi = (ten, cac, lay, dat) => h('div', { class: 'pd-nhom', role: 'group', 'aria-label': ten }, cac.map(([v, t]) => { const b = h('button', { type: 'button', onclick: () => { dat(v); ve(); } }, t); b._v = () => lay() === v; nut.push(b); return b; }));
  const nut = [];
  const thanh = (nhan, min, max, buoc, v, dv, dat, n = 0) => { const o = h('output', {}, tron(v, n) + dv); return h('label', {}, h('span', {}, nhan + ': ', o), h('input', { type: 'range', 'aria-label': nhan.textContent ?? nhan, min, max, step: buoc, value: v, oninput: e => { o.textContent = tron(+e.target.value, n) + dv; dat(+e.target.value); ve(); } })); };
  const kr = bo.khoangRong || [1000, 6000];

  const truc = () => tt.vung || bo.truc, sangX = v => tt.nm ? 1e7 / v : v;
  const phong = k => { const [a, b] = truc().map(sangX), t = tt.tro === null ? (a + b) / 2 : sangX(tt.tro), [A, B] = bo.truc.map(sangX), lo = Math.min(A, B), hi = Math.max(A, B), r = Math.min(hi - lo, Math.abs(b - a) * k);
    if (r < (hi - lo) / 60) return; let u = Math.max(lo, Math.min(hi - r, t - r * ((t - Math.min(a, b)) / Math.abs(b - a)))); const w = [u, u + r]; if (a > b) w.reverse(); tt.vung = r > (hi - lo) * .995 ? null : w.map(sangX); ve(); };

  function ve() {
    nut.forEach(b => b.setAttribute('aria-pressed', b._v()));
    const W = Math.max(280, khung.clientWidth || 600), LE = { t: 10, p: 12, d: 46, tr: bo.epsilon ? 50 : coIR ? 40 : 26 };
    const ds = tt.do !== null ? [tt.do] : bo.pho.map((_, i) => i).filter(i => tt.hien.has(i));
    const lan = tt.xep && ds.length > 1 ? ds.map(i => [i]) : [ds], cao = lan.length > 1 ? 146 : 250, kc = 16, caoHet = LE.t + lan.length * cao + (lan.length - 1) * kc + LE.d;
    const [x0, x1] = truc().map(sangX), X = v => LE.tr + (sangX(v) - x0) / (x1 - x0) * (W - LE.tr - LE.p), nguoc = px => { const u = x0 + (px - LE.tr) / (W - LE.tr - LE.p) * (x1 - x0); return tt.nm ? 1e7 / u : u; };
    const g = s('svg', { viewBox: `0 0 ${W} ${caoHet}`, width: W, height: caoHet, role: 'img', tabindex: '0', 'aria-label': (tt.do !== null ? 'Phổ bí ẩn' : 'Phổ của ' + ds.map(i => bo.pho[i].ten).join('; ')) + '. Dùng phím mũi tên trái, phải để dời vạch đọc.' });
    g.append(s('defs', {}, s('clipPath', { id: uid }, s('rect', { x: LE.tr, y: 0, width: W - LE.tr - LE.p, height: caoHet }))));
    const yDay = LE.t + lan.length * cao + (lan.length - 1) * kc, ham = {};
    // dải màu khả kiến nằm trên trục hoành
    if (quang) DAI.slice(0, -1).forEach(([l, m], k) => { let a = X(1e7 / l), b = X(1e7 / DAI[k + 1][0]); [a, b] = [Math.max(LE.tr, Math.min(a, b)), Math.min(W - LE.p, Math.max(a, b))]; if (b > a) g.append(s('rect', { x: a, y: yDay + 1, width: b - a, height: 6, style: `fill:${m};stroke:none` })); });
    lan.forEach((nhom, k) => {
      const y0 = LE.t + k * (cao + kc), y1 = y0 + cao, ir = tt.T && nhom.every(i => loaiCua(bo.pho[i]) === 'ir');
      const du = nhom.map(i => { const van = cacVan(bo, bo.pho[i], tt.nhiet), f0 = hamPho(bo, van, tt.rong); let m = 0; const N = Math.max(900, (W | 0) * 2), A = bo.truc[0], B = bo.truc[1]; for (let j = 0; j <= N; j++) m = Math.max(m, f0(A + (B - A) * j / N)); for (const a of van) m = Math.max(m, f0(a.v)); return { i, van, f0, m }; });
      const mx = bo.epsilon ? null : Math.max(...du.map(d => d.m), 1e-9), nd = tt.c * 1e-4, pt = bo.nongDo && tt.T2;
      const tran = bo.nongDo ? (pt ? 100 : 5) : 1, dau = lan.length > 1 && !ir ? 42 : 30, cuoi = ir ? 26 : 2;
      const Yv = t => y1 - cuoi - t * (cao - dau - cuoi);
      // giá trị vẽ (0–1)
      du.forEach(d => { const a = bo.nongDo ? x => d.f0(x) * nd : x => d.f0(x) / mx; d.a = a; d.t = ir ? x => 10 ** -a(x) : pt ? x => 10 ** -a(x) : x => a(x) / tran; ham[d.i] = { a, ir, pt }; });
      g.append(s('line', { x1: LE.tr, x2: W - LE.p, y1: y1, y2: y1, class: 'pd-truc' }));
      (ir || pt ? [0, .5, 1] : bo.nongDo ? [0, .2, .4, .6, .8, 1] : []).forEach(t => { g.append(s('line', { x1: LE.tr, x2: W - LE.p, y1: Yv(t), y2: Yv(t), class: 'pd-luoi' }), s('text', { x: LE.tr - 6, y: Yv(t) + 4, 'text-anchor': 'end', class: 'pd-so' }, ir || pt ? tron(t * 100) : tron(t * tran))); });
      const hep = lan.length > 1 && W < 460, tenY = ir || pt ? '%T' : bo.nongDo ? 'A' : loaiCua(bo.pho[nhom[0] ?? 0]) === 'raman' ? (hep ? 'I' : 'Cường độ tán xạ') : hep ? 'A' : 'Độ hấp thụ';
      g.append(s('text', { x: LE.tr + 2, y: y0 + 10, class: 'pd-so' }, tenY));
      if (lan.length > 1) g.append(s('circle', { cx: W - LE.p - 6, cy: y0 + 6, r: 5, style: `fill:var(--pd${nhom[0] + 1});stroke:none` }), s('text', { x: W - LE.p - 16, y: y0 + 10, 'text-anchor': 'end', class: 'pd-ten' }, bo.pho[nhom[0]].ten));
      const ve1 = s('g', { 'clip-path': `url(#${uid})` }), daDat = [];
      du.forEach(d => {
        const pts = []; for (let px = LE.tr; px <= W - LE.p + .01; px += .5) pts.push(px);
        for (const a of d.van) { const px = X(a.v); if (px > LE.tr && px < W - LE.p) pts.push(px); } pts.sort((a, b) => a - b);
        ve1.append(s('path', { d: 'M' + pts.map(px => px.toFixed(1) + ' ' + Yv(Math.min(1.08, d.t(nguoc(px)))).toFixed(1)).join('L'), style: `fill:none;stroke:${tt.do !== null ? 'var(--muc)' : `var(--pd${d.i + 1})`};stroke-width:2;stroke-linejoin:round` }));
      });
      g.append(ve1);
      if (tt.nhan && bo.loai !== 'bo') du.flatMap(d => d.van.map(a => ({ a, d }))).sort((p, q) => q.a.i - p.a.i).forEach(({ a, d }) => {
        const px = X(a.v); if (px < LE.tr + 4 || px > W - LE.p - 4) return;
        const t = bo.tinh === 'hcl' ? a.nhan : tt.nm ? tron(1e7 / a.v) : tron(a.v), r = t.length * 3.6 + 3, y = Yv(Math.min(1.08, d.t(a.v))) + (ir || pt ? 15 : -7);
        const xuong = ir || pt, vuong = x => daDat.some(q => Math.abs(q.x - x) < q.r + r && Math.abs(q.y - y) < 13) || du.some(e => { for (let u = x - r + 2; u <= x + r - 2; u += 1) { const yy = Yv(Math.min(1.08, e.t(nguoc(u)))); if (xuong ? yy > y - 9 : yy < y + 1) return true; } return false; });
        const x = [0, r * .7, -r * .7].map(k => Math.min(W - LE.p - r + 2, Math.max(LE.tr + r, px + k))).find(x => !vuong(x)); if (x === undefined) return; daDat.push({ x, y, r });
        g.append(s('text', { x, y, 'text-anchor': 'middle', class: 'pd-nhan' }, t));
      });
    });
    vach(x0, x1, W < 460 ? 4 : 8).forEach(u => { const px = LE.tr + (u - x0) / (x1 - x0) * (W - LE.tr - LE.p); g.append(s('line', { x1: px, x2: px, y1: yDay, y2: yDay + 9, class: 'pd-truc' }), s('text', { x: Math.min(px, W - (Math.abs(u) >= 1e4 ? 23 : 18)), y: yDay + 22, 'text-anchor': 'middle', class: 'pd-so' }, tron(u, Math.abs(x1 - x0) < 8 ? 1 : 0))); });
    g.append(s('text', { x: (LE.tr + W - LE.p) / 2, y: yDay + 40, 'text-anchor': 'middle', class: 'pd-so' }, tt.nm ? 'Bước sóng λ / nm' : bo.loai === 'raman' ? 'Độ dịch Raman / cm⁻¹' : 'Số sóng ν̃ / cm⁻¹'));
    const vd = s('line', { y1: LE.t, y2: yDay, class: 'pd-vach' }), chon = s('rect', { y: LE.t, height: yDay - LE.t, class: 'pd-chon', width: 0 }); g.append(chon, vd);
    H = { X, nguoc, LE, W, vd, ham, ds };
    const viTri = e => { const r = g.getBoundingClientRect(); return Math.max(LE.tr, Math.min(W - LE.p, (e.clientX - r.left) * W / r.width)); };
    let keo = null;
    g.addEventListener('pointerdown', e => { tt.tro = nguoc(viTri(e)); docSo(); if (e.pointerType === 'mouse') { keo = viTri(e); g.setPointerCapture(e.pointerId); } });
    g.addEventListener('pointermove', e => { const p = viTri(e); tt.tro = nguoc(p); docSo(); if (keo !== null) { chon.setAttribute('x', Math.min(p, keo)); chon.setAttribute('width', Math.abs(p - keo)); } });
    g.addEventListener('pointerup', e => { const p = viTri(e); if (keo !== null && Math.abs(p - keo) > 12) { const [a, b] = [Math.min(p, keo), Math.max(p, keo)]; if (b - a > (W - LE.tr - LE.p) / 60) tt.vung = [nguoc(a), nguoc(b)]; keo = null; ve(); } else { keo = null; chon.setAttribute('width', 0); } });
    g.addEventListener('pointercancel', () => { keo = null; chon.setAttribute('width', 0); });
    g.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); const p = tt.tro === null ? W / 2 : X(tt.tro); tt.tro = nguoc(Math.max(LE.tr, Math.min(W - LE.p, p + d * (e.shiftKey ? 20 : 3)))); docSo(); });
    const coFocus = khung.contains(document.activeElement); khung.replaceChildren(g); if (coFocus) g.focus({ preventScroll: true }); docSo(); veChu();
  }

  function docSo() {
    if (tt.tro === null) { H.vd.style.display = 'none'; doc.textContent = 'Rê chuột hoặc chạm vào phổ để đọc số. Kéo ngang bằng chuột để phóng to một vùng.'; return; }
    const v = tt.tro, px = H.X(v), trong = px >= H.LE.tr - 1 && px <= H.W - H.LE.p + 1; H.vd.style.display = trong ? '' : 'none'; H.vd.setAttribute('x1', px); H.vd.setAttribute('x2', px);
    const phan = [`ν̃ = ${tron(v, Math.abs(bo.truc[0] - bo.truc[1]) < 600 ? 1 : 0)} cm⁻¹`];
    if (bo.loai !== 'raman' && v > 0) phan.push(v > 9000 ? `λ = ${tron(1e7 / v)} nm` : `λ = ${tron(1e4 / v, 2)} µm`, `E = ${tron(v * .011963, v > 9000 ? 0 : 1)} kJ/mol`);
    if (bo.nongDo) { const a = H.ham[0].a(v); phan.push(`A = ${tron(a, 3)}`, `%T = ${tron(100 * 10 ** -a, 1)}`); }
    let gan = null; if (tt.do === null) for (const i of H.ds) for (const a of cacVan(bo, bo.pho[i], tt.nhiet)) { const d = Math.abs(H.X(a.v) - px); if (d < 14 && (!gan || d < gan.d)) gan = { d, a, i }; }
    doc.replaceChildren(phan.join('  ·  '), gan ? h('span', {}, h('br'), h('i', { class: 'pd-cham', style: `background:var(--pd${gan.i + 1})` }), `${bo.pho[gan.i].ten}: ${tron(gan.a.v)} cm⁻¹, ${gan.a.nhan}`) : '');
  }

  function veChu() {
    if (tt.do !== null || bo.pho.length < 2) { chu.replaceChildren(tt.do === null ? h('span', { class: 'pd-mot' }, h('i', { class: 'pd-cham', style: 'background:var(--pd1)' }), bo.pho[0].ten) : ''); return; }
    if (chu.childElementCount === bo.pho.length && chu.querySelector('input')) return;
    chu.replaceChildren(...bo.pho.map((p, i) => h('label', {}, h('input', { type: 'checkbox', checked: tt.hien.has(i), onchange: e => { e.target.checked ? tt.hien.add(i) : tt.hien.delete(i); if (!tt.hien.size) { tt.hien.add(i); e.target.checked = true; } ve(); } }), h('i', { class: 'pd-cham', style: `background:var(--pd${i + 1})` }), p.ten)));
  }

  function doPho() {
    let i; do i = Math.floor(Math.random() * bo.pho.length); while (i === doPho.truoc && bo.pho.length > 1); doPho.truoc = i;
    tt.do = i; tt.tro = null; bang.hidden = true; ve();
    const ketThuc = () => { tt.do = null; bang.hidden = false; oDo.replaceChildren(); ve(); };
    const lua = h('div', { class: 'pd-lua' }, bo.pho.map((p, j) => h('button', { type: 'button', onclick: () => {
      lua.querySelectorAll('button').forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add('dung'); else if (k === j) b.classList.add('sai'); });
      kq.replaceChildren(h('b', {}, j === i ? 'Đúng. ' : 'Chưa đúng. '), `Đây là ${bo.pho[i].ten}: ` + cacVan(bo, bo.pho[i], tt.nhiet).map(a => `${tron(a.v)} cm⁻¹ (${a.nhan})`).join('; ') + '. ', h('button', { type: 'button', onclick: doPho }, 'Phổ khác'), ' ', h('button', { type: 'button', onclick: ketThuc }, 'Thôi đố'));
    } }, p.ten))), kq = h('p', {});
    oDo.replaceChildren(h('p', {}, h('b', {}, 'Phổ này là của chất nào?')), lua, kq);
  }

  const bang = h('details', { class: 'pd-bang' }, h('summary', {}, 'Số liệu và nguồn'), h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, ['Chất', 'Vị trí (cm⁻¹)', quang && 'λ (nm)', 'Quy kết', 'Nguồn'].filter(Boolean).map(t => h('th', {}, t)))),
    h('tbody', {}, bo.pho.flatMap(p => p.van ? p.van.map(([v, , n], k) => h('tr', {}, h('td', {}, k ? '' : p.ten), h('td', {}, tron(v)), quang && h('td', {}, tron(1e7 / v)), h('td', {}, n), h('td', {}, k ? '' : p.nguon))) : h('tr', {}, h('td', {}, p.ten), h('td', { colspan: 2 }, 'Tính theo T'), h('td', {}, p.nguon)))))));
  const luuY = [bo.giaDinh ? 'Phổ minh hoạ dựng theo dữ kiện giả định.' : bo.tinh === 'hcl' ? 'Phổ tính từ hằng số phân tử, không phải ảnh chụp phổ đo.' : 'Phổ dựng lại từ vị trí vân trong sách, không phải ảnh chụp phổ đo.',
    bo.ganDung ? 'Vị trí vân đọc gần đúng từ hình.' : '', bo.epsilon ? 'Bề rộng vân là giả định.' : bo.tinh ? (bo.tinh === 'hcl' ? '' : 'Tỉ lệ cường độ giữa các vạch Stokes là quy ước; tỉ số phản Stokes : Stokes được tính.') : 'Bề rộng và cường độ vân là quy ước, đừng so cường độ giữa các chất.'].filter(Boolean).join(' ');

  const dk = h('div', { class: 'mp-dk' }, bo.nhiet && thanh('Nhiệt độ', bo.nhiet[0], bo.nhiet[1], 1, bo.nhiet[2], ' K', v => { tt.nhiet = v; }),
    bo.nongDo && thanh('Nồng độ', bo.nongDo[0], bo.nongDo[1], .1, bo.nongDo[2], ' × 10⁻⁴ mol/L', v => { tt.c = v; }, 1),
    thanh(bo.nhanRong || 'Bề rộng vân', kr[0], kr[1], kr[1] > 500 ? 100 : 1, bo.rong, ' cm⁻¹', v => { tt.rong = v; }));
  cho.classList.add('pho-do');
  cho.replaceChildren(h('div', { class: 'pd-thanh' },
    coIR && nutDoi('Trục tung', [[true, '%T'], [false, 'Độ hấp thụ']], () => tt.T, v => { tt.T = v; }), bo.nongDo && nutDoi('Trục tung', [[false, 'A'], [true, '%T']], () => !!tt.T2, v => { tt.T2 = v; }),
    quang && nutDoi('Trục hoành', [[false, 'cm⁻¹'], [true, 'nm']], () => tt.nm, v => { tt.nm = v; }), bo.pho.length > 1 && nutDoi('Cách xếp', [[false, 'Chồng'], [true, 'Xếp tầng']], () => tt.xep, v => { tt.xep = v; }),
    bo.loai !== 'bo' && nutDoi('Nhãn vân', [[true, 'Có nhãn'], [false, 'Ẩn nhãn']], () => tt.nhan, v => { tt.nhan = v; }),
    h('div', { class: 'pd-nhom' }, h('button', { type: 'button', 'aria-label': 'Phóng to quanh vạch đọc', onclick: () => phong(.5) }, '+'), h('button', { type: 'button', 'aria-label': 'Thu nhỏ', onclick: () => phong(2) }, '−'), h('button', { type: 'button', onclick: () => { tt.vung = null; ve(); } }, 'Toàn phổ')),
    bo.do && h('div', { class: 'pd-nhom' }, h('button', { type: 'button', onclick: doPho }, 'Đố phổ'))), chu, khung, doc, oDo, dk, h('p', { class: 'pd-luu' }, luuY), bang);
  let rongCu = 0; new ResizeObserver(() => { const w = khung.clientWidth; if (w && Math.abs(w - rongCu) > 2) { rongCu = w; ve(); } }).observe(khung);
  ve();
}
export const ganPhoDo = goc => goc.querySelectorAll('[data-mo-phong^="pho-do-"]').forEach(o => { try { dung(o, o.dataset.moPhong.slice(7)); } catch (e) { console.error(e); o.textContent = 'Chưa dựng được phổ.'; } });
