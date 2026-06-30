// ============================================
// ASpect Media - Authentication System
// ============================================

const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'aspect2026'
};

const TOKEN_KEY = 'aspect_admin_token';

// ============================================
// LOGIN
// ============================================
function initLogin() {
  const loginForm = document.getElementById('login-form');
  if (!loginForm) return;

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorMsg = document.querySelector('.error-msg');

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      // Generate simple token
      const token = btoa(username + ':' + Date.now());
      localStorage.setItem(TOKEN_KEY, token);

      // Redirect to dashboard
      window.location.href = 'dashboard.html';
    } else {
      errorMsg.textContent = getErrorText();
      errorMsg.classList.add('show');

      // Shake animation
      loginForm.style.animation = 'shake 0.5s ease';
      setTimeout(() => {
        loginForm.style.animation = '';
      }, 500);
    }
  });
}

function getErrorText() {
  const lang = localStorage.getItem('aspect-lang') || 'ar';
  return lang === 'ar' 
    ? 'اسم المستخدم أو كلمة المرور غير صحيحة'
    : 'Invalid username or password';
}

// ============================================
// CHECK AUTH
// ============================================
function checkAuth() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    window.location.href = 'admin-login.html';
    return false;
  }
  return true;
}

// ============================================
// LOGOUT
// ============================================
function logout() {
  localStorage.removeItem(TOKEN_KEY);
  window.location.href = 'admin-login.html';
}

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initLogin();

  // Logout button
  const logoutBtn = document.querySelector('.logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
});

// Add shake animation
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-10px); }
    75% { transform: translateX(10px); }
  }
`;
document.head.appendChild(style);
