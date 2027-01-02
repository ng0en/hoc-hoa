// Trình xem phân tử 3D vẽ bằng canvas, không dùng thư viện ngoài.
// gan3D(khung, { pt, che: 'phep' | 'daodong', lop: [tên lớp cần hiện], gon, laKhoa })
import { timPT, dungNhom, hoanVi, daoDong, gamma3N, timPhep, nhan, ap, quay, phanChieu } from './phantu.js';
import { esc, kiHieu, rutGon } from './lib.js';
import { bangDT, soAm } from './ui.js';

const MAU = { H: ['#f4f6f7', 0.26], B: ['#e7a58f', 0.36], C: ['#4b555b', 0.36], N: ['#3b62cf', 0.36], O: ['#d6352b', 0.36], F: ['#58b947', 0.34], P: ['#e8861c', 0.43], S: ['#e3bf1d', 0.43], Cl: ['#2a9a55', 0.45], Co: ['#c6638f', 0.47], Pt: ['#7d93a5', 0.52], Ti: ['#8a7fb8', 0.5], V: ['#7e8aa0', 0.5], Cr: ['#5f8f7f', 0.5], Mn: ['#9c6fb0', 0.5], Fe: ['#c0703a', 0.5], Ni: ['#4f9a72', 0.5], As: ['#a06fb8', 0.46], Sn: ['#6f8890', 0.5], Br: ['#9a3b2a', 0.48], I: ['#6b3f8f', 0.56], Xe: ['#3f93a8', 0.52], Hg: ['#8b97a3', 0.55], Cu: ['#c77b45', 0.5], Tc: ['#6e9aa8', 0.5], Os: ['#6d7fa0', 0.5], Ru: ['#4f8f95', 0.5], M: ['#8795a1', 0.5], L: ['#b08a3c', 0.42], 'CH₃': ['#4b555b', 0.45], 'H₂O': ['#d6352b', 0.45], 'NH₃': ['#3b62cf', 0.45] };
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const TRUC = '#c2410c', MAT = '#0d7a99';
const giamCD = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sang = (h, k) => { const n = parseInt(h.slice(1), 16), f = c => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const em = t => t * t * (3 - 2 * t);
const tich = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export async function gan3D(g, { pt: id, che = 'phep', lop, gon = false, laKhoa = () => false }) {
  const pt = timPT(id), xem = che === 'xem', orb = che === 'orbital', hienTruc = lop?.includes('trục'); lop = lop?.filter(x => x !== 'trục'); if (!pt || (pt.an && laKhoa({ khoa: pt.an }))) { g.textContent = `Không có mô hình "${id}".`; return () => {}; }
  if (xem || orb || pt.chiPhep) che = 'phep';
  const T = await bangDT(), { ops, lops } = dungNhom(pt), khoa = laKhoa(pt);
  let dd = che === 'daodong' ? daoDong(pt, T) : [];
  const sm = +lop?.[0]; if (sm) { let n = 0; dd = dd.filter(d => (n += d.suy) <= sm); } // [[3d: …; daodong; 4]]: chỉ giữ 4 dao động năng lượng cao nhất (các liên kết CO)
  const lopHien = lop?.length ? lops.filter(L => lop.includes(L[0].nhanLop) || lop.includes(L[0].cot)) : lops.filter(L => L[0].loai !== 'E');
  g.classList.add('m3d'); g.innerHTML = `<canvas tabindex="0" role="img" aria-label="Mô hình 3D của ${esc(pt.ten)}. Dùng phím mũi tên để xoay."></canvas><div class="m3d-dk"></div>`;
  const cv = g.querySelector('canvas'), dk = g.querySelector('.m3d-dk'), c = cv.getContext('2d');
  if (gon) cv.style.touchAction = 'pan-y'; // trong bài đọc: vuốt dọc vẫn cuộn trang
  const Rm = Math.max(...pt.nt.map(a => Math.hypot(...a[1])));
  const phang = k => pt.nt.every(a => Math.abs(a[1][k]) < .01) && !pt.thang;
  let cam = nhan(quay([1, 0, 0], pt.nhin?.[0] ?? (phang(2) ? -.8 : -1.25)), quay([0, 0, 1], pt.nhin?.[1] ?? (phang(0) ? -1.15 : -.55))); // z hướng lên; phân tử phẳng thì nhìn vào mặt phân tử
  let M = I3, chay = null, yt = null, lichSu = [], so = true, muiTen = true, md = 0, tp = 0, dao = !giamCD, t0 = performance.now(), thay = true, raf = 0, huy = false;

  // các trục quay, mỗi đường thẳng giữ tên bậc cao nhất; bậc cao nhất của cả phân tử là trục chính
  const truc = []; if (hienTruc) for (const o of lopHien.flat()) if (o.loai === 'C') { const t = truc.find(t => Math.abs(tich(t.u, o.truc)) > .999); if (!t) truc.push({ u: o.truc, n: o.n, ten: o.nhanLop.replace(/^\d+/, '') }); else if (o.n > t.n) { t.n = o.n; t.ten = o.nhanLop.replace(/^\d+/, ''); } }
  const nMax = Math.max(0, ...truc.map(t => t.n)); truc.forEach(t => { t.chinh = t.n === nMax; });
  // orbital d: mặt r = |Y(hướng)|, hai màu cho hai dấu
  let oi = 0;
  const ORB = [['d_z²', ([x, y, z]) => (3 * z * z - 1) / 2], ['d_x²−y²', ([x, y]) => x * x - y * y], ['d_xy', ([x, y]) => 2 * x * y], ['d_xz', ([x, , z]) => 2 * x * z], ['d_yz', ([, y, z]) => 2 * y * z]];
  const nho = new Map();
  function matOrbital(f) {
    if (!nho.has(f)) { const ds = [], A = 20, B = 32, d = (i, j) => { const t = Math.PI * i / A, p = 2 * Math.PI * j / B, u = [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)], r = f(u) * 1.85; return [u.map(x => x * Math.abs(r)), r]; };
      for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const q = [d(i, j), d(i + 1, j), d(i + 1, j + 1), d(i, j + 1)]; ds.push([q.map(x => x[0]), q.reduce((s, x) => s + x[1], 0) >= 0]); } nho.set(f, ds); }
    return nho.get(f).map(([q, duong]) => { const m = [0, 1, 2].map(k => q.reduce((s, p) => s + p[k], 0) / 4); return [m, () => { c.beginPath(); q.forEach((p, i) => { const a = chieu(p); i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1]); }); c.closePath(); c.fillStyle = (duong ? '#2f7fc1' : '#d9822b') + 'b0'; c.fill(); }]; });
  }

  /* ---------- Vẽ ---------- */
  const chieu = p => { const [x, y, z] = ap(cam, p), W = cv.clientWidth, H = cv.clientHeight, s = Math.min(W, H) / (2.5 * (Rm + .75)), f = 1 / (1 - z * .045); return [W / 2 + x * s * f, H / 2 - y * s * f, z, s * f]; };
  const doan = (a, b, mau, w, dut) => { const A = chieu(a), B = chieu(b); c.beginPath(); c.setLineDash(dut || []); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineWidth = w * (A[3] + B[3]) / 2; c.strokeStyle = mau; c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); };
  function ve() {
    const W = cv.clientWidth, H = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2);
    if (!W) return;
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H);
    let vt = pt.nt.map(a => ap(M, a[1])), d = null;
    if (chay) vt = vt.map(chay.f);
    if (che === 'daodong' && dd[md]) { d = dd[md].dv[tp]; const a = dao ? .34 * Math.sin((performance.now() - t0) / 1000 * 5) : 0; vt = vt.map((p, i) => p.map((x, k) => x + a * d[i][k])); }
    const vat = [], L = Rm + .55, nhanTruc = [];
    if (hienTruc) truc.forEach(t => {
      const mau = t.chinh ? TRUC : '#5b7f95';
      for (let s = -10; s < 10; s++) { const a = t.u.map(x => x * L * 1.08 * s / 10), e = t.u.map(x => x * L * 1.08 * (s + 1) / 10); vat.push([a, () => doan(a, e, mau, t.chinh ? .06 : .03, t.chinh ? null : [5, 3])]); }
      nhanTruc.push(() => { const [x, y] = chieu(t.u.map(v => v * L * 1.2)); c.font = `600 ${t.chinh ? 16 : 13}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = mau; c.fillText(t.ten, x, y); });
    });
    if (orb) vat.push(...matOrbital(ORB[oi][1]));
    if (che === 'phep' && !xem && !orb) pt.nt.forEach(([k, p]) => vat.push([p, () => { const [x, y, , s] = chieu(p); c.beginPath(); c.arc(x, y, (MAU[k][1] + .05) * s, 0, 7); c.setLineDash([3, 3]); c.strokeStyle = '#8a9aa1'; c.lineWidth = 1.2; c.stroke(); c.setLineDash([]); }, -.01]));
    for (const [i, j, b = 1] of pt.lk) {
      const X0 = vt[i], X1 = vt[j], dl = Math.hypot(...X0.map((x, k) => X1[k] - x)) || 1, cat = (p, q, h) => p.map((x, k) => x + (q[k] - x) * Math.min(.45, .85 * h / dl)); // chỉ vẽ phần nằm ngoài hai quả cầu
      const A = cat(X0, X1, MAU[pt.nt[i][0]][1]), B = cat(X1, X0, MAU[pt.nt[j][0]][1]), lech = b > 1 ? .1 : 0, ng = ap(cam.map((_, k) => cam.map(r => r[k])), [0, 0, 1]);
      const v = [0, 1, 2].map(k => B[k] - A[k]); let n = [v[1] * ng[2] - v[2] * ng[1], v[2] * ng[0] - v[0] * ng[2], v[0] * ng[1] - v[1] * ng[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l * lech);
      for (const q of b > 1 ? [-1, 1] : [0]) for (let s = 0; s < 6; s++) {
        const P = u => A.map((x, k) => x + (B[k] - x) * u + q * n[k]), a = P(s / 6), e = P(Math.min(1, (s + 1.08) / 6));
        vat.push([P((s + .5) / 6), () => { doan(a, e, sang(MAU[pt.nt[s < 3 ? i : j][0]][0], -.35), b > 1 ? .11 : .17); doan(a, e, sang(MAU[pt.nt[s < 3 ? i : j][0]][0], -.08), b > 1 ? .07 : .11); }]);
      }
    }
    pt.nt.forEach(([k], i) => vat.push([vt[i], () => {
      const [x, y, , s] = chieu(vt[i]), R = MAU[k][1] * s * (orb && !i ? .4 : 1), h = c.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R);
      h.addColorStop(0, sang(MAU[k][0], .55)); h.addColorStop(.55, MAU[k][0]); h.addColorStop(1, sang(MAU[k][0], -.35));
      c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = h; c.fill(); c.lineWidth = .8; c.strokeStyle = '#00000055'; c.stroke();
      const cung = pt.nt.filter(a => a[0] === k).length > 1, chu = k + (so && cung && che === 'phep' && !orb && !/[₀-₉]/.test(k) ? String(pt.nt.slice(0, i + 1).filter(a => a[0] === k).length).replace(/\d/g, t => '₀₁₂₃₄₅₆₇₈₉'[t]) : '');
      c.font = `600 ${Math.max(10, Math.min(R * (chu.length > 2 ? .72 : .95), 19))}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = k === 'H' || k === 'S' || k === 'B' ? '#1c2a30' : '#fff'; if (!orb || i) c.fillText(chu, x, y + .5);
    }]));
    if (d && muiTen) pt.nt.forEach((_, i) => { const l = Math.hypot(...d[i]); if (l < .06) return; const R = MAU[pt.nt[i][0]][1] * .9, p = pt.nt[i][1].map((x, k) => x + d[i][k] / l * R), e = p.map((x, k) => x + d[i][k] * .8), m = p;
      vat.push([m, () => { const A = chieu(p), B = chieu(e), a = Math.atan2(B[1] - A[1], B[0] - A[0]), q = Math.min(9, Math.hypot(B[0] - A[0], B[1] - A[1]) * .45 + 2); c.strokeStyle = c.fillStyle = TRUC; c.lineWidth = 2.4; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); c.beginPath(); c.moveTo(B[0] + 3 * Math.cos(a), B[1] + 3 * Math.sin(a)); c.lineTo(B[0] - q * Math.cos(a - .5), B[1] - q * Math.sin(a - .5)); c.lineTo(B[0] - q * Math.cos(a + .5), B[1] - q * Math.sin(a + .5)); c.fill(); }, 9]); });
    if (yt?.truc && yt.loai !== 's') for (let s = -10; s < 10; s++) { const a = yt.truc.map(x => x * L * 1.12 * s / 10), e = yt.truc.map(x => x * L * 1.12 * (s + 1) / 10); vat.push([a, () => doan(a, e, TRUC, .055)]); }
    if (yt?.loai === 'i') vat.push([[0, 0, 0], () => { const [x, y, , s] = chieu([0, 0, 0]); c.beginPath(); c.arc(x, y, .13 * s, 0, 7); c.fillStyle = TRUC; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }, 9]);
    const z = v => ap(cam, v[0])[2] + (v[2] || 0); vat.sort((a, b) => z(a) - z(b));
    if (yt?.loai === 's' || yt?.loai === 'S') { // mặt gương trong mờ: vẽ phần sau mặt, mặt, rồi phần trước mặt
      const n = yt.truc, huongN = ap(cam, n)[2] >= 0 ? 1 : -1, phu = Math.abs(n[2]) < .9 ? [0, 0, 1] : [1, 0, 0];
      let u = [n[1] * phu[2] - n[2] * phu[1], n[2] * phu[0] - n[0] * phu[2], n[0] * phu[1] - n[1] * phu[0]]; const l = Math.hypot(...u); u = u.map(x => x / l);
      const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      vat.filter(o => tich(o[0], n) * huongN < -1e-3).forEach(o => o[1]());
      c.beginPath(); [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], i) => { const p = chieu(u.map((x, k) => (a * x + b * v[k]) * L)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = MAT + '38'; c.fill(); c.strokeStyle = MAT; c.lineWidth = 1.5; c.stroke();
      vat.filter(o => tich(o[0], n) * huongN >= -1e-3).forEach(o => o[1]());
    } else vat.forEach(o => o[1]());
    nhanTruc.forEach(f => f());
    // hệ trục nhỏ ở góc
    const X = 34, Y = H - 34; c.font = '12px system-ui, sans-serif'; c.lineWidth = 1.5; c.textAlign = 'center';
    'xyz'.split('').map((k, i) => [k, ap(cam, I3[i])]).sort((a, b) => a[1][2] - b[1][2]).forEach(([k, p]) => { c.strokeStyle = c.fillStyle = '#66777e'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + p[0] * 18, Y - p[1] * 18); c.stroke(); c.fillText(k, X + p[0] * 26, Y - p[1] * 26); });
  }
  function nhip() {
    raf = 0; if (huy) return; if (!g.isConnected) return don();
    if (chay) { const t = Math.min(1, (performance.now() - chay.t) / chay.dai); chay.dat(t); if (t >= 1) { const x = chay; chay = null; x.xong(); } }
    if (thay) ve();
    if (thay && (chay || (che === 'daodong' && dao))) lai(); else if (chay) lai();
  }
  const lai = () => { if (!raf && !huy) raf = requestAnimationFrame(nhip); };

  /* ---------- Thực hiện một phép ---------- */
  function lam(o) {
    if (chay) return;
    yt = o; let f = p => p, dai = giamCD ? 1 : 1200;
    const qt = (g0, t) => quay(o.truc, g0 * t * Math.PI / 180);
    let dat = () => {};
    const dt = { f: p => p };
    const mat = (p, t) => { const k = 2 * t * tich(p, o.truc); return p.map((x, i) => x - k * o.truc[i]); };
    if (o.loai === 'C') { dai *= 1 + o.goc / 240; dat = t => { const R = qt(o.goc, em(t)); dt.f = p => ap(R, p); }; }
    else if (o.loai === 's') dat = t => { dt.f = p => mat(p, em(t)); };
    else if (o.loai === 'i') dat = t => { dt.f = p => p.map(x => x * (1 - 2 * em(t))); };
    else if (o.loai === 'S') { dai *= 2 + o.goc / 240; dat = t => { const a = em(Math.min(1, t * 1.8)), b = em(Math.max(0, (t - .6) / .4)), R = qt(o.goc, a); dt.f = p => mat(ap(R, p), b); }; }
    // mặt gương đang bị nhìn nghiêng quá: xoay góc nhìn từ từ quanh z trong lúc diễn
    const c0 = cam, ro = a => Math.abs(ap(nhan(c0, quay([0, 0, 1], a)), o.truc)[2]);
    if (o.loai === 's' && ro(0) < .4) { const a = ro(.55) > ro(-.55) ? .55 : -.55, d0 = dat; dat = t => { if (!k) cam = nhan(c0, quay([0, 0, 1], a * em(Math.min(1, t * 2)))); d0(t); }; }
    dat(0); cap(o);
    chay = { t: performance.now(), dai, dat, f: p => dt.f(p), xong: () => { M = nhan(o.M, M); lichSu.push(o); cap(o); } };
    lai();
  }
  const veDau = () => { M = I3; lichSu = []; yt = null; chay = null; cap(); lai(); };

  /* ---------- Bảng điều khiển ---------- */
  const TA = { C: o => `Trục C${kiHieu('C' + o.n).slice(1)}: quay ${String(o.goc).replace('.', ',')}°.`, s: () => 'Phản chiếu qua mặt phẳng xanh.', i: () => 'Mỗi điểm đi qua tâm sang phía đối diện: (x, y, z) → (−x, −y, −z).', S: o => `Quay ${String(o.goc).replace('.', ',')}° rồi phản chiếu qua mặt phẳng vuông góc với trục.`, E: () => 'Giữ nguyên.' };
  function cap(o) {
    const tt = dk.querySelector('.tt'); if (!tt) return;
    dk.querySelectorAll('[data-o]').forEach(b => b.classList.toggle('chon', yt?.ten === b.dataset.o));
    let h = o ? `<p><b>${o.ten}</b> ${TA[o.loai](o)}</p>` : `<p class="mo">${hienTruc ? 'Trục chính màu cam, các trục khác vẽ nét đứt. ' : ''}Bấm một phép để xem nó tác dụng lên phân tử. Vòng nét đứt là vị trí ban đầu.</p>`;
    if (o && !o.loi) { const P = hoanVi(pt, o.M), k = P.filter((p, i) => p === i).length; h += `<p class="mo nho">${k} trên ${P.length} nguyên tử đứng yên.</p>`; }
    if (lichSu.length && !chay) {
      const e = timPhep(ops, M);
      if (!e) h += `<p class="luu-y">${esc(lichSu.at(-1).loi || 'Phân tử không trùng với cấu hình ban đầu.')}</p>`;
      else if (lichSu.length > 1) h += `<p>Tích các phép đã làm (phép làm trước viết bên phải): <b>${[...lichSu].reverse().map(x => x.ten).join(' · ')} = ${e.ten}</b></p>`;
    }
    tt.innerHTML = h;
  }
  const soNT = '<label class="nho"><input type="checkbox" data-so checked>Đánh số nguyên tử</label>';
  const nutPhep = o => `<button type="button" class="phu gon" data-o="${esc(o.ten)}">${esc(o.ten)}</button>`;
  function dungDK() {
    if (xem) {
      dk.innerHTML = `<div class="hang">${soNT}</div>`; dk.onchange = e => { so = e.target.checked; lai(); };
    } else if (orb) {
      const TD = pt.nhom === 'Td', bo = i => (i < 2 ? (TD ? 'e' : 'eg') : TD ? 't₂' : 't₂g');
      dk.innerHTML = [[0, 1], [2, 3, 4]].map(ds => `<div class="lop"><span class="mo">${bo(ds[0])}</span>${ds.map(i => `<button type="button" class="phu gon" data-orb="${i}">${ORB[i][0]}</button>`).join('')}</div>`).join('') + '<div class="tt" aria-live="polite"></div>';
      const chon = i => { oi = i; dk.querySelectorAll('[data-orb]').forEach(b => b.classList.toggle('chon', +b.dataset.orb === i));
        dk.querySelector('.tt').innerHTML = TD ? (i < 2 ? '<p>Các thuỳ đi <b>giữa</b> hai phối tử: bị đẩy ít, năng lượng thấp.</p>' : '<p>Các thuỳ hướng <b>gần</b> các phối tử hơn (nhưng không chỉ thẳng vào): bị đẩy nhiều hơn, năng lượng cao.</p>') : (i < 2 ? '<p>Các thuỳ chỉ <b>thẳng vào</b> phối tử: bị đẩy mạnh, năng lượng cao.</p>' : '<p>Các thuỳ đi <b>xen giữa</b> các phối tử: bị đẩy ít, năng lượng thấp.</p>'); lai(); };
      dk.onclick = e => { const b = e.target.closest('[data-orb]'); if (b) chon(+b.dataset.orb); }; chon(0);
    } else if (che === 'phep') {
      const thu = lop?.length ? (pt.thu || []).filter(x => lop.includes(x.ten)) : pt.thu || [];
      const nut = [...lopHien.flat(), ...thu.map(x => ({ loai: 'C', truc: [0, 0, 1], goc: 90, n: 4, k: 1, ...x }))];
      dk.innerHTML = `${lopHien.map(L => `<div class="lop"><span class="mo">${esc(L[0].nhanLop)}</span>${L.length > 9 ? `<select data-l aria-label="Chọn phép trong lớp ${esc(L[0].nhanLop)}"><option value="">chọn phép…</option>${L.map(o => `<option>${esc(o.ten)}</option>`).join('')}</select>` : L.map(nutPhep).join('')}</div>`).join('')}
        ${thu.length ? `<div class="lop"><span class="mo">Thử</span>${thu.map(nutPhep).join('')}</div>` : ''}
        <div class="tt" aria-live="polite"></div><div class="hang"><button type="button" class="phu gon" data-dau>Về ban đầu</button><label class="nho"><input type="checkbox" data-so checked>Đánh số nguyên tử</label></div>`;
      const tim = t => nut.find(o => o.ten === t);
      dk.onclick = e => { const b = e.target.closest('button'); if (b?.dataset.o) lam(tim(b.dataset.o)); else if (b && 'dau' in b.dataset) veDau(); };
      dk.onchange = e => { if ('so' in e.target.dataset) { so = e.target.checked; lai(); } else if (e.target.value) lam(tim(e.target.value)); };
      cap();
    } else {
      dk.innerHTML = `<div class="ds-dd">${dd.map((m, i) => `<button type="button" class="phu gon" data-m="${i}">${khoa ? `Dao động ${i + 1}` : esc(kiHieu(m.nhan))}${m.suy > 1 ? ` ×${m.suy}` : ''}</button>`).join('')}</div><div class="tt" aria-live="polite"></div>
        <div class="hang"><button type="button" class="phu gon" data-dung>${dao ? 'Dừng' : 'Chạy'}</button><label class="nho"><input type="checkbox" data-mt checked>Mũi tên dịch chuyển</label></div>`;
      const chon = (i, j = 0) => {
        md = i; tp = j; const m = dd[i]; dk.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('chon', +b.dataset.m === i));
        const n = (ok, t) => `<span class="nhan ${ok ? 'dung' : ''}">${t} ${ok ? 'hoạt động' : 'không hoạt động'}</span>`;
        dk.querySelector('.tt').innerHTML = `<p>Chủ yếu là <b>${m.kieu}</b>.${m.suy > 1 ? ` Suy biến ${m.suy}: ${m.dv.map((_, k) => `<button type="button" class="phu gon ${k === j ? 'chon' : ''}" data-tp="${k}">thành phần ${k + 1}</button>`).join(' ')}` : ''}</p>${khoa ? '<p class="mo">Nhãn đối xứng và hoạt tính phổ là nội dung bài tập, sẽ hiện khi giảng viên mở đáp án tuần 1.</p>'
          : `<p>${n(m.ir, 'IR')} ${n(m.raman, 'Raman')}</p><p class="mo nho">${esc(kiHieu(m.nhan))} ${m.ir ? `cùng hàng với ${esc(m.h1)}` : 'không cùng hàng với x, y, z'}; ${m.raman ? `cùng hàng với hàm bậc hai ${esc(m.h2)}` : 'không có hàm bậc hai'}.</p>`}`; lai();
      };
      dk.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) chon(+b.dataset.m); else if (b.dataset.tp) chon(md, +b.dataset.tp); else { dao = !dao; b.textContent = dao ? 'Dừng' : 'Chạy'; t0 = performance.now(); lai(); } };
      dk.onchange = e => { muiTen = e.target.checked; lai(); };
      chon(0);
    }
  }
  dungDK();

  /* ---------- Xoay bằng chuột, tay, phím ---------- */
  let k = null;
  const xoay = (dx, dy) => { cam = nhan(nhan(quay([0, 1, 0], dx * .01), quay([1, 0, 0], dy * .01)), cam); lai(); };
  cv.onpointerdown = e => { k = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!k) return; xoay(e.clientX - k[0], e.clientY - k[1]); k = [e.clientX, e.clientY]; };
  cv.onpointerup = cv.onpointercancel = () => { k = null; };
  cv.onkeydown = e => { const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (m) { e.preventDefault(); xoay(...m); } };
  const io = new IntersectionObserver(x => { thay = x.at(-1).isIntersecting; if (thay) lai(); }), ro = new ResizeObserver(lai);
  io.observe(cv); ro.observe(cv);
  function don() { huy = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); }
  lai();
  return don;
}

// Bảng tính Γ₃N của một phân tử, theo đúng các bước ở mục 3.6
export async function bangGamma(pt) {
  const b = (await bangDT())[pt.nhom], x = gamma3N(pt, b), r = rutGon(b, x.map(v => v.chi)), viet = ds => ds.filter(k => k[1]).map(([t, n]) => (n > 1 ? n : '') + kiHieu(t)).join(' + ');
  const dem = {}; daoDong(pt, { [pt.nhom]: b }).forEach(d => { dem[d.nhan] = (dem[d.nhan] || 0) + 1; });
  const h = (t, f) => `<tr><td>${t}</td>${x.map(v => `<td class="so">${soAm(f(v))}</td>`).join('')}</tr>`;
  return `<div class="cuon bdt" tabindex="0"><table><thead><tr><th>${kiHieu(pt.nhom)}</th>${x.map(v => `<th class="so">${esc(kiHieu(v.cot))}</th>`).join('')}</tr></thead><tbody>${h('Nguyên tử đứng yên', v => v.khongDoi)}${h('Đóng góp mỗi nguyên tử', v => v.dongGop)}${h('χ(Γ₃N)', v => v.chi)}</tbody></table></div>
    <p>Γ₃N = ${viet(r.kq.map(k => [k.nhan, Math.round(k.n)]))}</p><p>Trừ tịnh tiến và quay: <b>Γ(dao động) = ${viet(b.irreps.map(i => [i.label, dem[i.label] || 0]))}</b></p>`;
}
