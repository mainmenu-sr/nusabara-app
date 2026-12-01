import { supa } from '@/lib/supabase';
import { rp, tgl, today } from '@/lib/format';
import { simpanKas, hapusKas } from '../actions';

const JENIS = ['Pendapatan', 'Modal', 'Harta', 'Beban', 'Hutang', 'Lain-lain Masuk', 'Lain-lain Keluar'];

export default async function Kas({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const db = await supa();
  const [{ data }, { data: pel }] = await Promise.all([
    db.from('nsb_v_kas').select('*').order('tanggal', { ascending: false }).order('id', { ascending: false }),
    db.from('nsb_pelanggan').select('nama').order('nama'),
  ]);
  return (
    <>
      <h2>Kas</h2>
      <p className="sub">Pelanggan bayar? Pilih jenis Pendapatan, pilih pelanggan, isi jumlah. Invoice yang lunas terisi otomatis (invoice terlama dulu).</p>
      {error && <div className="err">{error}</div>}
      <form action={simpanKas} className="card">
        <h3>Catat transaksi</h3>
        <div className="row">
          <div><label>Tanggal</label><input type="date" name="tanggal" defaultValue={today()} required /></div>
          <div><label>Jenis</label><select name="jenis" required>{JENIS.map((j) => <option key={j}>{j}</option>)}</select></div>
          <div><label>Pelanggan (khusus Pendapatan)</label><select name="pelanggan"><option value="">—</option>{(pel ?? []).map((p: any) => <option key={p.nama}>{p.nama}</option>)}</select></div>
          <div><label>Arah (khusus Hutang)</label><select name="arah"><option value="masuk">Pinjaman diterima (masuk)</option><option value="keluar">Cicilan dibayar (keluar)</option></select></div>
          <div><label>Jumlah (Rp)</label><input type="number" name="jumlah" min="1" step="any" required /></div>
          <div><label>Keterangan</label><input name="keterangan" /></div>
        </div>
        <button>Simpan</button>
      </form>
      <div className="card">
        <table>
          <thead><tr><th>Tanggal</th><th>Jenis</th><th>Pelanggan</th><th>Invoice yang dibayar (otomatis)</th><th>Keterangan</th><th className="r">Masuk</th><th className="r">Keluar</th><th></th></tr></thead>
          <tbody>
            {(data ?? []).map((r: any) => (
              <tr key={r.id}>
                <td>{tgl(r.tanggal)}</td><td>{r.jenis}</td><td>{r.pelanggan}</td>
                <td style={{ maxWidth: 280 }}>{r.invoice_dibayar}</td><td>{r.keterangan}</td>
                <td className="r">{rp(r.masuk)}</td><td className="r">{rp(r.keluar)}</td>
                <td><form action={hapusKas}><input type="hidden" name="id" value={r.id} /><button className="del">Hapus</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
