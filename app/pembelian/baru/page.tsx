import { supa } from '@/lib/supabase';
import { today } from '@/lib/format';
import ItemsEditor from '@/components/ItemsEditor';
import FileInput from '@/components/FileInput';
import { simpanPembelian } from '../../actions';

export default async function Baru({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const db = await supa();
  const [{ data: sup }, { data: prod }, { data: set }] = await Promise.all([
    db.from('nsb_supplier').select('nama').order('nama'),
    db.from('nsb_produk').select('sku,nama,ukuran,satuan,harga_jual').order('sku'),
    db.from('nsb_settings').select('value').eq('key', 'ppn_pembelian').maybeSingle(),
  ]);
  return (
    <>
      <h2>Input faktur pembelian</h2>
      <p className="sub">Satu faktur boleh berisi beberapa barang. HPP dihitung dari total bayar (termasuk PPN) dibagi qty.</p>
      {error && <div className="err">{error}</div>}
      <form action={simpanPembelian} className="card">
        <div className="row">
          <div><label>Tanggal</label><input type="date" name="tanggal" defaultValue={today()} required /></div>
          <div><label>No. Faktur</label><input name="no_faktur" required /></div>
          <div><label>Supplier</label>
            <select name="supplier" required><option value="">Pilih…</option>{(sup ?? []).map((p: any) => <option key={p.nama}>{p.nama}</option>)}</select></div>
          <div><label>PPN (%)</label><input type="number" step="any" name="ppn_pct" defaultValue={set?.value ?? '11'} /></div>
        </div>
        <div className="row"><FileInput name="struk" label="Foto / PDF struk pembelian (opsional, otomatis tersimpan di Bukti)" /></div>
        <ItemsEditor mode="beli" produk={(prod ?? []) as any} />
        <button>Simpan faktur</button>
      </form>
    </>
  );
}
