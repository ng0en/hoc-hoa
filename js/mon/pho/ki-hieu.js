// Kí hiệu đối xứng và phổ viết đúng kiểu sách: σₕ, C₂ᵥ, T_d, A₁g… có chữ nhỏ hạ xuống; C₃² có số mũ thẳng trên chỉ số.
// Nội dung nguồn gõ bằng chữ thường (σh, C₂v, C₃²). Hàm dưới chỉ bọc thẻ quanh chữ, không đổi chữ nào,
// nên tìm kiếm, sao chép và các phép so sánh tên trong mô phỏng vẫn như cũ.
const S = '₀-₉ₙ', M = '⁰¹²³⁴-⁹ⁿᵏ';
const TRUOC = '(?<![\\p{L}\\p{M}])', SAU = '(?![\\p{L}\\p{M}])';
const LUAT = [
  // luỹ thừa của phép quay: C₃², Cₙⁿ⁻¹ (không phải điện tích như S₂²⁻)
  [`${TRUOC}([CS])([${S}]+)([${M}]+(?:[⁺⁻][${M}]+)?)(?![⁺⁻])`, m => [m[1], { lop: 'kh-chong', con: [m[2], m[3]] }]],
  // tên nhóm điểm
  [`${TRUOC}([CD])(∞[vh])${SAU}`, m => [m[1], { duoi: m[2] }]],
  [`${TRUOC}([CD][${S}]+)([vhd])${SAU}`, m => [m[1], { duoi: m[2] }]],
  [`${TRUOC}([TO])([dh])${SAU}(?![${S}${M}⁺⁻])`, m => [m[1], { duoi: m[2] }]],
  [`${TRUOC}(I)(h)${SAU}`, m => [m[1], { duoi: m[2] }]],
  [`${TRUOC}(C)([si])${SAU}(?![${S}${M}⁺⁻\\[(])`, m => [m[1], { duoi: m[2] }]],
  // mặt gương
  // dấu phẩy thuộc về cả kí hiệu, xếp thẳng trên chỉ số: σv′, C₂″, A₁′
  [`(σ)([hvd₁₂₃])([′″])`, m => [m[1], { lop: 'kh-chong', con: [/[hvd]/.test(m[2]) ? { duoi: m[2] } : m[2], m[3]] }]],
  [`${TRUOC}([CABET])([₁-₆])([′″])`, m => [m[1], { lop: 'kh-chong', con: [m[2], m[3]] }]],
  [`(σ)([hvd])${SAU}`, m => [m[1], { duoi: m[2] }]],
  // biểu diễn: A₁g, Eu, T₂g, t₂g, eg, Σg⁺, Πu (Eu³⁺, Ag⁺ là ion nên bỏ qua)
  [`${TRUOC}([ABET][₁₂₃]?)([gu])${SAU}(?![${S}${M}⁺⁻\\[(])`, m => [m[1], { duoi: m[2] }]],
  [`${TRUOC}(t[₁₂]|a[₁₂]|b[₁₂]|e)(g|u)(?=\\*?${SAU})`, m => [m[1], { duoi: m[2] }]],
  [`([ΣΠ])([gu])([⁺⁻])`, m => [m[1], { lop: 'kh-chong', con: [{ duoi: m[2] }, m[3]] }]],
  [`([ΣΠ])([gu])${SAU}`, m => [m[1], { duoi: m[2] }]],
  // phép quay cả phân tử, orbital, đại lượng
  [`${TRUOC}(R)([xyz])${SAU}`, m => [m[1], { duoi: m[2] }]],
  [`${TRUOC}(d)_(x²−y²)`, m => [m[1], { an: '_' }, { duoi: m[2] }]],
  [`${TRUOC}([pdM])_([a-zA-Z]{1,2}[²]?)${SAU}`, m => [m[1], { an: '_' }, { duoi: m[2] }]],
  [`${TRUOC}(g)(R)${SAU}`, m => [m[1], { duoi: m[2] }]],
  [`(χ)(Γ)`, m => [m[1], { duoi: m[2] }]],
  [`(Δ)([ot])${SAU}`, m => [m[1], { duoi: m[2] }]],
  [`([λεν])(max|as|g|s)${SAU}`, m => [m[1], { duoi: m[2] }]],
  [`(ψ)(f)${SAU}`, m => [m[1], { duoi: m[2] }]],
  [`(μ)([xyz])${SAU}`, m => [m[1], { duoi: m[2] }]],
].map(([r, f]) => [new RegExp(r, 'gu'), f]);
// Tiền tố chỉ cấu hình in nghiêng theo quy ước của IUPAC (dùng cho cả ba môn); "anti-Stokes" không phải cấu hình nên giữ chữ đứng;
// chữ viết tắt tên tạp chí như "Trans." (viết hoa, có dấu chấm) cũng vậy
const NGHIENG = [[new RegExp(`${TRUOC}(?!\\p{Lu}\\p{Ll}+\\.)(?:[Cc]is|[Tt]rans|[Ff]ac|[Mm]er|meso|syn|gauche|anti(?!-[Ss])|tert(?=-)|n(?=-(?:hex|hept|pent|but|prop)))(?![\\p{L}\\p{M}])`, 'gu'), m => [{ ng: m[0] }]]];

const TAT = [...LUAT, ...NGHIENG];
/** Tách chữ thành các mảnh: chuỗi thường, { duoi }, { an } hoặc { lop, con }. */
export function tach(chu, luat = TAT) {
  const cho = [];
  for (const [r, f] of luat) for (const m of chu.matchAll(r)) cho.push({ i: m.index, dai: m[0].length, manh: f(m) });
  if (!cho.length) return [chu];
  const ra = []; let vt = 0;
  for (const c of cho.sort((a, b) => a.i - b.i || b.dai - a.dai)) {
    if (c.i < vt) continue;
    if (c.i > vt) ra.push(chu.slice(vt, c.i));
    ra.push(...c.manh); vt = c.i + c.dai;
  }
  if (vt < chu.length) ra.push(chu.slice(vt));
  return ra;
}

const NS = 'http://www.w3.org/2000/svg', BO = 'script,style,textarea,input,select,option,.katex,.kh,canvas,title,desc';
const the = (ten, lop, ...con) => { const e = document.createElement(ten); e.className = lop; e.append(...con); return e; };
function nutHtml(m) {
  if (typeof m === 'string') return document.createTextNode(m);
  if (m.duoi) return the('sub', 'kh', m.duoi);
  if (m.ng) return the('i', 'kh', m.ng);
  if (m.an) return the('span', 'kh kh-an', m.an);
  return the('span', 'kh ' + m.lop, ...m.con.map(c => the('span', 'kh', nutHtml(c))));
}
// Trong SVG: hạ chữ bằng dy rồi trả dòng về chỗ cũ ở mảnh kế tiếp.
function nutSvg(manh) {
  let ha = 0; const ra = [], t = (chu, nho, dy) => { const e = document.createElementNS(NS, 'tspan'); e.setAttribute('class', 'kh'); if (nho) e.setAttribute('font-size', '72%'); if (dy) e.setAttribute('dy', dy); e.textContent = chu; ra.push(e); };
  const mot = m => { if (m.ng) { t(m.ng, false, ha ? '-.14em' : null); ha = 0; ra.at(-1).setAttribute('font-style', 'italic'); return; } if (typeof m === 'string') { t(m, false, ha ? '-.14em' : null); ha = 0; } else if (m.duoi) { t(m.duoi, true, ha ? null : '.2em'); ha = 1; } else if (m.con) m.con.forEach(mot); };
  manh.forEach(mot); return ra;
}
function doi(nut) {
  const cha = nut.parentElement; if (!cha || cha.closest(BO)) return;
  const manh = tach(nut.data, luatDung); if (manh.length === 1) return;
  nut.replaceWith(...(cha.namespaceURI === NS ? nutSvg(manh) : manh.map(nutHtml)));
}
function quet(goc) {
  if (goc.nodeType === 3) return doi(goc);
  if (goc.nodeType !== 1 && goc.nodeType !== 11) return;
  const w = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT), ds = []; while (w.nextNode()) ds.push(w.currentNode); ds.forEach(doi);
}
let mat, luatDung = TAT;
/** Viết lại mọi kí hiệu trong khung, kể cả phần được vẽ thêm về sau (mô hình 3D, mô phỏng, lời giải). */
export function ganKiHieu(khung, chiNghieng = false) {
  luatDung = chiNghieng ? NGHIENG : TAT;
  mat?.disconnect(); quet(khung);
  mat = new MutationObserver(ds => { for (const d of ds) if (d.type === 'characterData') doi(d.target); else d.addedNodes.forEach(quet); mat.takeRecords(); });
  mat.observe(khung, { childList: true, characterData: true, subtree: true });
}
export const thoiKiHieu = () => { mat?.disconnect(); mat = null; };
