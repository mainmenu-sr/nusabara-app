import { supa } from '@/lib/supabase';
import { rp, num } from '@/lib/format';

export default async function Stok() {
  const db = await supa();
  const { data } = await db.from('nsb_v_stok').select('*').order('sku');
  const total = (data ?? []).reduce((a: number, r: any) => a + Number(r.nilai_persediaan), 0);
  return (
    <>
      <h2>Stok</h2>
      <p className="sub">Nilai persediaan dihitung dari sisa tiap pembelian dikali HPP pembelian itu (FIFO: stok terlama keluar lebih dulu).</p>
      <div className="grid"><div className="kpi"><small>Total nilai persediaan</small><b>Rp {rp(total)}</b></div></div>
      <div className="card">
        <table>
          <thead><tr><th>SKU</th><th>Barang</th><th>Satuan</th><th className="r">Masuk</th><th className="r">Keluar</th><th className="r">Sisa</th><th className="r">Nilai persediaan</th><th className="r">HPP rata-rata sisa</th><th className="r">Min</th><th>Status</th></tr></thead>
          <tbody>
            {(data ?? []).map((r: any) => {
              const status = Number(r.stok_masuk) === 0 ? 'Belum ada pembelian' : Number(r.sisa_stok) < Number(r.stok_min) ? 'MENIPIS' : 'Aman';
              return (
                <tr key={r.sku}>
                  <td>{r.sku}</td><td>{r.nama} {r.ukuran}</td><td>{r.satuan}</td>
                  <td className="r">{num(r.stok_masuk)}</td><td className="r">{num(r.stok_keluar)}</td><td className="r"><b>{num(r.sisa_stok)}</b></td>
                  <td className="r">{rp(r.nilai_persediaan)}</td><td className="r">{rp(r.hpp_rata)}</td><td className="r">{num(r.stok_min)}</td>
                  <td><span className={'tag ' + (status === 'Aman' ? 'ok' : status === 'MENIPIS' ? 'bad' : '')}>{status}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
