// =============================================
// TechZone - Main JavaScript
// =============================================

const API = 'http://localhost:5000/api';

// ---- State ----
let state = {
  user: JSON.parse(localStorage.getItem('tz_user')) || null,
  token: localStorage.getItem('tz_token') || null,
  cart: [],
  products: [],
  categories: [],
  currentPage: 'home',
  filters: { category: '', search: '', sort: '' }
};

// ---- API Helper ----
async function api(endpoint, method = 'GET', body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (state.token) opts.headers['Authorization'] = `Bearer ${state.token}`;
  if (body) opts.body = JSON.stringify(body);
  
  try {
    const res = await fetch(`${API}${endpoint}`, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  } catch (err) {
    throw err;
  }
}

// ---- Toast ----
function toast(msg, type = 'success') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ---- Format ----
const fmt = (n) => '₨ ' + Number(n).toLocaleString('en-PK');
const discount = (p, op) => op && op > p ? Math.round((1 - p/op) * 100) : 0;
const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

// ---- Auth ----
function updateNavUI() {
  const loginBtn = document.getElementById('loginBtn');
  const userMenu = document.getElementById('userMenu');
  const adminBtn = document.getElementById('adminBtn');

  if (state.user) {
    loginBtn.style.display = 'none';
    userMenu.style.display = 'flex';
    document.getElementById('userName').textContent = state.user.name.split(' ')[0];
    adminBtn.style.display = state.user.role === 'admin' ? 'flex' : 'none';
  } else {
    loginBtn.style.display = 'flex';
    userMenu.style.display = 'none';
    adminBtn.style.display = 'none';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  try {
    const data = await api('/auth/login', 'POST', { email, password });
    state.user = data.user;
    state.token = data.token;
    localStorage.setItem('tz_user', JSON.stringify(data.user));
    localStorage.setItem('tz_token', data.token);
    updateNavUI();
    closeModal('loginModal');
    toast(`Welcome back, ${data.user.name}!`);
    if (data.user.role === 'admin') {
      document.getElementById('adminBtn').style.display = 'flex';
    }
    loadCart();
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  
  try {
    const data = await api('/auth/signup', 'POST', { name, email, password });
    state.user = data.user;
    state.token = data.token;
    localStorage.setItem('tz_user', JSON.stringify(data.user));
    localStorage.setItem('tz_token', data.token);
    updateNavUI();
    closeModal('signupModal');
    toast(`Account created! Welcome, ${data.user.name}!`);
  } catch (err) {
    toast(err.message, 'error');
  }
}

function logout() {
  state.user = null;
  state.token = null;
  state.cart = [];
  localStorage.removeItem('tz_user');
  localStorage.removeItem('tz_token');
  updateNavUI();
  updateCartUI();
  showPage('home');
  toast('Logged out successfully.');
}

// ---- Categories ----
async function loadCategories() {
  try {
    state.categories = await api('/categories');
    renderCategories();
  } catch (err) {
    console.error('Failed to load categories:', err.message);
  }
}

function renderCategories() {
  const container = document.getElementById('categoriesGrid');
  const allBtn = `
    <div class="category-card active" onclick="filterCategory('')" id="cat-all">
      <span class="category-icon">🛒</span>
      <span class="category-name">All</span>
      <span class="category-count">${state.products.length || ''}</span>
    </div>`;
  
  const cats = state.categories.map(c => `
    <div class="category-card" onclick="filterCategory('${c.slug}')" id="cat-${c.slug}">
      <span class="category-icon">${c.icon}</span>
      <span class="category-name">${c.name}</span>
      <span class="category-count">${c.product_count} items</span>
    </div>`).join('');
  
  container.innerHTML = allBtn + cats;
}

function filterCategory(slug) {
  state.filters.category = slug;
  document.querySelectorAll('.category-card').forEach(c => c.classList.remove('active'));
  const target = document.getElementById(slug ? `cat-${slug}` : 'cat-all');
  if (target) target.classList.add('active');
  loadProducts();
}

// ---- Products ----
async function loadProducts(page = 1) {
  const container = document.getElementById('productsGrid');
  container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
  
  try {
    const params = new URLSearchParams({
      page,
      limit: 12,
      ...(state.filters.category && { category: state.filters.category }),
      ...(state.filters.search && { search: state.filters.search }),
      ...(state.filters.sort && { sort: state.filters.sort })
    });
    
    const data = await api(`/products?${params}`);
    state.products = data.products;
    renderProducts(data.products);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">😕</div><h3>Failed to load products</h3><p>${err.message}</p></div>`;
  }
}

function renderProducts(products) {
  const container = document.getElementById('productsGrid');
  
  if (!products.length) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-state-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try a different search or category</p>
      </div>`;
    return;
  }
  
  container.innerHTML = products.map(p => {
    const disc = discount(p.price, p.original_price);
    return `
      <div class="product-card" onclick="showProduct(${p.id})">
        <div class="product-image-wrap">
          <img src="${p.image_url || 'https://via.placeholder.com/300x225?text=No+Image'}" 
               alt="${p.name}" loading="lazy">
          ${disc > 0 ? `<span class="product-badge">-${disc}%</span>` : ''}
        </div>
        <div class="product-body">
          <div class="product-brand">${p.brand || ''}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-rating">
            <span class="stars">${stars(p.rating)}</span>
            <span>${p.rating} (${p.reviews_count})</span>
          </div>
          <div class="product-price">
            <span class="price-current">${fmt(p.price)}</span>
            ${p.original_price > p.price ? `<span class="price-original">${fmt(p.original_price)}</span>` : ''}
            ${disc > 0 ? `<span class="price-save">Save ${disc}%</span>` : ''}
          </div>
          <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id})"
            ${p.stock === 0 ? 'disabled' : ''}>
            ${p.stock === 0 ? '❌ Out of Stock' : '🛒 Add to Cart'}
          </button>
        </div>
      </div>`;
  }).join('');
}

function showProduct(id) {
  const p = state.products.find(p => p.id === id);
  if (!p) return;
  const disc = discount(p.price, p.original_price);
  
  document.getElementById('productDetail').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:2rem;" class="product-detail-grid">
      <div>
        <img src="${p.image_url || 'https://via.placeholder.com/500x400'}" alt="${p.name}"
             style="width:100%;border-radius:12px;object-fit:cover;">
      </div>
      <div>
        <div style="font-size:.75rem;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:1px;margin-bottom:.5rem">${p.brand || ''}</div>
        <h2 style="font-size:1.5rem;font-weight:800;margin-bottom:.75rem;line-height:1.3">${p.name}</h2>
        <div style="display:flex;align-items:center;gap:.5rem;margin-bottom:1rem;font-size:.9rem;color:var(--gray-3)">
          <span style="color:var(--warning)">${stars(p.rating)}</span>
          <span>${p.rating} · ${p.reviews_count} reviews</span>
        </div>
        <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;flex-wrap:wrap">
          <span style="font-size:2rem;font-weight:900">${fmt(p.price)}</span>
          ${p.original_price > p.price ? `<span style="font-size:1.1rem;color:var(--gray-4);text-decoration:line-through">${fmt(p.original_price)}</span>` : ''}
          ${disc > 0 ? `<span style="background:#D1FAE5;color:#065F46;padding:.2rem .6rem;border-radius:4px;font-weight:700;font-size:.85rem">Save ${disc}%</span>` : ''}
        </div>
        <p style="color:var(--gray-3);font-size:.9rem;line-height:1.7;margin-bottom:1.5rem">${p.description || 'No description available.'}</p>
        <div style="font-size:.85rem;margin-bottom:1.5rem">
          <span style="font-weight:600">Stock: </span>
          <span style="color:${p.stock > 0 ? 'var(--success)' : 'var(--error)'}">${p.stock > 0 ? `${p.stock} available` : 'Out of stock'}</span>
          <span style="margin-left:1rem;font-weight:600">Category: </span><span style="color:var(--gray-3)">${p.category_name || 'N/A'}</span>
        </div>
        <button class="btn btn-primary" style="width:100%;justify-content:center;padding:.85rem;font-size:1rem"
          onclick="addToCart(${p.id})" ${p.stock === 0 ? 'disabled style="background:var(--gray-5);color:var(--gray-4)"' : ''}>
          🛒 Add to Cart
        </button>
      </div>
    </div>`;
  
  openModal('productModal');
}

// ---- Cart ----
async function loadCart() {
  if (!state.token) return;
  try {
    const data = await api('/cart');
    state.cart = data.items;
    updateCartUI();
  } catch (err) {
    console.error('Cart load failed:', err.message);
  }
}

function updateCartUI() {
  const badge = document.getElementById('cartBadge');
  const count = state.cart.reduce((sum, i) => sum + i.quantity, 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
  
  const total = state.cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  document.getElementById('cartTotal').textContent = fmt(total);
  
  const container = document.getElementById('cartItems');
  if (!state.cart.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Browse products and add some!</p>
      </div>`;
    return;
  }
  
  container.innerHTML = state.cart.map(item => `
    <div class="cart-item">
      <img class="cart-item-img" src="${item.image_url || 'https://via.placeholder.com/72'}" alt="${item.name}">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${fmt(item.price)}</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateCartQty(${item.id}, ${item.quantity - 1})">−</button>
          <span class="qty-display">${item.quantity}</span>
          <button class="qty-btn" onclick="updateCartQty(${item.id}, ${item.quantity + 1})">+</button>
        </div>
      </div>
      <button class="remove-btn" onclick="removeFromCart(${item.id})">🗑️</button>
    </div>`).join('');
}

async function addToCart(productId) {
  if (!state.token) {
    openModal('loginModal');
    toast('Please login to add items to cart', 'info');
    return;
  }
  try {
    await api('/cart', 'POST', { product_id: productId, quantity: 1 });
    await loadCart();
    toast('Added to cart! 🛒');
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function updateCartQty(cartId, qty) {
  if (qty < 1) {
    removeFromCart(cartId);
    return;
  }
  try {
    await api(`/cart/${cartId}`, 'PUT', { quantity: qty });
    await loadCart();
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function removeFromCart(cartId) {
  try {
    await api(`/cart/${cartId}`, 'DELETE');
    await loadCart();
    toast('Item removed from cart.');
  } catch (err) {
    toast(err.message, 'error');
  }
}

// ---- Checkout ----
async function handleCheckout(e) {
  e.preventDefault();
  const address = document.getElementById('shippingAddress').value;
  const payment = document.getElementById('paymentMethod').value;
  
  try {
    const data = await api('/orders', 'POST', { shipping_address: address, payment_method: payment });
    closeModal('checkoutModal');
    closeCart();
    toast(`Order placed! Order #${data.orderId}. Total: ${fmt(data.total)} 🎉`);
    await loadCart();
  } catch (err) {
    toast(err.message, 'error');
  }
}

function openCheckout() {
  if (!state.cart.length) { toast('Your cart is empty!', 'error'); return; }
  if (!state.user) { openModal('loginModal'); return; }
  closeCart();
  renderCheckoutSummary();
  openModal('checkoutModal');
}

function renderCheckoutSummary() {
  const total = state.cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  document.getElementById('checkoutSummary').innerHTML = `
    <div style="background:var(--gray-6);border-radius:var(--radius-sm);padding:1rem;margin-bottom:1rem">
      <div style="font-weight:700;margin-bottom:.75rem">Order Summary (${state.cart.length} items)</div>
      ${state.cart.map(i => `
        <div style="display:flex;justify-content:space-between;font-size:.85rem;color:var(--gray-3);margin-bottom:.3rem">
          <span>${i.name} × ${i.quantity}</span>
          <span>${fmt(i.price * i.quantity)}</span>
        </div>`).join('')}
      <div style="border-top:1px solid var(--gray-5);margin-top:.75rem;padding-top:.75rem;display:flex;justify-content:space-between;font-weight:800">
        <span>Total</span><span>${fmt(total)}</span>
      </div>
    </div>`;
}

// ---- Orders ----
async function loadOrders() {
  if (!state.token) { openModal('loginModal'); return; }
  const container = document.getElementById('ordersContainer');
  container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
  
  try {
    const orders = await api('/orders');
    if (!orders.length) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📦</div><h3>No orders yet</h3><p>Place your first order!</p></div>`;
      return;
    }
    
    container.innerHTML = orders.map(o => `
      <div style="background:var(--white);border-radius:var(--radius);padding:1.25rem;box-shadow:var(--shadow);margin-bottom:1rem">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.75rem">
          <div>
            <span style="font-weight:700">Order #${o.id}</span>
            <span style="color:var(--gray-3);font-size:.85rem;margin-left:.5rem">${new Date(o.created_at).toLocaleDateString('en-PK')}</span>
          </div>
          <div style="display:flex;align-items:center;gap:.75rem">
            <span class="badge badge-${o.status}">${o.status}</span>
            <span style="font-weight:700">${fmt(o.total_amount)}</span>
          </div>
        </div>
        <div style="color:var(--gray-3);font-size:.85rem">📍 ${o.shipping_address}</div>
        <div style="margin-top:.75rem;display:flex;flex-wrap:wrap;gap:.5rem">
          ${(o.items || []).map(i => `
            <div style="display:flex;align-items:center;gap:.5rem;background:var(--gray-6);padding:.4rem .75rem;border-radius:6px;font-size:.8rem">
              <img src="${i.image_url}" style="width:28px;height:28px;object-fit:cover;border-radius:4px">
              <span>${i.name} × ${i.quantity}</span>
            </div>`).join('')}
        </div>
      </div>`).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">😕</div><h3>${err.message}</h3></div>`;
  }
}

// ---- Admin ----
async function loadAdminStats() {
  try {
    const stats = await api('/admin/stats');
    document.getElementById('statProducts').textContent = stats.total_products;
    document.getElementById('statOrders').textContent = stats.total_orders;
    document.getElementById('statUsers').textContent = stats.total_users;
    document.getElementById('statRevenue').textContent = fmt(stats.total_revenue);
    
    const tbody = document.getElementById('recentOrdersBody');
    tbody.innerHTML = stats.recent_orders.map(o => `
      <tr>
        <td>#${o.id}</td>
        <td>${o.user_name}</td>
        <td>${fmt(o.total_amount)}</td>
        <td><span class="badge badge-${o.status}">${o.status}</span></td>
        <td>${new Date(o.created_at).toLocaleDateString('en-PK')}</td>
      </tr>`).join('');
  } catch (err) {
    toast('Failed to load admin stats: ' + err.message, 'error');
  }
}

async function loadAdminProducts() {
  try {
    const data = await api('/products?limit=50');
    const tbody = document.getElementById('adminProductsBody');
    tbody.innerHTML = data.products.map(p => `
      <tr>
        <td>${p.id}</td>
        <td>
          <div style="display:flex;align-items:center;gap:.75rem">
            <img src="${p.image_url}" style="width:40px;height:40px;object-fit:cover;border-radius:6px">
            <span style="font-weight:600">${p.name}</span>
          </div>
        </td>
        <td>${p.category_name || '—'}</td>
        <td>${fmt(p.price)}</td>
        <td>${p.stock}</td>
        <td>
          <button class="btn btn-primary" style="padding:.35rem .75rem;font-size:.8rem" onclick="openEditProduct(${p.id})">Edit</button>
          <button class="btn" style="padding:.35rem .75rem;font-size:.8rem;background:var(--error);color:white;margin-left:.25rem" onclick="deleteProduct(${p.id})">Delete</button>
        </td>
      </tr>`).join('');
  } catch (err) {
    toast('Failed to load products: ' + err.message, 'error');
  }
}

async function handleAddProduct(e) {
  e.preventDefault();
  const product = {
    name: document.getElementById('pName').value,
    price: parseFloat(document.getElementById('pPrice').value),
    original_price: parseFloat(document.getElementById('pOriginalPrice').value) || null,
    stock: parseInt(document.getElementById('pStock').value),
    brand: document.getElementById('pBrand').value,
    category_id: parseInt(document.getElementById('pCategory').value),
    image_url: document.getElementById('pImage').value,
    description: document.getElementById('pDesc').value,
    is_featured: document.getElementById('pFeatured').checked
  };
  
  try {
    await api('/products', 'POST', product);
    toast('Product added successfully! ✅');
    closeModal('addProductModal');
    document.getElementById('addProductForm').reset();
    loadAdminProducts();
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function deleteProduct(id) {
  if (!confirm('Delete this product? This cannot be undone.')) return;
  try {
    await api(`/products/${id}`, 'DELETE');
    toast('Product deleted.');
    loadAdminProducts();
  } catch (err) {
    toast(err.message, 'error');
  }
}

function openEditProduct(id) {
  const p = state.products.find(pr => pr.id === id);
  if (!p) return;
  // Populate edit form (reusing addProduct form with edit mode)
  document.getElementById('pName').value = p.name;
  document.getElementById('pPrice').value = p.price;
  document.getElementById('pOriginalPrice').value = p.original_price || '';
  document.getElementById('pStock').value = p.stock;
  document.getElementById('pBrand').value = p.brand || '';
  document.getElementById('pImage').value = p.image_url || '';
  document.getElementById('pDesc').value = p.description || '';
  document.getElementById('pFeatured').checked = p.is_featured;
  document.getElementById('addProductModal').querySelector('.modal-title').textContent = 'Edit Product';
  document.getElementById('addProductForm').dataset.editId = id;
  openModal('addProductModal');
}

// ---- Search ----
let searchTimer;
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.filters.search = e.target.value;
        loadProducts();
      }, 400);
    });
  }
});

// ---- Modal ----
function openModal(id) {
  document.getElementById(id).classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// ---- Cart Sidebar ----
function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('active');
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('active');
}

// ---- Page Navigation ----
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${page}`).classList.add('active');
  state.currentPage = page;
  
  if (page === 'home') loadProducts();
  if (page === 'orders') loadOrders();
  if (page === 'admin') {
    if (!state.user || state.user.role !== 'admin') {
      showPage('home');
      toast('Admin access required', 'error');
      return;
    }
    loadAdminStats();
    loadAdminTab('overview');
  }
}

function loadAdminTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  if (tab === 'overview') loadAdminStats();
  if (tab === 'products') {
    loadAdminProducts();
    populateCategorySelect();
  }
}

async function populateCategorySelect() {
  const sel = document.getElementById('pCategory');
  if (!sel) return;
  sel.innerHTML = '<option value="">Select Category</option>' +
    state.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

// ---- Init ----
async function init() {
  updateNavUI();
  await loadCategories();
  await loadProducts();
  if (state.token) await loadCart();
}

init();
