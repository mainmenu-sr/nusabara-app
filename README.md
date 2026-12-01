# Nusabara Supply Chain

Aplikasi web (Next.js + Supabase + Vercel) untuk penjualan, invoice, pembelian, stok FIFO, kas, piutang, laporan, dan bukti.

- Database: tabel `nsb_*` dan view `nsb_v_*` di Supabase (FIFO, piutang, dan laporan dihitung di database).
- Akses: hanya email yang terdaftar di tabel `nsb_owner`.
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
