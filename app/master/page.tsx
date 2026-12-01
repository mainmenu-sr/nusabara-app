import { supa } from '@/lib/supabase';
import { rp } from '@/lib/format';
import { tambahProduk, tambahPelanggan, tambahSupplier } from '../actions';

export default async function Master({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const db = await supa();
  const [{ data: prod }, { data: pel }, { data: sup }] = await Promise.all([
    db.from('nsb_produk').select('*').order('sku'),
    db.from('nsb_pelanggan').select('*').order('nama'),
    db.from('nsb_supplier').select('*').order('nama'),
  ]);
  return (
    <>
      <h2>Master data</h2>
      <p className="sub">Tambah atau ubah produk, pelanggan, dan supplier. Mengisi SKU / nama yang sudah ada akan memperbarui datanya.</p>
      {error && <div className="err">{error}</div>}

      <div className="card">
        <h3>Produk</h3>
        <table>
          <thead><tr><th>SKU</th><th>Nama</th><th>Kategori</th><th>Merek</th><th>Ukuran</th><th>Satuan</th><th className="r">Harga jual</th><th className="r">Stok min</th></tr></thead>
          <tbody>{(prod ?? []).map((p: any) => <tr key={p.sku}><td>{p.sku}</td><td>{p.nama}</td><td>{p.kategori}</td><td>{p.merek}</td><td>{p.ukuran}</td><td>{p.satuan}</td><td className="r">{rp(p.harga_jual)}</td><td className="r">{p.stok_min}</td></tr>)}</tbody>
        </table>
        <form action={tambahProduk} style={{ marginTop: 14 }}>
          <div className="row">
            <div><label>SKU</label><input name="sku" required /></div><div><label>Nama</label><input name="nama" required /></div>
            <div><label>Kategori</label><input name="kategori" /></div><div><label>Merek</label><input name="merek" /></div>
            <div><label>Ukuran</label><input name="ukuran" /></div><div><label>Satuan</label><input name="satuan" /></div>
            <div><label>Harga jual</label><input type="number" name="harga_jual" defaultValue="0" /></div><div><label>Stok minimum</label><input type="number" name="stok_min" defaultValue="0" /></div>
          </div>
          <button>Simpan produk</button>
        </form>
      </div>

      <div className="card">
        <h3>Pelanggan</h3>
        <table>
          <thead><tr><th>Nama</th><th>Nama di invoice</th><th>Alamat</th><th>Telepon</th></tr></thead>
          <tbody>{(pel ?? []).map((p: any) => <tr key={p.nama}><td>{p.nama}</td><td>{p.nama_invoice}</td><td>{p.alamat}</td><td>{p.telepon}</td></tr>)}</tbody>
        </table>
        <form action={tambahPelanggan} style={{ marginTop: 14 }}>
          <div className="row">
            <div><label>Nama</label><input name="nama" required /></div><div><label>Nama di invoice</label><input name="nama_invoice" /></div>
            <div><label>Alamat</label><input name="alamat" /></div><div><label>Telepon</label><input name="telepon" /></div>
          </div>
          <button>Simpan pelanggan</button>
        </form>
      </div>

      <div className="card">
        <h3>Supplier</h3>
        <table>
          <thead><tr><th>Nama</th><th>PIC</th><th>HP</th><th>Jenis</th><th>Kategori</th></tr></thead>
          <tbody>{(sup ?? []).map((p: any) => <tr key={p.nama}><td>{p.nama}</td><td>{p.pic}</td><td>{p.hp}</td><td>{p.jenis}</td><td>{p.kategori}</td></tr>)}</tbody>
        </table>
        <form action={tambahSupplier} style={{ marginTop: 14 }}>
          <div className="row">
            <div><label>Nama perusahaan</label><input name="nama" required /></div><div><label>PIC</label><input name="pic" /></div>
            <div><label>No. HP</label><input name="hp" /></div><div><label>Jenis</label><input name="jenis" /></div><div><label>Kategori produk</label><input name="kategori" /></div>
          </div>
          <button>Simpan supplier</button>
        </form>
      </div>
    </>
  );
}
