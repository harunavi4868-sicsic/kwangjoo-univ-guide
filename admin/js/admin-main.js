// =====================================================
// GU Admin — Main Bootstrap
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
  // Storage indicator
  const label = document.getElementById('storage-label');
  const indicator = document.getElementById('storage-indicator');
  if (DB && DB.type === 'Supabase') {
    label.textContent = 'Supabase 연결됨';
    indicator.classList.add('supabase');
  } else {
    label.textContent = 'LocalStorage (임시)';
  }

  // Login form
  const loginForm = document.getElementById('login-form');
  loginForm.onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById('login-id').value.trim();
    const pw = document.getElementById('login-pw').value;
    const err = document.getElementById('login-error');
    if (Auth.login(id, pw)) {
      err.textContent = '';
      bootAdmin();
    } else {
      err.textContent = '아이디 또는 비밀번호가 올바르지 않습니다';
    }
  };

  // Logout
  document.getElementById('btn-logout').onclick = async () => {
    const ok = await UI.confirm('로그아웃', '정말 로그아웃하시겠습니까?');
    if (ok) Auth.logout();
  };

  // Initial guard
  if (Auth.guard()) {
    bootAdmin();
  }
});

function bootAdmin() {
  Auth.guard();
  Router.init();
}
