// ==========================================================
// STATE MANAGEMENT & FULLSTACK CLIENT LOGIC
// ==========================================================

let allProducts = [];
let activeBrand = 'All';
let cart = JSON.parse(localStorage.getItem('second_thrift_cart')) || [];
const WA_PHONE = '6282143195994'; // Nomor WA Penjual SECOND THRIFT

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const cartCount = document.getElementById('cartCount');
const searchInput = document.getElementById('searchInput');
const sortBy = document.getElementById('sortBy');
const brandFilterContainer = document.getElementById('brandFilterContainer');

// Modals
const cartModal = document.getElementById('cartModal');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');

const productModal = document.getElementById('productModal');
const closeProductBtn = document.getElementById('closeProductBtn');
const modalProductContent = document.getElementById('modalProductContent');
const modalBrand = document.getElementById('modalBrand');

const adminModal = document.getElementById('adminModal');
const adminBtn = document.getElementById('adminBtn');
const closeAdminBtn = document.getElementById('closeAdminBtn');

// Checkout Form & Elements
const checkoutForm = document.getElementById('checkoutForm');
const cartItemsList = document.getElementById('cartItemsList');
const cartTotalItems = document.getElementById('cartTotalItems');
const cartTotalPrice = document.getElementById('cartTotalPrice');

// Admin Elements
const newProductForm = document.getElementById('newProductForm');
const ordersContainer = document.getElementById('ordersContainer');

// ==========================================================
// INITIAL LOAD & API CALLS
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
  fetchProducts();
  updateCartBadge();
  setupEventListeners();
});

// Format Rupiah Helper
function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(number);
}

// Fetch All Products from Backend API
async function fetchProducts() {
  try {
    let url = '/api/products';
    const params = new URLSearchParams();
    if (activeBrand !== 'All') params.append('brand', activeBrand);
    if (searchInput.value.trim() !== '') params.append('q', searchInput.value.trim());

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const res = await fetch(url);
    const data = await res.json();
    allProducts = data;

    // Update Counter di Hero
    const statElem = document.getElementById('statTotalProducts');
    if (statElem) statElem.innerText = `${allProducts.length}+`;

    renderProducts(allProducts);
  } catch (error) {
    console.error('Gagal mengambil produk:', error);
    productsGrid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-triangle-exclamation" style="font-size:2rem; color:#ef4444; margin-bottom:12px; display:block;"></i>
        Gagal memuat katalog jaket. Pastikan server backend Node.js berjalan.
      </div>
    `;
  }
}

// Render Products Grid
function renderProducts(products) {
  if (!products || products.length === 0) {
    productsGrid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-box-open" style="font-size:2.5rem; margin-bottom:12px; color:#64748b; display:block;"></i>
        <h4 style="color:#fff; margin-bottom:6px;">Tidak ada jaket ditemukan</h4>
        <p>Coba ganti filter brand atau kata kunci pencarian Anda.</p>
      </div>
    `;
    return;
  }

  // Handle Sort
  let sorted = [...products];
  const sortMode = sortBy.value;
  if (sortMode === 'price-low') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortMode === 'price-high') {
    sorted.sort((a, b) => b.price - a.price);
  } else {
    // Newest / default order by ID desc
    sorted.sort((a, b) => b.id - a.id);
  }

  productsGrid.innerHTML = sorted.map(item => {
    const isSold = item.stock <= 0;
    const brandClass = item.brand ? item.brand.toLowerCase() : '';

    return `
      <div class="product-card" data-id="${item.id}">
        <div class="card-image-wrap">
          <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.src='/images/adidas-tracktop-navy.jpg'">
          ${item.tag ? `<span class="card-tag">${item.tag}</span>` : ''}
          <span class="card-stock-badge ${isSold ? 'stock-sold' : 'stock-available'}">
            ${isSold ? 'TERJUAL (SOLD)' : 'READY 1-OF-1'}
          </span>
        </div>

        <div class="card-body">
          <div class="card-meta-row">
            <span class="card-brand ${brandClass}">${item.brand}</span>
            <span class="card-size">Size ${item.size}</span>
          </div>

          <h3 class="card-title" title="${item.title}">${item.title}</h3>
          
          <div class="card-condition">
            <i class="fa-solid fa-circle-check"></i> ${item.condition}
          </div>

          <div class="card-footer">
            <div class="card-price">${formatRupiah(item.price)}</div>
            <div class="card-actions">
              <button class="btn-card-detail" title="Lihat Detail" onclick="openProductDetail(${item.id})">
                <i class="fa-solid fa-eye"></i>
              </button>
              <button class="btn-card-cart" onclick="addToCart(${item.id})" ${isSold ? 'disabled' : ''}>
                <i class="fa-solid fa-bag-shopping"></i> ${isSold ? 'Sold' : 'Beli'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ==========================================================
// CART & CHECKOUT LOGIC
// ==========================================================
function addToCart(productId) {
  const item = allProducts.find(p => p.id === productId);
  if (!item) return;

  if (item.stock <= 0) {
    alert('Maaf, jaket ini sudah terjual (Sold out)!');
    return;
  }

  // Karena thrift 1-of-1, cek apakah sudah ada di keranjang
  const existing = cart.find(c => c.id === productId);
  if (existing) {
    alert('Jaket thrift ini hanya ada 1 unit dan sudah ada di keranjang Anda!');
    openCart();
    return;
  }

  cart.push({
    id: item.id,
    title: item.title,
    brand: item.brand,
    price: item.price,
    size: item.size,
    image: item.image,
    qty: 1
  });

  saveCart();
  updateCartBadge();
  openCart();
}

function quickAddToCart(productId) {
  addToCart(productId);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartBadge();
  renderCartModal();
}

function saveCart() {
  localStorage.setItem('second_thrift_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const totalCount = cart.length;
  cartCount.innerText = totalCount;
}

function openCart() {
  renderCartModal();
  cartModal.classList.add('show');
}

function closeCart() {
  cartModal.classList.remove('show');
}

function renderCartModal() {
  if (cart.length === 0) {
    cartItemsList.innerHTML = `
      <div style="text-align:center; padding: 25px 10px; color: #94a3b8;">
        <i class="fa-solid fa-bag-shopping" style="font-size:2rem; margin-bottom:8px; opacity:0.6;"></i>
        <p>Keranjang belanja Anda masih kosong.</p>
        <p style="font-size:0.8rem; margin-top:4px;">Silakan pilih jaket favorit di etalase kami!</p>
      </div>
    `;
    cartTotalItems.innerText = `0 Jaket`;
    cartTotalPrice.innerText = formatRupiah(0);
    checkoutForm.style.display = 'none';
    return;
  }

  checkoutForm.style.display = 'block';

  let totalAmount = 0;
  cartItemsList.innerHTML = cart.map(item => {
    totalAmount += item.price;
    return `
      <div class="cart-item-row">
        <img src="${item.image}" alt="${item.title}">
        <div class="cart-item-info">
          <h5>${item.title}</h5>
          <span>Brand: ${item.brand} | Size: ${item.size}</span>
        </div>
        <div class="cart-item-price">${formatRupiah(item.price)}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${item.id})" title="Hapus">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `;
  }).join('');

  cartTotalItems.innerText = `${cart.length} Jaket (1-of-1)`;
  cartTotalPrice.innerText = formatRupiah(totalAmount);
}

// Submit Checkout -> API POST /api/orders (Langsung di Website)
checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (cart.length === 0) {
    alert('Keranjang masih kosong!');
    return;
  }

  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const address = document.getElementById('custAddress').value.trim();
  const payment = document.getElementById('custPayment').value;

  const purchasedItems = [...cart];
  const totalAmount = purchasedItems.reduce((acc, curr) => acc + curr.price, 0);

  const orderPayload = {
    customer: {
      name,
      phone,
      address,
      payment
    },
    items: purchasedItems,
    total: totalAmount
  };

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });

    const result = await res.json();
    if (result.success) {
      // Clear Cart & Reset Form
      cart = [];
      saveCart();
      updateCartBadge();
      checkoutForm.reset();
      closeCart();

      // Refresh product list (stok terupdate)
      fetchProducts();

      // Tampilkan struk konfirmasi langsung di website
      showOrderSuccessModal({
        orderId: result.orderId,
        name,
        phone,
        address,
        payment,
        items: purchasedItems,
        total: totalAmount
      });
    } else {
      alert('Gagal memproses pesanan: ' + (result.error || 'Unknown error'));
    }
  } catch (error) {
    console.error('Error saat checkout:', error);
    alert('Terjadi kesalahan jaringan saat checkout.');
  }
});

function showOrderSuccessModal(order) {
  const modal = document.getElementById('orderSuccessModal');
  const content = document.getElementById('orderSuccessContent');
  if (!modal || !content) return;

  const itemsHtml = order.items.map(it => `
    <div style="display:flex; justify-content:space-between; font-size:0.88rem; padding:6px 0; border-bottom:1px solid rgba(255,255,255,0.06);">
      <span>${escapeHtml(it.title)} <small style="color:#94a3b8;">(Size ${escapeHtml(it.size)})</small></span>
      <strong style="color:#60a5fa;">${formatRupiah(it.price)}</strong>
    </div>
  `).join('');

  content.innerHTML = `
    <div style="text-align:center; margin-bottom:18px;">
      <div style="width:56px; height:56px; margin:0 auto 10px; border-radius:50%; background:rgba(16,185,129,0.15); border:1px solid rgba(16,185,129,0.4); display:flex; align-items:center; justify-content:center; color:#34d399; font-size:1.6rem;">
        <i class="fa-solid fa-check"></i>
      </div>
      <h4 style="font-size:1.15rem; margin-bottom:4px;">Terima kasih, ${escapeHtml(order.name)}!</h4>
      <p style="font-size:0.86rem; color:#94a3b8;">Pesananmu sudah tersimpan dan langsung masuk ke sistem penjual.</p>
    </div>

    <div style="background:#08111f; border:1px solid #1e3560; border-radius:10px; padding:14px; margin-bottom:16px; font-size:0.86rem;">
      <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
        <span style="color:#94a3b8;">Kode Order:</span>
        <strong style="color:#60a5fa;">${escapeHtml(order.orderId)}</strong>
      </div>
      <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
        <span style="color:#94a3b8;">No. HP:</span>
        <span>${escapeHtml(order.phone)}</span>
      </div>
      <div style="display:flex; justify-content:space-between; margin-bottom:6px; gap:12px;">
        <span style="color:#94a3b8;">Alamat:</span>
        <span style="text-align:right;">${escapeHtml(order.address)}</span>
      </div>
      <div style="display:flex; justify-content:space-between; gap:12px;">
        <span style="color:#94a3b8;">Metode:</span>
        <span style="text-align:right;">${escapeHtml(order.payment)}</span>
      </div>
    </div>

    <div style="background:#091322; border:1px solid #1e3560; border-radius:10px; padding:14px; margin-bottom:18px;">
      <strong style="font-size:0.85rem; color:#cbd5e1; display:block; margin-bottom:6px;">Rincian Jaket:</strong>
      ${itemsHtml}
      <div style="display:flex; justify-content:space-between; padding-top:10px; font-size:1.05rem; font-weight:800;">
        <span>Total Bayar:</span>
        <span style="color:#60a5fa;">${formatRupiah(order.total)}</span>
      </div>
    </div>

    <button type="button" class="btn-primary full-width" style="justify-content:center;" onclick="closeOrderSuccessModal()">
      <i class="fa-solid fa-bag-shopping"></i> Lanjut Belanja
    </button>
  `;

  modal.classList.add('show');
}

function closeOrderSuccessModal() {
  const modal = document.getElementById('orderSuccessModal');
  if (modal) modal.classList.remove('show');
}

// ==========================================================
// DETAIL MODAL
// ==========================================================
async function openProductDetail(productId) {
  try {
    const res = await fetch(`/api/products/${productId}`);
    if (!res.ok) throw new Error('Produk tidak ditemukan');
    const item = await res.json();

    modalBrand.innerText = item.brand.toUpperCase();
    modalBrand.className = `detail-brand-badge badge-brand ${item.brand.toLowerCase()}`;

    modalProductContent.innerHTML = `
      <div>
        <img class="detail-img" src="${item.image}" alt="${item.title}">
      </div>
      <div class="detail-info">
        <h2>${item.title}</h2>
        <div class="detail-price-box">
          <div class="price">${formatRupiah(item.price)}</div>
          <small style="color:#86efac;"><i class="fa-solid fa-shield-check"></i> 100% Original Guaranteed Vintage</small>
        </div>

        <ul class="detail-meta-list">
          <li><strong>Brand:</strong> <span>${item.brand}</span></li>
          <li><strong>Ukuran:</strong> <span>${item.size}</span></li>
          <li><strong>Kategori:</strong> <span>${item.category || 'Vintage Jacket'}</span></li>
          <li><strong>Kondisi:</strong> <span>${item.condition}</span></li>
          <li><strong>Stok:</strong> <span>${item.stock > 0 ? '1 Pcs (Exclusive Thrift)' : '<b style="color:#ef4444">Sudah Terjual</b>'}</span></li>
        </ul>

        <div class="detail-desc">
          <strong>Deskripsi Jaket:</strong>
          <p style="margin-top:6px;">${item.description || 'Tidak ada deskripsi tambahan.'}</p>
        </div>

        <button class="btn-primary full-width" onclick="addToCart(${item.id}); closeProductModal();" ${item.stock <= 0 ? 'disabled' : ''}>
          <i class="fa-solid fa-cart-plus"></i> ${item.stock > 0 ? 'Masukkan ke Keranjang' : 'Produk Ini Sold Out'}
        </button>
      </div>
    `;

    productModal.classList.add('show');
  } catch (e) {
    alert('Gagal memuat detail jaket.');
  }
}

function closeProductModal() {
  productModal.classList.remove('show');
}

// ==========================================================
// ADMIN DASHBOARD MODAL
// ==========================================================
function openAdmin() {
  adminModal.classList.add('show');
  loadOrders();
}

function closeAdmin() {
  adminModal.classList.remove('show');
}

function switchAdminTab(tabName, btnEl) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));

  if (btnEl) {
    btnEl.classList.add('active');
  } else if (typeof event !== 'undefined' && event.currentTarget) {
    event.currentTarget.classList.add('active');
  }

  if (tabName === 'addProduct') {
    document.getElementById('tabAddProduct').classList.add('active');
  } else if (tabName === 'orderList') {
    document.getElementById('tabOrderList').classList.add('active');
    loadOrders();
  } else if (tabName === 'chatList') {
    document.getElementById('tabChatList').classList.add('active');
    loadAdminChats();
  }
}

async function loadOrders() {
  try {
    ordersContainer.innerHTML = '<p class="loading-state">Memuat data pesanan...</p>';
    const res = await fetch('/api/orders');
    const orders = await res.json();

    if (!orders || orders.length === 0) {
      ordersContainer.innerHTML = '<p style="color:#94a3b8; text-align:center; padding:30px;">Belum ada pesanan masuk.</p>';
      return;
    }

    ordersContainer.innerHTML = orders.map(ord => {
      const itemsList = ord.items.map(it => `<li>${it.title} (${it.brand} - ${it.size}) - ${formatRupiah(it.price)}</li>`).join('');
      const dateFormatted = new Date(ord.date).toLocaleString('id-ID');

      return `
        <div style="background:#091322; border:1px solid #1e3560; border-radius:10px; padding:16px; margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
            <strong style="color:#60a5fa; font-size:1.05rem;">Order #${ord.id}</strong>
            <span style="font-size:0.8rem; color:#94a3b8;">${dateFormatted}</span>
          </div>
          <p style="font-size:0.88rem; margin-bottom:4px;"><strong>Pembeli:</strong> ${ord.customer.name} (${ord.customer.phone})</p>
          <p style="font-size:0.88rem; margin-bottom:4px;"><strong>Alamat:</strong> ${ord.customer.address}</p>
          <p style="font-size:0.88rem; margin-bottom:8px;"><strong>Pembayaran:</strong> ${ord.customer.payment}</p>
          
          <div style="background:#0c182d; padding:10px; border-radius:6px; margin-bottom:8px;">
            <strong style="font-size:0.82rem; color:#cbd5e1;">Item Pesanan:</strong>
            <ul style="font-size:0.85rem; padding-left:18px; margin-top:4px;">
              ${itemsList}
            </ul>
          </div>
          <div style="text-align:right; font-weight:800; font-size:1.1rem; color:#ffffff;">
            Total: ${formatRupiah(ord.total)}
          </div>
        </div>
      `;
    }).join('');
  } catch (e) {
    ordersContainer.innerHTML = '<p style="color:#ef4444;">Gagal memuat pesanan.</p>';
  }
}

// Add New Product via Admin
newProductForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = document.getElementById('adminTitle').value;
  const brand = document.getElementById('adminBrand').value;
  const price = parseInt(document.getElementById('adminPrice').value, 10);
  const size = document.getElementById('adminSize').value;
  const category = document.getElementById('adminCategory').value;
  const condition = document.getElementById('adminCondition').value;
  const tag = document.getElementById('adminTag').value;
  const image = document.getElementById('adminImage').value;
  const description = document.getElementById('adminDesc').value;

  const newProduct = {
    title,
    brand,
    price,
    size,
    category,
    condition,
    tag: tag || 'Thrift Pick',
    image,
    description,
    stock: 1
  };

  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct)
    });

    const data = await res.json();
    if (data.success) {
      alert('Jaket baru berhasil ditambahkan ke katalog etalase!');
      newProductForm.reset();
      closeAdmin();
      fetchProducts();
    } else {
      alert('Gagal menambah produk.');
    }
  } catch (err) {
    alert('Terjadi kesalahan saat menyimpan produk.');
  }
});

// ==========================================================
// FILTERS & EVENTS
// ==========================================================
function filterByBrand(brand) {
  activeBrand = brand;

  // Update UI Pill Active State
  document.querySelectorAll('.pill-btn').forEach(btn => {
    if (btn.getAttribute('data-brand') === brand) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Scroll to Koleksi
  const koleksiElem = document.getElementById('koleksi');
  if (koleksiElem) {
    koleksiElem.scrollIntoView({ behavior: 'smooth' });
  }

  fetchProducts();
}

function setupEventListeners() {
  // Brand Cards Click (Hero Section Below)
  document.querySelectorAll('.brand-card').forEach(card => {
    card.addEventListener('click', () => {
      const brand = card.getAttribute('data-brand');
      filterByBrand(brand);
    });
  });

  // Filter Pills
  brandFilterContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('pill-btn')) {
      const brand = e.target.getAttribute('data-brand');
      filterByBrand(brand);
    }
  });

  // Search Debounce
  let searchTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      fetchProducts();
    }, 300);
  });

  // Sort
  sortBy.addEventListener('change', () => {
    renderProducts(allProducts);
  });

  // Cart modal trigger
  openCartBtn.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);

  // Detail Modal trigger
  closeProductBtn.addEventListener('click', closeProductModal);

  // Order Success Modal trigger
  const closeSuccessBtn = document.getElementById('closeSuccessBtn');
  if (closeSuccessBtn) closeSuccessBtn.addEventListener('click', closeOrderSuccessModal);

  // Admin trigger
  adminBtn.addEventListener('click', openAdmin);
  closeAdminBtn.addEventListener('click', closeAdmin);

  // Close modals on outside click
  window.addEventListener('click', (e) => {
    const orderSuccessModal = document.getElementById('orderSuccessModal');
    if (e.target === cartModal) closeCart();
    if (e.target === productModal) closeProductModal();
    if (e.target === adminModal) closeAdmin();
    if (e.target === orderSuccessModal) closeOrderSuccessModal();
  });

  // Restore saved chat sender name
  const savedName = localStorage.getItem('second_thrift_chat_name');
  const nameInput = document.getElementById('chatSenderName');
  if (savedName && nameInput) nameInput.value = savedName;
}

// ==========================================================
// LIVE CHAT ADMIN LOGIC (FULLSTACK)
// ==========================================================
const chatWidget = document.getElementById('chatWidget');
const chatMessagesList = document.getElementById('chatMessagesList');
const chatForm = document.getElementById('chatForm');
const adminChatContainer = document.getElementById('adminChatContainer');
let chatPollTimer = null;

function getChatSessionId() {
  let sid = localStorage.getItem('second_thrift_chat_sid');
  if (!sid) {
    sid = 'CHAT-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    localStorage.setItem('second_thrift_chat_sid', sid);
  }
  return sid;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openChatWidget() {
  chatWidget.classList.add('open');
  loadChatMessages();
  if (!chatPollTimer) {
    chatPollTimer = setInterval(loadChatMessages, 3000);
  }
}

function closeChatWidget() {
  chatWidget.classList.remove('open');
  if (chatPollTimer) {
    clearInterval(chatPollTimer);
    chatPollTimer = null;
  }
}

function toggleChatWidget() {
  if (chatWidget.classList.contains('open')) {
    closeChatWidget();
  } else {
    openChatWidget();
  }
}

async function loadChatMessages() {
  try {
    const sid = getChatSessionId();
    const res = await fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const msgs = await res.json();
    if (!Array.isArray(msgs)) throw new Error('Format respon chat tidak valid');

    const welcomeHtml = `
      <div class="chat-bubble admin">
        Halo! Selamat datang di <strong>SECOND THRIFT</strong> 👋<br>
        Tanya stok jaket, ukuran, atau janjian COD area Lawang - Malang? Langsung ketik aja di sini!
        <span class="chat-bubble-meta">Admin SECOND THRIFT</span>
      </div>
    `;

    const historyHtml = (msgs || []).map(m => {
      const timeStr = new Date(m.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      const who = m.sender === 'admin' ? 'Admin' : escapeHtml(m.senderName || 'Kamu');
      return `
        <div class="chat-bubble ${m.sender === 'admin' ? 'admin' : 'buyer'}">
          ${escapeHtml(m.text)}
          <span class="chat-bubble-meta">${who} • ${timeStr}</span>
        </div>
      `;
    }).join('');

    const prevScroll = chatMessagesList.scrollHeight - chatMessagesList.scrollTop;
    chatMessagesList.innerHTML = welcomeHtml + historyHtml;
    if (prevScroll <= chatMessagesList.clientHeight + 80 || msgs.length <= 2) {
      chatMessagesList.scrollTop = chatMessagesList.scrollHeight;
    }
  } catch (err) {
    console.error('Gagal memuat chat:', err);
  }
}

async function sendChatMessage(text) {
  const nameInput = document.getElementById('chatSenderName');
  const senderName = (nameInput && nameInput.value.trim()) || 'Pengunjung';
  if (nameInput && !nameInput.value.trim()) {
    nameInput.value = senderName;
  }
  localStorage.setItem('second_thrift_chat_name', senderName);

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: getChatSessionId(),
        sender: 'buyer',
        senderName,
        text
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const result = await res.json();
    if (result.success) {
      await loadChatMessages();
      chatMessagesList.scrollTop = chatMessagesList.scrollHeight;
    } else {
      alert('Gagal mengirim pesan: ' + (result.error || 'Unknown error'));
    }
  } catch (err) {
    alert('Gagal mengirim pesan. Pastikan server sudah di-restart dengan "node server.js".');
  }
}

function sendQuickChat(presetText) {
  const input = document.getElementById('chatMessageInput');
  input.value = presetText;
  input.focus();
}

if (chatForm) {
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('chatMessageInput');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    await sendChatMessage(text);
  });
}

// Admin Chat Management
async function loadAdminChats() {
  try {
    adminChatContainer.innerHTML = '<p class="loading-state">Memuat pesan pembeli...</p>';
    const res = await fetch('/api/chat');
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const msgs = await res.json();
    if (!Array.isArray(msgs)) {
      throw new Error('Format data tidak valid');
    }

    if (!msgs || msgs.length === 0) {
      adminChatContainer.innerHTML = '<p style="color:#94a3b8; text-align:center; padding:30px;">Belum ada chat masuk dari pembeli.</p>';
      return;
    }

    const grouped = {};
    msgs.forEach(m => {
      const sid = m.sessionId || 'guest-default';
      if (!grouped[sid]) grouped[sid] = [];
      grouped[sid].push(m);
    });

    const sessions = Object.entries(grouped).reverse();
    adminChatContainer.innerHTML = sessions.map(([sid, list]) => {
      const buyerMsg = list.find(x => x.sender === 'buyer');
      const buyerName = buyerMsg ? escapeHtml(buyerMsg.senderName) : 'Pembeli';

      const bubbles = list.map(m => {
        const t = new Date(m.date).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });
        const badge = m.sender === 'admin' ? '<strong style="color:#60a5fa;">Admin</strong>' : `<strong style="color:#34d399;">${escapeHtml(m.senderName)}</strong>`;
        return `<div style="margin-bottom:6px; font-size:0.86rem;">${badge} <span style="color:#64748b; font-size:0.75rem;">(${t})</span>: ${escapeHtml(m.text)}</div>`;
      }).join('');

      return `
        <div style="background:#091322; border:1px solid #1e3560; border-radius:10px; padding:14px; margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:10px; border-bottom:1px solid #1e3560; padding-bottom:6px;">
            <strong style="color:#ffffff;"><i class="fa-solid fa-user"></i> ${buyerName}</strong>
            <span style="font-size:0.75rem; color:#64748b;">${escapeHtml(sid)}</span>
          </div>
          <div style="background:#0c182d; padding:10px; border-radius:8px; margin-bottom:10px; max-height:160px; overflow-y:auto;">
            ${bubbles}
          </div>
          <form onsubmit="replyAdminChat(event, '${escapeHtml(sid)}')" style="display:flex; gap:8px;">
            <input type="text" placeholder="Ketik balasan untuk ${buyerName}..." required style="flex:1; padding:8px 12px; background:#08111f; border:1px solid #1e3560; border-radius:8px; color:#fff;">
            <button type="submit" class="btn-primary" style="padding:8px 16px; border-radius:8px; font-size:0.85rem;">Balas</button>
          </form>
        </div>
      `;
    }).join('');
  } catch (e) {
    adminChatContainer.innerHTML = `<p style="color:#ef4444; text-align:center; padding:20px;">Gagal memuat chat pembeli (${escapeHtml(e.message)}).<br><small style="color:#94a3b8;">Pastikan kamu sudah stop server lama (Ctrl+C) lalu jalankan ulang <code>node server.js</code>.</small></p>`;
  }
}

async function replyAdminChat(e, sessionId) {
  e.preventDefault();
  const input = e.target.querySelector('input');
  const text = input.value.trim();
  if (!text) return;

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        sender: 'admin',
        senderName: 'Admin SECOND THRIFT',
        text
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    input.value = '';
    await loadAdminChats();
  } catch (err) {
    alert('Gagal mengirim balasan (' + err.message + '). Pastikan server sudah di-restart.');
  }
}
