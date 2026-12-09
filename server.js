
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const PUBLIC_DIR = path.join(__dirname, 'public');

// Vercel menggunakan penyimpanan sementara.
// Untuk lokal, tetap menggunakan data.json di folder project.
const DB_FILE = process.env.VERCEL
  ? '/tmp/second-thrift-data.json'
  : path.join(__dirname, 'data.json');

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

// Data produk awal
const initialProducts = [
  {
    id: 1,
    title: "Adidas Originals Firebird Tracktop Navy Garis Putih",
    brand: "Adidas",
    price: 320000,
    size: "M",
    condition: "9.5/10 (Like New, tag mulus)",
    description: "Model Tracktop klasik Adidas Firebird warna navy pekat dengan garis 3-stripes putih dan logo Trefoil putih bordir tebal. Size M fit rapi, karet lengan & pinggang kencang.",
    category: "Tracktop",
    tag: "Best Seller",
    image: "/images/adidas-tracktop-navy.jpg",
    stock: 1
  },
  {
    id: 2,
    title: "The North Face Nuptse 700 Puffer Hitam",
    brand: "TNF",
    price: 890000,
    size: "XL",
    condition: "9.0/10 (Bulang sangat montok)",
    description: "Model Jaket Puffer bulu angsa The North Face Nuptse 700 warna hitam pekat dengan bordir logo TNF putih rapi. Size XL nyaman & super hangat buat outdoor maupun riding.",
    category: "Puffer",
    tag: "Rare Item",
    image: "/images/tnf-black.jpg",
    stock: 1
  },
  {
    id: 3,
    title: "Nike Windrunner Hoodie Hitam",
    brand: "Nike",
    price: 285000,
    size: "L",
    condition: "9.2/10 (No minus, no hole)",
    description: "Model Windbreaker Hoodie Nike Windrunner warna hitam pekat dengan garis V-chevron putih ikonik dan logo Swoosh putih. Size L, bahan parasut ringan & furing jaring adem.",
    category: "Windbreaker",
    tag: "Vintage",
    image: "/images/nike-windrunner-black.jpg",
    stock: 1
  },
  {
    id: 4,
    title: "The North Face Mountain Light DryVent Parka Hitam",
    brand: "TNF",
    price: 550000,
    size: "XL",
    condition: "9.3/10 (Waterproof aman, seam seal rapat)",
    description: "Model Jaket Gunung Parka TNF teknologi DryVent warna full hitam dengan logo bordir putih & tulisan DryVent di lengan. Size XL, tahan air & angin, hoodie paten.",
    category: "Outdoor",
    tag: "Outdoor Ready",
    image: "/images/tnf-mountain-black.jpg",
    stock: 1
  },
  {
    id: 5,
    title: "Nike ACG Half-Zip Fleece Pullover Navy",
    brand: "Nike",
    price: 375000,
    size: "L",
    condition: "9.4/10 (Bahan fleece lembut no bulu mati)",
    description: "Model Pullover Fleece Half-Zip Nike All Conditions Gear (ACG) warna navy solid, panel bahu hitam, resleting & logo segitiga ACG putih. Size L hangat & premium.",
    category: "Fleece",
    tag: "Rare Item",
    image: "/images/nike-acg.jpg",
    stock: 1
  }
];

// Database awal
function getDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const data = {
      storeInfo: {
        name: "SECOND THRIFT",
        tagline: "Curated Vintage & Preloved Jackets (Adidas, TNF, Nike)",
        whatsapp: "6282143195994",
        instagram: "secondthrift.id",
        address: "Lawang, Malang, Jawa Timur (Bisa COD / Ketemuan Langsung)",
        guarantee: "100% Original Guarantee & Clean Washed"
      },
      products: initialProducts,
      orders: [],
      messages: []
    };

    saveDatabase(data);
    return data;
  }

  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const data = JSON.parse(content);

    if (!Array.isArray(data.products)) data.products = initialProducts;
    if (!Array.isArray(data.orders)) data.orders = [];
    if (!Array.isArray(data.messages)) data.messages = [];

    return data;
  } catch (error) {
    console.error('Gagal membaca database:', error);

    return {
      storeInfo: {},
      products: initialProducts,
      orders: [],
      messages: []
    };
  }
}

function saveDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Gagal menyimpan database:', error);
    return false;
  }
}

// Pastikan database tersedia
getDatabase();

// API: Informasi toko
app.get('/api/info', (req, res) => {
  const db = getDatabase();
  res.json(db.storeInfo);
});

// API: Daftar produk dan filter
app.get('/api/products', (req, res) => {
  const db = getDatabase();
  let list = db.products;

  const brand = req.query.brand;
  const q = req.query.q;
  const category = req.query.category;

  if (brand && brand !== 'All') {
    list = list.filter(p =>
      p.brand.toLowerCase() === brand.toLowerCase()
    );
  }

  if (category && category !== 'All') {
    list = list.filter(p =>
      p.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (q) {
    const query = q.toLowerCase();

    list = list.filter(p =>
      p.title.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
    );
  }

  res.json(list);
});

// API: Detail produk
app.get('/api/products/:id', (req, res) => {
  const db = getDatabase();
  const id = Number(req.params.id);

  const product = db.products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({
      error: 'Produk tidak ditemukan'
    });
  }

  res.json(product);
});

// API: Tambah produk
app.post('/api/products', (req, res) => {
  const db = getDatabase();
  const item = req.body;

  if (!item.title || !item.brand) {
    return res.status(400).json({
      error: 'Nama dan brand produk wajib diisi'
    });
  }

  item.id = Date.now();
  item.stock = parseInt(item.stock, 10) || 1;
  item.price = parseInt(item.price, 10) || 0;

  db.products.unshift(item);

  if (!saveDatabase(db)) {
    return res.status(500).json({
      error: 'Gagal menyimpan produk'
    });
  }

  res.status(201).json({
    success: true,
    product: item
  });
});

// API: Hapus produk
app.delete('/api/products/:id', (req, res) => {
  const db = getDatabase();
  const id = Number(req.params.id);

  const initialLength = db.products.length;

  db.products = db.products.filter(p => p.id !== id);

  if (db.products.length === initialLength) {
    return res.status(404).json({
      error: 'Produk tidak ditemukan'
    });
  }

  if (!saveDatabase(db)) {
    return res.status(500).json({
      error: 'Gagal menghapus produk'
    });
  }

  res.json({
    success: true,
    message: 'Produk berhasil dihapus'
  });
});

// API: Checkout pesanan
app.post('/api/orders', (req, res) => {
  const db = getDatabase();
  const order = req.body;

  if (!Array.isArray(order.items) || order.items.length === 0) {
    return res.status(400).json({
      error: 'Keranjang pesanan kosong'
    });
  }

  order.id = 'ORD-' + Date.now();
  order.date = new Date().toISOString();
  order.status = 'Pending Confirmation';

  order.items.forEach(orderItem => {
    const product = db.products.find(p => p.id === orderItem.id);

    if (product) {
      product.stock = Math.max(
        0,
        product.stock - (Number(orderItem.qty) || 1)
      );
    }
  });

  db.orders.unshift(order);

  if (!saveDatabase(db)) {
    return res.status(500).json({
      error: 'Gagal menyimpan pesanan'
    });
  }

  res.status(201).json({
    success: true,
    orderId: order.id,
    order
  });
});

// API: Daftar pesanan admin
app.get('/api/orders', (req, res) => {
  const db = getDatabase();
  res.json(db.orders || []);
});

// API: Ambil pesan chat
app.get('/api/chat', (req, res) => {
  const db = getDatabase();
  const sessionId = req.query.sessionId;

  let messages = db.messages || [];

  if (sessionId) {
    messages = messages.filter(m => m.sessionId === sessionId);
  }

  res.json(messages);
});

// API: Kirim pesan chat
app.post('/api/chat', (req, res) => {
  const db = getDatabase();
  const payload = req.body;

  if (!payload.text || !payload.text.trim()) {
    return res.status(400).json({
      error: 'Pesan tidak boleh kosong'
    });
  }

  const message = {
    id: Date.now(),
    sessionId: payload.sessionId || 'guest-default',
    sender: payload.sender === 'admin' ? 'admin' : 'buyer',
    senderName: (payload.senderName || 'Pembeli').trim(),
    text: payload.text.trim(),
    date: new Date().toISOString()
  };

  db.messages.push(message);

  if (!saveDatabase(db)) {
    return res.status(500).json({
      error: 'Gagal menyimpan pesan'
    });
  }

  res.status(201).json({
    success: true,
    data: message
  });
});

// API: Pesan kontak
app.post('/api/contact', (req, res) => {
  const db = getDatabase();
  const message = req.body;

  message.id = Date.now();
  message.date = new Date().toISOString();

  db.messages.push(message);

  if (!saveDatabase(db)) {
    return res.status(500).json({
      error: 'Gagal menyimpan pesan'
    });
  }

  res.json({
    success: true,
    message: 'Pesan terkirim!'
  });
});

// File gambar, CSS, JS, dan HTML
app.use(express.static(PUBLIC_DIR));

// Halaman utama
app.get('/', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// API yang tidak ditemukan
app.use('/api', (req, res) => {
  res.status(404).json({
    error: 'API endpoint tidak ditemukan'
  });
});

// Halaman tidak ditemukan
app.use((req, res) => {
  res.status(404).send('404 - Halaman tidak ditemukan');
});

// Error handler
app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    error: 'Terjadi kesalahan pada server'
  });
});

// Untuk penggunaan lokal
if (require.main === module) {
  app.listen(PORT, () => {
    console.log('========================================');
    console.log('SECOND THRIFT SERVER BERJALAN!');
    console.log(`Website: http://localhost:${PORT}`);
    console.log(`Database: ${DB_FILE}`);
    console.log('========================================');
  });
}

// Untuk Vercel
module.exports = app;
