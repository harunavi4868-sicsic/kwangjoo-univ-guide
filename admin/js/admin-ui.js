// =====================================================
// GU Admin — UI Utils (Toast, Modal, Escape, Format)
// =====================================================

const UI = {
  toast(msg, type = 'info', timeout = 2800) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icon = { success: 'check-circle', error: 'times-circle', info: 'info-circle' }[type] || 'info-circle';
    el.innerHTML = `<i class="fas fa-${icon}"></i><span>${this.escape(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      setTimeout(() => el.remove(), 300);
    }, timeout);
  },

  confirm(title, message) {
    return new Promise(resolve => {
      const modal = document.getElementById('confirm-modal');
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-message').textContent = message;
      modal.style.display = 'flex';
      const ok = document.getElementById('confirm-ok');
      const cancel = document.getElementById('confirm-cancel');
      const close = (v) => {
        modal.style.display = 'none';
        ok.onclick = null;
        cancel.onclick = null;
        resolve(v);
      };
      ok.onclick = () => close(true);
      cancel.onclick = () => close(false);
    });
  },

  openFormModal(title, bodyHTML, actionsHTML) {
    const modal = document.getElementById('form-modal');
    document.getElementById('form-modal-title').textContent = title;
    document.getElementById('form-modal-body').innerHTML = bodyHTML;
    document.getElementById('form-modal-actions').innerHTML = actionsHTML || '';
    modal.style.display = 'flex';
    document.getElementById('form-modal-close').onclick = () => this.closeFormModal();
  },

  closeFormModal() {
    document.getElementById('form-modal').style.display = 'none';
  },

  escape(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, s => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[s]));
  },

  formatDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${day} ${h}:${min}`;
  },

  formatRelative(iso) {
    if (!iso) return '-';
    const diff = Date.now() - new Date(iso).getTime();
    const min = Math.floor(diff / 60000);
    if (min < 1) return '방금 전';
    if (min < 60) return `${min}분 전`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}시간 전`;
    const day = Math.floor(hr / 24);
    if (day < 30) return `${day}일 전`;
    return this.formatDate(iso);
  },

  // CSV export utility
  exportCSV(filename, rows, columns) {
    const headers = columns.map(c => c.label);
    const data = rows.map(r => columns.map(c => {
      let v = typeof c.value === 'function' ? c.value(r) : r[c.value];
      if (v === null || v === undefined) v = '';
      v = String(v).replace(/"/g, '""');
      if (/[",\n]/.test(v)) v = `"${v}"`;
      return v;
    }));
    const csv = [headers.join(','), ...data.map(r => r.join(','))].join('\n');
    const bom = '\uFEFF'; // Excel UTF-8
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    UI.toast(`${rows.length}건 CSV 다운로드 완료`, 'success');
  },

  setPageTitle(title, sub) {
    document.getElementById('page-title').textContent = title;
    document.getElementById('page-sub').textContent = sub || '';
  },
};

window.UI = UI;
