const form = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberInput = document.getElementById('remember');
const togglePassword = document.getElementById('togglePassword');
const socialButtons = Array.from(document.querySelectorAll('.btn-social'));
const toastContainer = document.getElementById('toastContainer');

const rememberedEmail = localStorage.getItem('rememberEmail');
if (rememberedEmail) {
  emailInput.value = rememberedEmail;
  rememberInput.checked = true;
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function createToast(type, title, message) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icon = document.createElement('div');
  icon.className = 'toast-icon';
  icon.innerHTML = type === 'success' ? '✓' : '✕';

  const content = document.createElement('div');
  content.className = 'toast-content';
  content.innerHTML = `<div class="toast-title">${title}</div><div class="toast-message">${message}</div>`;

  toast.appendChild(icon);
  toast.appendChild(content);
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.35s ease forwards';
    toast.addEventListener('animationend', () => toast.remove());
  }, 3000);
}

function showError(message) {
  createToast('error', 'Login Failed', message);
}

function showSuccess() {
  createToast('success', 'Login Successful', 'Welcome back!');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!isValidEmail(email) || password.length < 8) {
    showError('Invalid email or password.');
    return;
  }

  if (rememberInput.checked) {
    localStorage.setItem('rememberEmail', email);
  } else {
    localStorage.removeItem('rememberEmail');
  }

  showSuccess();
  setTimeout(() => {
    window.location.href = 'seller-dashboard.html';
  }, 1200);
});

togglePassword.addEventListener('click', () => {
  const hidden = passwordInput.type === 'password';
  passwordInput.type = hidden ? 'text' : 'password';
  togglePassword.textContent = hidden ? '🙈' : '👁️';
});

socialButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const provider = button.dataset.provider;
    if (provider === 'Google') {
      window.location.href = 'https://accounts.google.com/signin';
      return;
    }
    createToast('success', `Continue with ${provider}`, `Signing in with ${provider} is not available in this demo.`);
  });
});
