const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const DB_FILE = path.join(__dirname, 'data.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Sample initial data if DB file doesn't exist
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

// Inisialisasi file DB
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
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return data;
  }
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (e) {
    console.error("Gagal membaca db, generate ulang:", e);
    return { products: initialProducts, orders: [], messages: [] };
  }
}

// Inisialisasi DB saat start
getDatabase();

function saveDatabase(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// MIME types
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  // CORS & Header helper
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // API Endpoints
  if (pathname.startsWith('/api/')) {
    // 1. Get Store Info
    if (pathname === '/api/info' && req.method === 'GET') {
      const db = getDatabase();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.storeInfo));
      return;
    }

    // 2. Get Products (Filter by brand, search, category)
    if (pathname === '/api/products' && req.method === 'GET') {
      const db = getDatabase();
      let list = db.products;

      const brand = parsedUrl.query.brand;
      const q = parsedUrl.query.q;
      const category = parsedUrl.query.category;

      if (brand && brand !== 'All') {
        list = list.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
      }
      if (category && category !== 'All') {
        list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
      }
      if (q) {
        const queryLower = q.toLowerCase();
        list = list.filter(p =>
          p.title.toLowerCase().includes(queryLower) ||
          p.brand.toLowerCase().includes(queryLower) ||
          p.description.toLowerCase().includes(queryLower)
        );
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(list));
      return;
    }

    // 3. Get single product detail
    if (pathname.match(/^\/api\/products\/(\d+)$/) && req.method === 'GET') {
      const id = parseInt(pathname.split('/')[3], 10);
      const db = getDatabase();
      const product = db.products.find(p => p.id === id);
      if (product) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(product));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Produk tidak ditemukan' }));
      }
      return;
    }

    // 4. Create new Product (Admin feature)
    if (pathname === '/api/products' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const item = JSON.parse(body);
          const db = getDatabase();
          item.id = Date.now();
          item.stock = parseInt(item.stock) || 1;
          item.price = parseInt(item.price) || 0;
          db.products.unshift(item);
          saveDatabase(db);

          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, product: item }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
        }
      });
      return;
    }

    // 5. Delete Product (Admin)
    if (pathname.match(/^\/api\/products\/(\d+)$/) && req.method === 'DELETE') {
      const id = parseInt(pathname.split('/')[3], 10);
      const db = getDatabase();
      const initialLength = db.products.length;
      db.products = db.products.filter(p => p.id !== id);
      if (db.products.length < initialLength) {
        saveDatabase(db);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Produk berhasil dihapus' }));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Produk tidak ditemukan' }));
      }
      return;
    }

    // 6. Checkout Order
    if (pathname === '/api/orders' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const order = JSON.parse(body);
          const db = getDatabase();
          order.id = 'ORD-' + Date.now();
          order.date = new Date().toISOString();
          order.status = 'Pending Confirmation';

          // Kurangi stok jika produk thrift (1-of-1)
          if (Array.isArray(order.items)) {
            order.items.forEach(orderItem => {
              const p = db.products.find(prod => prod.id === orderItem.id);
              if (p) {
                p.stock = Math.max(0, p.stock - (orderItem.qty || 1));
              }
            });
          }

          db.orders.unshift(order);
          saveDatabase(db);

          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, orderId: order.id, order }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Data pesanan salah' }));
        }
      });
      return;
    }

    // 7. Get Orders list (Admin)
    if (pathname === '/api/orders' && req.method === 'GET') {
      const db = getDatabase();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.orders || []));
      return;
    }

    // 8. Live Chat Admin (GET & POST)
    if (pathname === '/api/chat' && req.method === 'GET') {
      const db = getDatabase();
      const sessionId = parsedUrl.query.sessionId;
      let msgs = db.messages || [];
      if (sessionId) {
        msgs = msgs.filter(m => m.sessionId === sessionId);
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(msgs));
      return;
    }

    if (pathname === '/api/chat' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          if (!payload.text || !payload.text.trim()) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Pesan tidak boleh kosong' }));
            return;
          }
          const db = getDatabase();
          if (!Array.isArray(db.messages)) db.messages = [];
          const msg = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            sessionId: payload.sessionId || 'guest-default',
            sender: payload.sender === 'admin' ? 'admin' : 'buyer',
            senderName: (payload.senderName || 'Pembeli').trim(),
            text: payload.text.trim(),
            date: new Date().toISOString()
          };
          db.messages.push(msg);
          saveDatabase(db);
          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, data: msg }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Format chat salah' }));
        }
      });
      return;
    }

    // 9. Contact message
    if (pathname === '/api/contact' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const msg = JSON.parse(body);
          const db = getDatabase();
          msg.id = Date.now();
          msg.date = new Date().toISOString();
          db.messages.push(msg);
          saveDatabase(db);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, message: 'Pesan terkirim!' }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Format salah' }));
        }
      });
      return;
    }

    // Fallback untuk API endpoint yang tidak dikenal
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'API endpoint tidak ditemukan' }));
    return;
  }

  // Static File Serving (Frontend)
  let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') safePath = '/index.html';
  const filePath = path.join(PUBLIC_DIR, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback 404
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>404 Not Found - Navy Thrift Store</h1>');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`SECOND THRIFT JACKET STORE - FULLSTACK SERVER RUNNING!`);
  console.log(`Akses Website: http://localhost:${PORT}`);
  console.log(`Database Local: ${DB_FILE}`);
  console.log(`=======================================================`);
});
