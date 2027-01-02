// Số liệu của trình xem phổ. Mỗi bộ dùng trong bài bằng [[mo-phong: pho-do-<tên bộ> | chú thích]].
// van: [số sóng cm⁻¹, cường độ, quy kết, (bề rộng riêng nếu khác mặc định)].
// Vị trí vân lấy từ nguồn ghi ở `nguon`. Cường độ: chỉ dùng số đo khi nguồn có (bộ nào có `epsilon`), còn lại là quy ước để vẽ.
// Bề rộng vân là giả định ở mọi bộ; người xem đổi được.
const HC = 'Housecroft & Sharpe, 5e', MI = 'Miessler, 5e', HB = 'Harris & Bertolucci', HO = 'Hollas', NA = 'Nakamoto, 4e';
const nm = x => 1e7 / x;

export const BO = {
  /* ---------- Tuần 2 ---------- */
  'hcl': { loai: 'ir', truc: [3120, 2620], rong: 2, khoangRong: [1, 60], tinh: 'hcl', nhiet: [100, 600, 298],
    pho: [{ ten: 'H³⁵Cl (khí)', nguon: `Tính từ hằng số ở ${HO}, mục 6.1: ν̃₀ = 2885,98; Bₑ = 10,5934; αₑ = 0,3072 cm⁻¹` }],
    nhanRong: 'Độ phân giải của máy' },
  // Hai vân 514 và 590 nm chồng chân nhau: biên độ từng vân được giải sao cho tổng đúng bằng ε đo được (2660 và 1850)
  'beer': { loai: 'uv', truc: [29500, 5800], nmTruc: true, rong: 3200, epsilon: true, nongDo: [0.2, 4, 2],
    pho: [{ ten: 'Fe(S₂CNEt₂)₃ trong CHCl₃', nguon: `${MI}, bài 11.29 (ε tính từ A với l = 1,00 cm)`,
      van: [[nm(350), 11700, 'ε = 11 700'], [nm(514), 2584, 'ε = 2660', 2800], [nm(590), 1570, 'ε = 1850', 2400], [nm(1540), 8, 'ε = 8', 1500]] }] },
  'ccl4': { loai: 'raman', truc: [900, -900], rong: 14, khoangRong: [6, 60], tinh: 'phanStokes', laser: 22938, nhiet: [100, 600, 298],
    pho: [{ ten: 'CCl₄ (lỏng)', nguon: `${HB}, Hình 3-2 (vạch kích thích 22 938 cm⁻¹)`,
      van: [[218, .8, 'biến dạng, E'], [314, .8, 'biến dạng, T₂'], [459, 1, 'hoá trị đối xứng, A₁'], [762, .3, 'vùng T₂ (cộng hưởng Fermi)'], [790, .3, 'vùng T₂ (cộng hưởng Fermi)']] }] },
  'ptcl4': { loai: 'ir', truc: [420, 80], rong: 12, khoangRong: [5, 40], pho: [
    { ten: '[PtCl₄]²⁻', nguon: `${HC}, Bảng 4.2`, van: [[147, 1, 'ν₃, A₂u'], [313, 1, 'ν₆, Eu'], [165, 1, 'ν₇, Eu']] },
    { ten: '[PdCl₄]²⁻', nguon: `${HC}, Bảng 4.2`, van: [[150, 1, 'ν₃, A₂u'], [321, 1, 'ν₆, Eu'], [161, 1, 'ν₇, Eu']] }] },

  /* ---------- Tuần 3 ---------- */
  'co2': { loai: 'ir', xep: true, truc: [2500, 500], rong: 25, khoangRong: [8, 80], pho: [
    { ten: 'CO₂, phổ IR', loai: 'ir', nguon: `${HB}, mục 3-5, 3-6`, van: [[2349, 1, 'ν₃, Σu⁺, hoá trị bất đối xứng'], [667, 1, 'ν₂, Πu, biến dạng']] },
    { ten: 'CO₂, phổ Raman', loai: 'raman', nguon: `${HB}, mục 3-5, 3-6`, van: [[1388, 1, 'ν₁ và 2ν₂ (cộng hưởng Fermi), Σg⁺'], [1286, .7, 'ν₁ và 2ν₂ (cộng hưởng Fermi), Σg⁺']] }] },
  'xef4': { loai: 'ir', xep: true, truc: [700, 100], rong: 12, khoangRong: [5, 40], pho: [
    { ten: 'XeF₄, phổ IR', loai: 'ir', nguon: `${HC}, mục 3.7`, van: [[586, 1, 'hoá trị Xe–F, Eu'], [291, 1, 'loại u'], [161, 1, 'loại u']] },
    { ten: 'XeF₄, phổ Raman', loai: 'raman', nguon: `Tsao và cộng sự, 1971; trích theo ${HB}, mục 3-9`, van: [[554, 1, 'hoá trị Xe–F, loại g'], [524, 1, 'hoá trị Xe–F, loại g'], [218, .7, 'loại g']] }] },
  'co-bat-dien': { loai: 'ir', truc: [2300, 1750], rong: 14, khoangRong: [5, 40], do: true, pho: [
    { ten: 'CO tự do', nguon: `${HC}, mục 24.2`, van: [[2143, 1, 'ν(CO)']] },
    { ten: '[Fe(CO)₆]²⁺', nguon: `${HC}, Bảng 24.1`, van: [[2204, 1, 'ν(CO), T₁u']] },
    { ten: '[Mn(CO)₆]⁺', nguon: `${HC}, Bảng 24.1`, van: [[2101, 1, 'ν(CO), T₁u']] },
    { ten: 'Cr(CO)₆', nguon: `${HC}, Bảng 24.1`, van: [[1981, 1, 'ν(CO), T₁u']] },
    { ten: '[V(CO)₆]⁻', nguon: `${HC}, Bảng 24.1`, van: [[1859, 1, 'ν(CO), T₁u']] }] },
  'mo-co3l3': { loai: 'ir', xep: true, truc: [2150, 1800], rong: 14, khoangRong: [5, 40], do: true, pho: [['PF₃', 2090, 2055], ['PCl₃', 2040, 1991], ['PClPh₂', 1977, 1885], ['PMe₃', 1945, 1854]].map(([l, a, b]) =>
    ({ ten: `fac-Mo(CO)₃(${l})₃`, nguon: `${MI}, Bảng 13.11`, van: [[a, 1, 'ν(CO)'], [b, 1, 'ν(CO)']] })) },
  'fe2co9': { loai: 'ir', xep: true, truc: [2150, 1750], rong: 14, khoangRong: [5, 40], pho: [
    { ten: 'Fe(CO)₅', nguon: `${HC}, bài 24.8`, van: [[2025, 1, 'CO đầu mạch'], [2000, 1, 'CO đầu mạch']] },
    { ten: 'Fe₂(CO)₉', nguon: `${MI}, Hình 13.14`, van: [[2082, 1, 'CO đầu mạch'], [2019, 1, 'CO đầu mạch'], [1829, 1, 'CO cầu nối']] }] },
  'sulfate': { loai: 'ir', xep: true, truc: [1240, 900], rong: 32, khoangRong: [12, 70], pho: [
    { ten: '[Co(NH₃)₆]₂(SO₄)₃·5H₂O', nguon: `${NA}, Bảng III-23`, van: [[1135, 1, 'ν₃ (1130–1140), ion cầu ngoại', 55], [973, .1, 'ν₁, rất yếu']] },
    { ten: '[Co(NH₃)₅(OSO₃)]Br', nguon: `${NA}, Bảng III-23`, van: [[1130, 1, 'ν₃ (1117–1143)'], [1038, 1, 'ν₃ (1032–1044)'], [970, .5, 'ν₁, hết bị cấm', 20]] },
    { ten: 'Sulfate cầu nối hai Co(III)', nguon: `${NA}, Bảng III-23`, van: [[1170, 1, 'ν₃'], [1105, 1, 'ν₃'], [1055, 1, 'ν₃ (1050–1060)'], [995, .5, 'ν₁, hết bị cấm', 20]] }] },
  'carbonate': { loai: 'ir', xep: true, truc: [1700, 620], rong: 28, khoangRong: [12, 70], pho: [
    { ten: '[Co(NH₃)₅(CO₃)]Br, một càng', nguon: `${NA}, Bảng III-26`, van: [[1453, 1, 'ν₃, B₂'], [1373, 1, 'ν₃, A₁'], [1070, .4, 'ν₁, A₁'], [850, .5, 'ν₂, B₁'], [756, .4, 'ν₄, A₁'], [678, .4, 'ν₄, B₂']] },
    { ten: '[Co(NH₃)₄(CO₃)]Cl, hai càng', nguon: `${NA}, Bảng III-26`, van: [[1593, 1, 'ν₃, A₁, C=O ngoài vòng'], [1265, 1, 'ν₃, B₂'], [1030, .4, 'ν₁, A₁'], [834, .5, 'ν₂, B₁'], [760, .4, 'ν₄, A₁'], [673, .4, 'ν₄, B₂']] }] },
  'nitrite': { loai: 'ir', xep: true, truc: [1600, 560], rong: 26, khoangRong: [10, 60], pho: [
    { ten: 'K₃[Co(NO₂)₆], gắn qua N', nguon: `${NA}, Bảng III-11`, van: [[1386, 1, 'νas(NO₂)'], [1332, 1, 'νs(NO₂)'], [827, .6, 'δ(ONO)'], [637, .4, 'ρw(NO₂)']] },
    { ten: '[Co(NH₃)₅(ONO)]Cl₂, gắn qua O', nguon: `${NA}, Bảng III-12`, van: [[1468, 1, 'ν(N=O)'], [1065, 1, 'ν(N–O)'], [825, .6, 'δ(ONO)']] }] },
  'anion': { loai: 'ir', xep: true, truc: [1700, 450], rong: 30, khoangRong: [12, 90], do: true, hien: [0, 1, 2], pho: [
    { ten: 'CO₃²⁻ (CaCO₃)', nguon: `${HC}, Bảng 4.2`, van: [[1460, 1, 'ν₃, E′ (1429–1492, rộng)', 110], [879, .6, 'ν₂, A₂″'], [706, .5, 'ν₄, E′']] },
    { ten: 'NO₃⁻ (NaNO₃)', nguon: `${HC}, Bảng 4.2`, van: [[1405, 1, 'ν₃, E′'], [831, .6, 'ν₂, A₂″'], [692, .5, 'ν₄, E′']] },
    { ten: 'SO₄²⁻', nguon: `${HC}, Bảng 4.2`, van: [[1105, 1, 'ν₃, T₂'], [611, .6, 'ν₄, T₂']] },
    { ten: 'ClO₄⁻', nguon: `${HC}, Bảng 4.2`, van: [[1119, 1, 'ν₃, T₂'], [625, .6, 'ν₄, T₂']] },
    { ten: 'PO₄³⁻', nguon: `${HC}, Bảng 4.2`, van: [[1017, 1, 'ν₃, T₂'], [567, .6, 'ν₄, T₂']] },
    { ten: 'BF₄⁻', nguon: `${HC}, Bảng 4.2`, van: [[1070, 1, 'ν₃, T₂'], [533, .6, 'ν₄, T₂']] },
    { ten: 'PF₆⁻', nguon: `${HC}, Bảng 4.2`, van: [[865, 1, 'ν₃, T₁u'], [559, .6, 'ν₄, T₁u']] }] },

  /* ---------- Tuần 4 ---------- */
  'sf6': { loai: 'ir', truc: [1100, 450], rong: 16, khoangRong: [6, 50], pho: [{ ten: 'SF₆', nguon: `${HC}, mục 3.7`, van: [[939, 1, 'hoá trị S–F, T₁u'], [614, .7, 'biến dạng, T₁u']] }] },
  'co-tu-dien': { loai: 'ir', truc: [2200, 1700], rong: 14, khoangRong: [5, 40], pho: [
    { ten: 'CO tự do', nguon: `${HC}, mục 24.2`, van: [[2143, 1, 'ν(CO)']] },
    { ten: 'Ni(CO)₄', nguon: `${HC}, Bảng 24.1`, van: [[2060, 1, 'ν(CO), T₂']] },
    { ten: '[Co(CO)₄]⁻', nguon: `${HC}, Bảng 24.1`, van: [[1890, 1, 'ν(CO), T₂']] },
    { ten: '[Fe(CO)₄]²⁻', nguon: `${HC}, Bảng 24.1`, van: [[1790, 1, 'ν(CO), T₂']] }] },
  'asp3': { loai: 'raman', truc: [650, 250], rong: 9, khoangRong: [4, 40], pho: [{ ten: 'AsP₃', nguon: `${MI}, bài 4.32`, van: [[557, 1, 'vạch 1'], [428, 1, 'vạch 2'], [345, 1, 'vạch 3'], [313, 1, 'vạch 4']] }] },
  'ca1': { loai: 'ir', xep: true, truc: [2100, 1950], rong: 9, khoangRong: [3, 40], pho: [
    { ten: 'Fe(CO)(PF₃)₄', nguon: `${MI}, bài 13.26`, van: [[2038, 1, 'ν(CO)'], [2009, 1, 'ν(CO)']] },
    { ten: 'Fe(CO)₅', nguon: `${MI}, bài 13.26`, van: [[2025, 1, 'ν(CO)'], [2000, 1, 'ν(CO)']] }] },
  'ca2': { loai: 'ir', truc: [2220, 2040], rong: 9, khoangRong: [3, 40], pho: [{ ten: '[Fe(CO)₃(CN)₃]⁻', nguon: `${HC}, mục 3.7; mạnh, yếu theo sách`, van: [[2121, 1, 'mạnh'], [2096, 1, 'mạnh'], [2162, .35, 'yếu hơn'], [2140, .35, 'yếu hơn']] }] },
  'ca3': { loai: 'ir', xep: true, truc: [2020, 1680], rong: 14, khoangRong: [5, 40], pho: [
    { ten: 'Phức trityl titanium tetracarbonyl', nguon: `${MI}, bài 4.35`, van: [[1932, 1, 'ν(CO)'], [1810, 1, 'ν(CO)']] },
    { ten: '[Ti(CO)₆]²⁻', nguon: `${MI}, mục 13.4.1`, van: [[1748, 1, 'ν(CO)']] }] },

  /* ---------- Tuần 5 ---------- */
  'mau-ion': { loai: 'uv', truc: [28000, 9000], rong: 4500, pho: [
    { ten: '[Cu(H₂O)₆]²⁺', nguon: `${MI}, mục 11.1`, van: [[12500, 1, 'd–d', 4800]] },
    { ten: '[Ti(OH₂)₆]³⁺', nguon: `${HC}, mục 20.3`, van: [[20300, 1, 'd–d']] }] },
  'ni-nuoc': { loai: 'uv', truc: [30000, 6000], rong: 3500, pho: [{ ten: '[Ni(H₂O)₆]²⁺', nguon: `${MI}, bài 11.30`, van: [[8500, 1, 'd–d, ν₁'], [15400, 1, 'd–d, ν₂'], [26000, 1, 'd–d, ν₃', 4200]] }] },
  'oxo': { loai: 'uv', truc: [54000, 13500], rong: 4000, hien: [0, 1, 2], pho: [['[MnO₄]⁻', 528], ['[TcO₄]⁻', 286], ['[ReO₄]⁻', 227], ['[CrO₄]²⁻', 373], ['[MoO₄]²⁻', 225], ['[WO₄]²⁻', 199]].map(([ten, l]) =>
    ({ ten, nguon: `${HC}, mục 20.7`, van: [[nm(l), 1, 'LMCT, O → M']] })) },
  'mlct': { loai: 'uv', truc: [27000, 14000], rong: 3500, pho: [['[Fe(bpy)₃]²⁺', 520], ['[Fe(phen)₃]²⁺', 510], ['[Ru(bpy)₃]²⁺', 452]].map(([ten, l]) => ({ ten, nguon: `${HC}, mục 20.7`, van: [[nm(l), 1, 'MLCT, M → π*']] })) },
  'iod': { loai: 'uv', truc: [48000, 13500], nmTruc: true, rong: 3600, ganDung: true, pho: [
    { ten: 'I₂ trong hexane', nguon: `${MI}, Hình 6.11`, van: [[nm(520), 1, 'π* → σ* của I₂'], [nm(225), 1, 'chuyển điện tích']] },
    { ten: 'I₂ trong benzene', nguon: `${MI}, Hình 6.11`, van: [[nm(500), 1, 'π* → σ* của I₂'], [nm(300), 1, 'chuyển điện tích']] },
    { ten: 'I₂ trong methanol', nguon: `${MI}, Hình 6.11`, van: [[nm(450), 1, 'π* → σ* của I₂'], [nm(240), 1, 'chuyển điện tích'], [nm(290), .5, 'vai']] },
    { ten: 'I₂ trong dung dịch KI', nguon: `${MI}, Hình 6.11`, van: [[nm(360), 1, 'vân khả kiến đã dịch sang tử ngoại gần']] }] },
  'ban-dan': { loai: 'bo', truc: [48000, 11000], nmTruc: true, rong: 900, khoangRong: [300, 3000], hien: [0, 2, 3], nhanRong: 'Độ dốc của bờ', pho: [['ZnS', 3.80], ['SnO₂', 3.6], ['ZnSe', 2.713], ['CdS', 2.485], ['CdSe', 1.751]].map(([ten, e]) =>
    ({ ten, nguon: 'Eg theo bảng ở Ví dụ 10', van: [[e * 8065.54, 1, `Eg = ${String(e).replace('.', ',')} eV`]] })) },

  /* ---------- Tuần 6 ---------- */
  'co-nuoc': { loai: 'uv', truc: [26000, 5000], rong: 3200, pho: [{ ten: '[Co(H₂O)₆]²⁺', nguon: `${MI}, bài tập 11.8`, van: [[8100, .5, '⁴T₁g(F) → ⁴T₂g'], [16000, .15, '⁴T₁g(F) → ⁴A₂g (vai)', 2600], [19400, 1, '⁴T₁g(F) → ⁴T₁g(P)', 3400]] }] },
  'ti-vai': { loai: 'uv', truc: [28000, 11000], rong: 3600, pho: [{ ten: '[Ti(H₂O)₆]³⁺', nguon: `${HC}, bài 20.22`, van: [[nm(490), 1, '²T₂g → ²Eg'], [nm(580), .62, '²T₂g → ²Eg (vai, Jahn–Teller)']] }] },
  'ni-ba-phuc': { loai: 'uv', xep: true, truc: [33000, 6000], rong: 3300, do: true, pho: [['[Ni(H₂O)₆]²⁺', 8500, 15400, 26000, 'bài 11.30'], ['[Ni(NH₃)₆]²⁺', 10750, 17500, 28200, 'bài 11.30'], ['[Ni(en)₃]²⁺', 11200, 18350, 29000, 'bài 11.14']].map(([ten, a, b, c, n]) =>
    ({ ten, nguon: `${MI}, ${n}`, van: [[a, 1, 'ν₁: ³A₂g → ³T₂g (= Δo)'], [b, 1, 'ν₂: ³A₂g → ³T₁g(F)'], [c, 1, 'ν₃: ³A₂g → ³T₁g(P)']] })) },
  'cr-v': { loai: 'uv', xep: true, truc: [30000, 12000], rong: 3300, pho: [
    { ten: '[Cr(C₂O₄)₃]³⁻', nguon: `${MI}, bài 11.14`, van: [[17400, 1, '⁴A₂g → ⁴T₂g (= Δo)'], [23600, 1, '⁴A₂g → ⁴T₁g(F)']] },
    { ten: '[V(H₂O)₆]³⁺', nguon: `${MI}, ví dụ 11.6, 11.8`, van: [[17800, 1, '³T₁g(F) → ³T₂g'], [25700, 1, '³T₁g(F) → ³T₁g(P)']] }] },
  'x-uv': { loai: 'uv', truc: [33000, 7000], rong: 3300, pho: [{ ten: 'Chất X trong nước', nguon: `${MI}, bài 11.14`, van: [[11200, 1, 'vân 1'], [18350, 1, 'vân 2'], [29000, 1, 'vân 3']] }] },
  'x-ir': { loai: 'ir', truc: [1300, 900], rong: 60, khoangRong: [20, 120], giaDinh: true, pho: [{ ten: 'Chất X (rắn)', nguon: 'Dữ kiện giả định của đề bài', van: [[1100, 1, 'vùng hoá trị S–O']] }] },
};
