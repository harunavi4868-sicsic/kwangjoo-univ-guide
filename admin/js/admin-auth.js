// =====================================================
// GU Admin — Auth (Session Gate)
// =====================================================

const Auth = {
  SESSION_KEY: 'gu_admin_session',

  isLoggedIn() {
    return sessionStorage.getItem(this.SESSION_KEY) === 'ok';
  },

  login(id, pw) {
    const cfg = window.ADMIN_CONFIG;
    if (id === cfg.ADMIN_ID && pw === cfg.ADMIN_PW) {
      sessionStorage.setItem(this.SESSION_KEY, 'ok');
      return true;
    }
    return false;
  },

  logout() {
    sessionStorage.removeItem(this.SESSION_KEY);
    location.reload();
  },

  guard() {
    if (this.isLoggedIn()) {
      document.getElementById('login-screen').style.display = 'none';
      document.getElementById('admin-shell').style.display = 'flex';
      return true;
    } else {
      document.getElementById('login-screen').style.display = 'flex';
      document.getElementById('admin-shell').style.display = 'none';
      return false;
    }
  },
};

window.Auth = Auth;
