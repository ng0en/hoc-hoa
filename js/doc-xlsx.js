// Đọc trang tính đầu tiên của file .xlsx thành mảng các hàng. Chạy được cả trong trình duyệt lẫn Node.
const chuoi = b => new TextDecoder().decode(b);
async function bung(b) {
  const doc = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), ra = []; let n = 0;
  for (;;) { const { done, value } = await doc.read(); if (done) break; n += value.length; if (n > 5e7) throw new Error('File quá lớn'); ra.push(value); }
  return chuoi(new Uint8Array(await new Blob(ra).arrayBuffer()));
}
function mucLuc(u8) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.length); let e = u8.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Không phải file .xlsx');
  const ra = new Map();
  for (let i = 0, p = v.getUint32(e + 16, true), so = v.getUint16(e + 10, true); i < so; i++) {
    const nen = v.getUint16(p + 10, true), dai = v.getUint32(p + 20, true), n = v.getUint16(p + 28, true), o = v.getUint32(p + 42, true);
    const d = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true);
    ra.set(chuoi(u8.subarray(p + 46, p + 46 + n)), async () => { const x = u8.subarray(d, d + dai); return nen ? bung(x) : chuoi(x); });
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return ra;
}
const go = s => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const chuTrong = x => go([...x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m => m[1]).join(''));

export async function docXlsx(u8) {
  const z = mucLuc(u8);
  const chung = z.has('xl/sharedStrings.xml') ? [...(await z.get('xl/sharedStrings.xml')()).matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => chuTrong(m[1])) : [];
  const to = [...z.keys()].filter(k => /^xl\/worksheets\/[^/]+\.xml$/.test(k)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))[0];
  if (!to) throw new Error('File không có trang tính');
  return [...(await z.get(to)()).matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)].map(r => {
    const hang = [];
    for (const c of (r[1] || '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const cot = c[1].match(/r="([A-Z]+)/)?.[1], loai = c[1].match(/\bt="(\w+)"/)?.[1], t = c[2] || '';
      const i = cot ? [...cot].reduce((s, x) => s * 26 + x.charCodeAt(0) - 64, 0) - 1 : hang.length;
      const v = t.match(/<v[^>]*>([\s\S]*?)<\/v>/)?.[1];
      hang[i] = loai === 's' ? chung[+v] : loai === 'inlineStr' ? chuTrong(t) : v === undefined ? '' : go(v);
    }
    return Array.from(hang, x => x ?? '');
  });
}
