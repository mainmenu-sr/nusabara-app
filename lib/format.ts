const nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

export const rp = (n: any) => {
  const v = Number(n ?? 0);
  if (!isFinite(v) || Math.abs(v) < 0.5) return '-';
  return (v < 0 ? '-' : '') + nf.format(Math.abs(Math.round(v)));
};
export const num = (n: any) => nf.format(Number(n ?? 0));

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const tgl = (d: any) => {
  if (!d) return '';
  const [y, m, dd] = String(d).slice(0, 10).split('-');
  return `${dd}/${m}/${y}`;
};
export const bulan = (d: any) => {
  const [y, m] = String(d).slice(0, 10).split('-');
  return `${BULAN[Number(m) - 1]} ${y}`;
};
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const roman = (m: number) => ROMAN[m - 1];
export const today = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
