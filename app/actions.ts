'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supa } from '@/lib/supabase';
import { roman } from '@/lib/format';

const s = (v: FormDataEntryValue | null) => (v == null ? '' : String(v).trim());
const n = (v: FormDataEntryValue | null) => Number(String(v ?? '0').replace(/[^0-9.\-]/g, '')) || 0;

export async function login(formData: FormData) {
  const db = await supa();
  const { error } = await db.auth.signInWithPassword({ email: s(formData.get('email')), password: s(formData.get('password')) });
  if (error) redirect('/login?error=' + encodeURIComponent('Email atau password salah'));
  redirect('/');
}

export async function logout() {
  const db = await supa();
  await db.auth.signOut();
  redirect('/login');
}

function fail(path: string, msg: string): never {
  redirect(`${path}?error=${encodeURIComponent(msg)}`);
}

export async function simpanPenjualan(formData: FormData) {
  const db = await supa();
  const tanggal = s(formData.get('tanggal'));
  const pelanggan = s(formData.get('pelanggan'));
  const jatuh = s(formData.get('jatuh_tempo')) || null;
  let items: any[] = [];
  try { items = JSON.parse(s(formData.get('items'))); } catch {}
  items = items.filter((i) => i.sku && Number(i.qty) > 0);
  if (!tanggal || !pelanggan || items.length === 0) fail('/penjualan/baru', 'Lengkapi tanggal, pelanggan, dan minimal satu barang.');

  const { data: all } = await db.from('nsb_penjualan').select('no_invoice');
  let max = 0;
  (all ?? []).forEach((r: any) => {
    const m = /^INV\/NSB\/(\d+)\//.exec(r.no_invoice);
    if (m) max = Math.max(max, Number(m[1]));
  });
  const [y, m] = tanggal.split('-').map(Number);
  const no = `INV/NSB/${String(max + 1).padStart(3, '0')}/${roman(m)}/${y}`;

  const rows = items.map((i) => ({
    tanggal, no_invoice: no, pelanggan, sku: i.sku, qty: Number(i.qty), jatuh_tempo: jatuh,
    harga_khusus: i.harga_khusus ? Number(i.harga_khusus) : null,
  }));
  const { error } = await db.from('nsb_penjualan').insert(rows);
  if (error) fail('/penjualan/baru', error.message);
  revalidatePath('/', 'layout');
  redirect('/invoice/' + encodeURIComponent(no));
}

export async function hapusInvoice(formData: FormData) {
  const db = await supa();
  await db.from('nsb_penjualan').delete().eq('no_invoice', s(formData.get('no')));
  revalidatePath('/', 'layout');
  redirect('/penjualan');
}

export async function simpanPembelian(formData: FormData) {
  const db = await supa();
  const tanggal = s(formData.get('tanggal'));
  const no_faktur = s(formData.get('no_faktur'));
  const supplier = s(formData.get('supplier'));
  const ppn = n(formData.get('ppn_pct'));
  let items: any[] = [];
  try { items = JSON.parse(s(formData.get('items'))); } catch {}
  items = items.filter((i) => i.sku && Number(i.qty) > 0);
  if (!tanggal || !no_faktur || !supplier || items.length === 0) fail('/pembelian/baru', 'Lengkapi tanggal, no. faktur, supplier, dan minimal satu barang.');
  const rows = items.map((i) => ({
    tanggal, no_faktur, supplier, sku: i.sku, qty: Number(i.qty), harga_kotor: Number(i.harga_kotor) || 0,
    potongan_pct: Number(i.potongan_pct) || 0, ppn_pct: ppn,
  }));
  const { error } = await db.from('nsb_pembelian').insert(rows);
  if (error) fail('/pembelian/baru', error.message);
  revalidatePath('/', 'layout');
  redirect('/pembelian');
}

export async function hapusFaktur(formData: FormData) {
  const db = await supa();
  await db.from('nsb_pembelian').delete().eq('no_faktur', s(formData.get('no')));
  revalidatePath('/', 'layout');
  redirect('/pembelian');
}

const MASUK = ['Modal', 'Pendapatan', 'Lain-lain Masuk'];
const KELUAR = ['Harta', 'Beban', 'Lain-lain Keluar'];

export async function simpanKas(formData: FormData) {
  const db = await supa();
  const jenis = s(formData.get('jenis'));
  const jumlah = n(formData.get('jumlah'));
  const arah = s(formData.get('arah'));
  const pelanggan = s(formData.get('pelanggan')) || null;
  if (!s(formData.get('tanggal')) || !jenis || jumlah <= 0) fail('/kas', 'Lengkapi tanggal, jenis, dan jumlah.');
  if (jenis === 'Pendapatan' && !pelanggan) fail('/kas', 'Untuk Pendapatan pelanggan wajib dipilih.');
  const masuk = MASUK.includes(jenis) || (jenis === 'Hutang' && arah === 'masuk');
  const { error } = await db.from('nsb_kas').insert({
    tanggal: s(formData.get('tanggal')), jenis, pelanggan: jenis === 'Pendapatan' ? pelanggan : null,
    keterangan: s(formData.get('keterangan')), masuk: masuk ? jumlah : 0, keluar: masuk ? 0 : jumlah,
  });
  if (error) fail('/kas', error.message);
  revalidatePath('/', 'layout');
  redirect('/kas');
}

export async function hapusKas(formData: FormData) {
  const db = await supa();
  await db.from('nsb_kas').delete().eq('id', Number(s(formData.get('id'))));
  revalidatePath('/', 'layout');
  redirect('/kas');
}

export async function tambahProduk(formData: FormData) {
  const db = await supa();
  const { error } = await db.from('nsb_produk').upsert({
    sku: s(formData.get('sku')), nama: s(formData.get('nama')), kategori: s(formData.get('kategori')),
    merek: s(formData.get('merek')), ukuran: s(formData.get('ukuran')), satuan: s(formData.get('satuan')),
    harga_jual: n(formData.get('harga_jual')), stok_min: n(formData.get('stok_min')),
  });
  if (error) fail('/master', error.message);
  revalidatePath('/', 'layout');
  redirect('/master');
}

export async function tambahPelanggan(formData: FormData) {
  const db = await supa();
  const nama = s(formData.get('nama'));
  const { error } = await db.from('nsb_pelanggan').upsert({
    nama, nama_invoice: s(formData.get('nama_invoice')) || nama, alamat: s(formData.get('alamat')), telepon: s(formData.get('telepon')),
  });
  if (error) fail('/master', error.message);
  revalidatePath('/', 'layout');
  redirect('/master');
}

export async function tambahSupplier(formData: FormData) {
  const db = await supa();
  const { error } = await db.from('nsb_supplier').upsert({
    nama: s(formData.get('nama')), pic: s(formData.get('pic')), hp: s(formData.get('hp')),
    jenis: s(formData.get('jenis')), kategori: s(formData.get('kategori')),
  });
  if (error) fail('/master', error.message);
  revalidatePath('/', 'layout');
  redirect('/master');
}

export async function uploadBukti(formData: FormData) {
  const db = await supa();
  const file = formData.get('file') as File | null;
  let path: string | null = null;
  if (file && file.size > 0) {
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    path = `${Date.now()}-${safe}`;
    const { error } = await db.storage.from('nsb-bukti').upload(path, file, { contentType: file.type });
    if (error) fail('/bukti', error.message);
  }
  const { data: u } = await db.auth.getUser();
  const { error } = await db.from('nsb_bukti').insert({
    jenis: s(formData.get('jenis')), no_transaksi: s(formData.get('no_transaksi')) || null,
    keterangan: s(formData.get('keterangan')), file_path: path, link_drive: s(formData.get('link_drive')) || null,
    diinput_oleh: u.user?.email ?? null,
  });
  if (error) fail('/bukti', error.message);
  revalidatePath('/bukti');
  redirect('/bukti');
}

export async function hapusBukti(formData: FormData) {
  const db = await supa();
  const path = s(formData.get('path'));
  if (path) await db.storage.from('nsb-bukti').remove([path]);
  await db.from('nsb_bukti').delete().eq('id', Number(s(formData.get('id'))));
  revalidatePath('/bukti');
  redirect('/bukti');
}
