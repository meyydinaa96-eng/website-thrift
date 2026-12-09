# SECOND THRIFT - Curated Vintage & Preloved Jackets

Website toko online fullstack khusus jualan thrifting jaket vintage & branded dunia (**Adidas, The North Face (TNF), dan Nike**).

### 📱 Kontak & Identitas Toko
- **Nama Toko / Brand:** SECOND THRIFT
- **Basecamp / Lokasi:** Lawang, Malang, Jawa Timur
- **Layanan COD:** **Bisa COD / Ketemuan Langsung** (Area Lawang, Singosari, & Malang sekitarnya untuk cek fisik & fitting jaket langsung)
- **Pengiriman Luar Kota:** Kirim via Ekspedisi (JNE, J&T, SiCepat, POS) ke Seluruh Indonesia
- **WhatsApp:** 0821-4319-5994 (`https://wa.me/6282143195994`)
- **Sosial Media:** secondthrift.id (Instagram & TikTok)

### 🎨 Desain & Tema
- **Warna Utama:** Biru Gelap / Navy Pekat (`#070e1b`, `#0c182d`, `#13223f`) dipadu aksen **Putih Bersih** (`#ffffff`) dan biru safir (`#2563eb`).
- **Gaya Visual:** Modern Retro Streetwear, typography tebal (Plus Jakarta Sans & Space Grotesk), badge kualitas, dan card preview elegan.

---

### 🚀 Cara Menjalankan Website

1. Buka Terminal / PowerShell di folder proyek ini:
   ```bash
   node server.js
   ```
2. Buka browser dan kunjungi:
   ```
   http://localhost:3000
   ```

---

### 🧥 Fitur Lengkap Fullstack
1. **Katalog Produk Thrifting Eksklusif (1-of-1):**
   - Brand filter instan: **Semua, Adidas, The North Face, Nike**.
   - Sortir harga (Termurah / Termahal / Drop Terbaru).
   - Live Search pencarian jaket (misal: "Nuptse", "Firebird", "Windrunner").
   - Status stok otomatis (READY 1-OF-1 vs TERJUAL/SOLD).
2. **Detail Modal Interaktif:**
   - Menampilkan kondisi jaket (misal: 9.5/10), detail bahan, tag, ukuran (P x L), dan fitur waterproof/fleece.
3. **Sistem Keranjang & Checkout Otomatis ke WhatsApp:**
   - Pembeli mengisi data nama, nomor HP, alamat pengiriman, dan metode pembayaran.
   - Pesanan disimpan ke database backend (`data.json`) dengan ID pesanan unik (`ORD-...`).
   - Format pesan detail pesanan otomatis di-generate dan langsung diarahkan ke **WhatsApp Penjual**.
   - Stok jaket langsung otomatis berkurang jika sudah di-checkout.
4. **Panel Admin Terintegrasi:**
   - Tombol **"Admin Mode"** di navigasi bar.
   - Fitur **Tambah Jaket Baru** ke etalase toko tanpa edit kode (isi judul, brand, harga, size, kondisi, foto URL).
   - Fitur **Pantau Pesanan Masuk** (melihat detail pesanan pembeli dan total bayar).
5. **No External Dependency Backend:**
   - Dibuat menggunakan Node.js core modules (`http`, `fs`, `path`, `url`), sangat ringan, stabil, dan bisa langsung dijalankan tanpa perlu instalasi modul internet tambahan.
