let bdt;
export const bangDT = async () => (bdt ||= await (await fetch('du-lieu/pho/bang-dac-trung.json')).json());
export const soAm = n => String(n).replace('-', '−');
