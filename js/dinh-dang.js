// Định dạng chữ dùng chung cho script tạo nội dung (Node) và trình duyệt.
export const thoat = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const DON_VI = '°C|K|Pa|kPa|bar|atm|mmHg|g|kg|mg|L|mL|m|cm|mm|nm|pm|km|mol|J|kJ|eV|phút|giây|s|lần|m³|m²|g\\/mol|kg\\/m³|g\\/L|m\\/s|km\\/s|km\\/h|L\\/mol|kJ\\/mol|J\\/K';
const RE_DON_VI = new RegExp(`(\\d) (?=(?:${DON_VI})(?![\\p{L}\\d]))`, 'gu');

// Chỉ số dưới viết bằng gạch chân (u_rms, p_khí quyển) và khoảng trắng không ngắt giữa số và đơn vị.
export function kiHieu(html) {
  return html
    .replace(/([\p{L}])_(tuyệt đối|khí quyển|hơi nước|nước biển|H₂O|m,c|\p{L}+)/gu, '$1<sub>$2</sub>')
    .replace(/\^\(([^()]*)\)/g, '<sup>$1</sup>')
    .replace(/³ᐟ²/g, '<sup>3/2</sup>')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
    .replace(RE_DON_VI, '$1\u00a0');
}
export const chu = s => kiHieu(thoat(s));

// Markdown trong dòng: **đậm**, *nghiêng*, đường dẫn.
export function trongDong(s) {
  return s.split(/(https?:\/\/[^\s)]+)/).map((p, i) => i % 2
    ? `<a href="${thoat(p)}" target="_blank" rel="noopener">${thoat(p)}</a>`
    : chu(p).replace(/\*\*(.+?)\*\*/gs, '<strong>$1</strong>').replace(/\*(.+?)\*/gs, '<em>$1</em>')).join('');
}
