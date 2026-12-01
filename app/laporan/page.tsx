import { supa } from '@/lib/supabase';
import { rp, bulan } from '@/lib/format';

const LABA: [string, string][] = [
  ['Penjualan', 'penjualan'], ['HPP (FIFO)', 'hpp'], ['Laba kotor', 'laba_kotor'], ['Beban', 'beban'],
  ['Pendapatan lain (tanpa pelanggan)', 'pendapatan_lain'], ['Laba bersih', 'laba_bersih'],
];
const ALIR: [string, string][] = [
  ['Pembayaran pelanggan', 'kas_pelanggan'], ['Pendapatan lain', 'pendapatan_lain'], ['Modal', 'modal'],
  ['Hutang diterima', 'hutang_diterima'], ['Lain-lain masuk', 'lain_masuk'], ['Total masuk', 'total_masuk'],
  ['Pembelian barang', 'pembelian_barang'], ['Beban', 'beban'], ['Harta', 'harta'], ['Hutang dibayar', 'hutang_dibayar'],
  ['Lain-lain keluar', 'lain_keluar'], ['Total keluar', 'total_keluar'], ['Saldo akhir', 'saldo_akhir'],
];
const BOLD = ['laba_kotor', 'laba_bersih', 'total_masuk', 'total_keluar', 'saldo_akhir'];

function Tbl({ title, rows, data }: { title: string; rows: [string, string][]; data: any[] }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <table>
        <thead><tr><th></th>{data.map((b) => <th key={b.bln} className="r">{bulan(b.bln)}</th>)}</tr></thead>
        <tbody>
          {rows.map(([l, k]) => (
            <tr key={k + l} style={BOLD.includes(k) ? { fontWeight: 700, background: '#f4f6fa' } : undefined}>
              <td>{l}</td>{data.map((b) => <td key={b.bln} className="r">{rp(b[k])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Laporan() {
  const db = await supa();
  const { data } = await db.from('nsb_v_keuangan').select('*').order('bln');
  const d = data ?? [];
  return (
    <>
      <h2>Laporan keuangan</h2>
      <p className="sub">Laba rugi dan arus kas per bulan, otomatis dari Penjualan, Pembelian, dan Kas.</p>
      <Tbl title="Laba rugi" rows={LABA} data={d} />
      <Tbl title="Arus kas" rows={ALIR} data={d} />
    </>
  );
}
