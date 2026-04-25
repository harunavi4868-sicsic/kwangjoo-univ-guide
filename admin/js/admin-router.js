// =====================================================
// GU Admin — Hash Router
// =====================================================

const Router = {
  routes: {},

  register(name, handler) {
    this.routes[name] = handler;
  },

  async navigate(name) {
    const handler = this.routes[name] || this.routes['dashboard'];
    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.route === name);
    });
    // Clear content
    const area = document.getElementById('content-area');
    area.innerHTML = '<div style="text-align:center;padding:60px;color:#9ca3af;"><i class="fas fa-spinner fa-spin fa-2x"></i></div>';
    try {
      await handler();
    } catch (err) {
      console.error(err);
      area.innerHTML = `<div class="card"><h3 style="color:#ef4444;"><i class="fas fa-exclamation-triangle"></i> 오류</h3><p>${UI.escape(err.message)}</p></div>`;
    }
  },

  init() {
    window.addEventListener('hashchange', () => {
      const name = location.hash.replace('#', '') || 'dashboard';
      this.navigate(name);
    });
    const initial = location.hash.replace('#', '') || 'dashboard';
    this.navigate(initial);
  },
};

window.Router = Router;
