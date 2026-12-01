import { supa } from '@/lib/supabase';
import { rp, bulan, num } from '@/lib/format';

export default async function Dashboard() {
  const db = await supa();
  const [{ data: keu }, { data: inv }, { data: stok }] = await Promise.all([
    db.from('nsb_v_keuangan').select('*').order('bln'),
    db.from('nsb_v_invoice').select('*'),
    db.from('nsb_v_stok').select('*').order('sku'),
  ]);
  const bln = keu ?? [];
  const now = bln[bln.length - 1];
  const piutang = (inv ?? []).reduce((a: number, r: any) => a + Number(r.sisa), 0);
  const belum = (inv ?? []).filter((r: any) => Number(r.sisa) > 0);
  const telat = belum.filter((r: any) => Number(r.hari_terlambat) > 0).length;
  const persediaan = (stok ?? []).reduce((a: number, r: any) => a + Number(r.nilai_persediaan), 0);
  const menipis = (stok ?? []).filter((r: any) => Number(r.stok_masuk) > 0 && Number(r.sisa_stok) < Number(r.stok_min));
  const maxP = Math.max(1, ...bln.map((b: any) => Number(b.penjualan)));
  return (
    <>
      <h2>Dashboard</h2>
      <p className="sub">Ringkasan usaha {now ? '· bulan ' + bulan(now.bln) : ''}</p>
      <div className="grid">
        <div className="kpi"><small>Penjualan bulan ini</small><b>Rp {rp(now?.penjualan)}</b></div>
        <div className="kpi"><small>Laba kotor bulan ini</small><b>Rp {rp(now?.laba_kotor)}</b></div>
        <div className="kpi"><small>Piutang berjalan</small><b>Rp {rp(piutang)}</b><div className="sub" style={{ margin: 0 }}>{belum.length} invoice · {telat} terlambat</div></div>
        <div className="kpi"><small>Nilai persediaan</small><b>Rp {rp(persediaan)}</b></div>
        <div className="kpi"><small>Saldo kas</small><b>Rp {rp(now?.saldo_akhir)}</b></div>
        <div className="kpi"><small>Stok menipis</small><b>{menipis.length} barang</b></div>
      </div>
      <div className="card">
        <h3>Penjualan & laba per bulan</h3>
        <table>
          <thead><tr><th>Bulan</th><th>Penjualan</th><th className="r">Penjualan (Rp)</th><th className="r">Laba bersih (Rp)</th></tr></thead>
          <tbody>
            {bln.map((b: any) => (
              <tr key={b.bln}>
                <td>{bulan(b.bln)}</td>
                <td style={{ width: '40%' }}><div className="bar"><i style={{ width: (Number(b.penjualan) / maxP) * 100 + '%' }} /></div></td>
                <td className="r">{rp(b.penjualan)}</td>
                <td className="r">{rp(b.laba_bersih)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {menipis.length > 0 && (
        <div className="card">
          <h3>Perlu dibeli lagi</h3>
          <table>
            <thead><tr><th>Barang</th><th className="r">Sisa</th><th className="r">Minimum</th></tr></thead>
            <tbody>{menipis.map((r: any) => <tr key={r.sku}><td>{r.nama} {r.ukuran}</td><td className="r">{num(r.sisa_stok)} {r.satuan}</td><td className="r">{num(r.stok_min)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
