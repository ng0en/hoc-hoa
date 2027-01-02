// Bản tiếng Lào của một học phần: chỉ hiện với sinh viên được giảng viên bật và với giảng viên.
// Nội dung bài lấy từ du-lieu/<môn>/lo/. Chữ giao diện thì dịch ngay trên trang: mỗi chữ hiện ra được tra trong bảng lo/giao-dien.json.
import { tep, docMay, ghiMay } from './kho-chung.js';
let bang = null, mau = [], mon = null, xem = null;
export const dangBat = () => !!mon;
export const laChon = () => docMay('hh:tieng') === 'lo';
export const chon = x => ghiMay('hh:tieng', x ? 'lo' : 'vi');
export const noiDung = (id, t) => tep(`du-lieu/${id}/lo/bai-${t}.json`);
export const dapAn = d => d?.lo && mon ? { html: { ...d.html, ...d.lo.html }, khoa: { ...d.khoa, ...d.lo.khoa } } : d;

export function dich(s) {
  const t = s.trim(); if (!t) return s;
  let r = bang[t];
  if (r === undefined) for (const [re, ra] of mau) { const m = t.match(re); if (m) { r = ra.replace(/\$(\d)/g, (_, i) => m[i] ?? '').replace(/\{(\d)\}/g, (_, i) => dich(m[i] ?? '')); break; } }
  return r === undefined ? s : s.replace(t, () => r);
}
const THUOC = ['aria-label', 'placeholder'];
function motNut(n) {
  if (n.nodeType === 3) { const r = dich(n.data); if (r !== n.data) n.data = r; return; }
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName) && !n.hasAttribute('placeholder')) return;
  for (const a of THUOC) { const v = n.getAttribute(a); if (v) { const r = dich(v); if (r !== v) n.setAttribute(a, r); } }
  if (n.tagName !== 'TEXTAREA') n.childNodes.forEach(motNut);
}
export const quet = goc => { if (mon) motNut(goc); };
// Bật cho học phần id, hoặc tắt khi id rỗng.
export async function dat(id) {
  if (id && id !== mon) { const d = await tep(`du-lieu/${id}/lo/giao-dien.json`); bang = d.chu; mau = d.mau.map(([a, b]) => [new RegExp('^' + a + '$', 's'), b]); }
  mon = id || null; document.documentElement.lang = mon ? 'lo' : 'vi';
  if (mon && !document.getElementById('phong-lao')) { const l = document.createElement('link'); l.id = 'phong-lao'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Lao:wght@400;500;600;700&display=swap'; document.head.append(l); }
  xem?.disconnect(); xem = null;
  if (mon) { xem = new MutationObserver(ds => { for (const d of ds) if (d.type === 'childList') d.addedNodes.forEach(motNut); else if (d.type === 'characterData') motNut(d.target); else { const v = d.target.getAttribute(d.attributeName), r = v && dich(v); if (r && r !== v) d.target.setAttribute(d.attributeName, r); } });
    xem.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: THUOC }); }
}
