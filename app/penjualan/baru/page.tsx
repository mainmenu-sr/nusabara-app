import { supa } from '@/lib/supabase';
import { today } from '@/lib/format';
import ItemsEditor from '@/components/ItemsEditor';
import { simpanPenjualan } from '../../actions';

export default async function Baru({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const db = await supa();
  const [{ data: pel }, { data: prod }] = await Promise.all([
    db.from('nsb_pelanggan').select('nama').order('nama'),
    db.from('nsb_produk').select('sku,nama,ukuran,satuan,harga_jual').gt('harga_jual', 0).order('sku'),
  ]);
  return (
    <>
      <h2>Invoice baru</h2>
      <p className="sub">Nomor invoice dibuat otomatis. Harga memakai harga master kecuali diisi harga khusus.</p>
      {error && <div className="err">{error}</div>}
      <form action={simpanPenjualan} className="card">
        <div className="row">
          <div><label>Tanggal</label><input type="date" name="tanggal" defaultValue={today()} required /></div>
          <div><label>Pelanggan</label>
            <select name="pelanggan" required><option value="">Pilih…</option>{(pel ?? []).map((p: any) => <option key={p.nama}>{p.nama}</option>)}</select></div>
          <div><label>Jatuh tempo</label><input type="date" name="jatuh_tempo" /></div>
        </div>
        <ItemsEditor mode="jual" produk={(prod ?? []) as any} />
        <button>Simpan & lihat invoice</button>
      </form>
    </>
  );
}
