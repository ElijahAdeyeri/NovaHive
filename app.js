const state = {
  verificationCode: null,
  stage: 'login',
};

function createToast(type, title, message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<div class="toast-icon">${type === 'success' ? '✓' : '!'}</div><div><strong>${title}</strong><p>${message}</p></div>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('transitionend', () => toast.remove());
  }, 2800);
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('currentUser') || 'null');
}

function saveCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

function initTheme() {
  const theme = localStorage.getItem('theme') || 'light';
  document.documentElement.dataset.theme = theme;
  const toggle = document.getElementById('themeToggle');
  if (toggle) toggle.textContent = theme === 'light' ? 'Dark' : 'Light';
}

function toggleTheme() {
  const current = document.documentElement.dataset.theme || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
  const toggle = document.getElementById('themeToggle');
  if (toggle) toggle.textContent = next === 'light' ? 'Dark' : 'Light';
}

function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function showSection(id) {
  const section = document.getElementById(id);
  if (section) {
    section.classList.remove('hidden');
  }
}

function handleLoginStart() {
  const email = document.getElementById('loginEmail').value.trim();
  if (!email || !/.+@.+\..+/.test(email)) {
    createToast('error', 'Invalid Email', 'Please enter a valid email address.');
    return;
  }

  state.verificationCode = generateVerificationCode();
  console.log('Verification code:', state.verificationCode);
  createToast('success', 'Code Sent', 'Enter the verification code sent to your email.');
  showSection('verifySection');
}

function handleVerify() {
  const codeInput = document.getElementById('verificationCode').value.trim();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (codeInput !== state.verificationCode) {
    createToast('error', 'Invalid Code', 'The verification code is incorrect.');
    return;
  }

  if (!password || password.length < 6) {
    createToast('error', 'Invalid Password', 'Password must be at least 6 characters.');
    return;
  }

  const adminEmail = 'Adminnovahive@gmail.com'.toLowerCase();
  const adminPass = 'NovaHiveAdmin';
  const normalizedEmail = email.toLowerCase();

  const displayName = email.split('@')[0].replace(/[._-]/g, ' ').replace(/(^|\s)\S/g, (s) => s.toUpperCase());
  const user = {
    name: displayName,
    email,
    role: normalizedEmail === adminEmail && password === adminPass ? 'admin' : 'user',
    image: null,
    orders: [],
    cart: [],
    views: 0,
    logins: Number(localStorage.getItem('loginCount') || 0) + 1,
  };

  saveCurrentUser(user);
  localStorage.setItem('loginCount', user.logins);
  localStorage.setItem('marketViews', Number(localStorage.getItem('marketViews') || 0));

  createToast('success', 'Welcome to NovaHive', `Hello ${displayName}!`);
  setTimeout(() => {
    window.location.href = 'dashboard.html';
  }, 900);
}

function initDashboard() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  const sidebarNameEl = document.getElementById('sidebarName');
  const nameEl = document.getElementById('dashboardName');
  const emailEl = document.getElementById('dashboardEmail');
  const userType = document.getElementById('userRole');
  if (sidebarNameEl) sidebarNameEl.textContent = user.name;
  if (nameEl) nameEl.textContent = user.name;
  if (emailEl) emailEl.textContent = user.email;
  if (userType) userType.textContent = user.role === 'admin' ? 'Admin' : 'Seller';

  const avatar = document.getElementById('dashboardAvatar');
  if (avatar) {
    if (user.image) {
      avatar.style.backgroundImage = `url('${user.image}')`;
      avatar.textContent = '';
    } else {
      avatar.style.backgroundImage = 'none';
      avatar.textContent = user.name.slice(0, 2).toUpperCase();
    }
  }

  const loginCountEl = document.getElementById('loginCount');
  if (loginCountEl) loginCountEl.textContent = localStorage.getItem('loginCount') || '0';
  const views = Number(localStorage.getItem('marketViews') || 0) + 1;
  localStorage.setItem('marketViews', views);
  const viewsCountEl = document.getElementById('viewsCount');
  if (viewsCountEl) viewsCountEl.textContent = String(views);

  const greetingEl = document.getElementById('welcomeText');
  if (greetingEl) greetingEl.textContent = `Welcome to NovaHive, ${user.name}`;

  if (user.role !== 'admin') {
    document.getElementById('adminPanel').classList.add('hidden');
  }

  renderCart();
  renderOrders();
}

function updateSettingsPreview(user) {
  const previewName = document.getElementById('previewName');
  const previewEmail = document.getElementById('previewEmail');
  const avatar = document.getElementById('profileAvatar');
  if (previewName) previewName.textContent = user.name;
  if (previewEmail) previewEmail.textContent = user.email;
  if (avatar) {
    if (user.image) {
      avatar.style.backgroundImage = `url('${user.image}')`;
      avatar.textContent = '';
    } else {
      avatar.style.backgroundImage = 'none';
      avatar.textContent = user.name.slice(0, 2).toUpperCase();
    }
  }
}

function handleSettingsInit() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('profileName').value = user.name;
  document.getElementById('profileEmail').value = user.email;
  updateSettingsPreview(user);
}

function handleProfileSave() {
  const user = getCurrentUser();
  if (!user) return;
  const name = document.getElementById('profileName').value.trim();
  if (name) {
    user.name = name;
    saveCurrentUser(user);
    updateSettingsPreview(user);
    createToast('success', 'Saved', 'Your profile has been updated.');
    setTimeout(() => window.location.href = 'dashboard.html', 900);
  }
}

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const user = getCurrentUser();
    user.image = e.target.result;
    saveCurrentUser(user);
    updateSettingsPreview(user);
  };
  reader.readAsDataURL(file);
}

function renderCart() {
  const user = getCurrentUser();
  if (!user) return;
  const cart = user.cart || [];
  const cartList = document.getElementById('cartList');
  if (!cartList) return;
  cartList.innerHTML = cart.length ? cart.map((item) => `<div class="cart-item"><div><strong>${item.title}</strong><p>${item.description}</p></div><div>$${item.price.toFixed(2)}</div></div>`).join('') : '<p class="muted">Your cart is empty.</p>';
}

function renderOrders() {
  const user = getCurrentUser();
  if (!user) return;
  const orders = user.orders || [];
  const orderList = document.getElementById('orderList');
  if (!orderList) return;
  orderList.innerHTML = orders.length ? orders.map((order) => `<div class="order-card"><div><strong>${order.title}</strong><p>${order.description}</p></div><div>$${order.price.toFixed(2)}</div></div>`).join('') : '<p class="muted">No orders yet.</p>';
}

function addProduct() {
  const title = document.getElementById('productTitle').value.trim();
  const description = document.getElementById('productDescription').value.trim();
  const price = parseFloat(document.getElementById('productPrice').value);
  if (!title || !description || Number.isNaN(price)) {
    createToast('error', 'Missing info', 'Please complete all product fields.');
    return;
  }
  const user = getCurrentUser();
  const product = {title, description, price};
  user.orders = user.orders || [];
  user.orders.push(product);
  saveCurrentUser(user);
  createToast('success', 'Product added', 'Your product is ready for buyers.');
  renderOrders();
}

function addToCart() {
  const user = getCurrentUser();
  if (!user) return;
  const title = document.getElementById('cartProductTitle').value.trim();
  const description = document.getElementById('cartProductDescription').value.trim();
  const price = parseFloat(document.getElementById('cartProductPrice').value);
  if (!title || !description || Number.isNaN(price)) {
    createToast('error', 'Incomplete item', 'Please add product title, description, and price.');
    return;
  }
  user.cart = user.cart || [];
  user.cart.push({title, description, price});
  saveCurrentUser(user);
  createToast('success', 'Added to cart', 'You can now checkout with the cart.');
  renderCart();
}

function checkout() {
  const user = getCurrentUser();
  if (!user || !user.cart || !user.cart.length) {
    createToast('error', 'Cart empty', 'Add an item before checking out.');
    return;
  }
  const total = user.cart.reduce((sum, item) => sum + item.price, 0);
  user.cart = [];
  saveCurrentUser(user);
  createToast('success', 'Payment Complete', `Paid $${total.toFixed(2)} to the seller.`);
  renderCart();
}

function initPage() {
  initTheme();
  const loginStart = document.getElementById('loginStart');
  if (loginStart) {
    loginStart.addEventListener('click', handleLoginStart);
    document.getElementById('verifyButton').addEventListener('click', handleVerify);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    return;
  }
  const dashboard = document.getElementById('dashboardPage');
  if (dashboard) {
    initDashboard();
    document.getElementById('logoutBtn').addEventListener('click', () => { localStorage.removeItem('currentUser'); window.location.href = 'index.html'; });
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('messageBtn')?.addEventListener('click', () => createToast('success', 'Message sent', 'Your message has been delivered.'));
    document.getElementById('addProductBtn')?.addEventListener('click', addProduct);
    document.getElementById('addToCartBtn')?.addEventListener('click', addToCart);
    document.getElementById('checkoutBtn')?.addEventListener('click', checkout);
    return;
  }
  const settings = document.getElementById('settingsPage');
  if (settings) {
    handleSettingsInit();
    document.getElementById('saveProfile').addEventListener('click', handleProfileSave);
    document.getElementById('avatarUpload').addEventListener('change', handleImageUpload);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  }
}

document.addEventListener('DOMContentLoaded', initPage);
