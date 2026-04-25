// =====================================================
// GU Admin — Notices CRUD (다국어 zh/ko/en)
// =====================================================

async function renderNotices() {
  UI.setPageTitle('공지사항 관리', '앱 메인 롤링 배너에 노출되는 공지');
  const rows = await DB.list('notices', { orderBy: 'priority:desc' });

  document.getElementById('content-area').innerHTML = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:16px;">
      <button class="btn-primary" onclick="openNoticeForm()"><i class="fas fa-plus"></i> 새 공지 작성</button>
    </div>
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:80px;">우선순위</th>
            <th>제목 (ZH / KO / EN)</th>
            <th style="width:90px;">활성</th>
            <th style="width:140px;">작성일</th>
            <th style="width:140px;text-align:right;">액션</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0 ? `<tr><td colspan="5" class="empty-row"><i class="fas fa-inbox"></i>공지사항이 없습니다</td></tr>` :
            rows.map(r => `
              <tr>
                <td><strong style="font-family:Montserrat;">${r.priority || 0}</strong></td>
                <td>
                  <div style="font-weight:700;margin-bottom:2px;">${UI.escape(r.title_zh || '-')}</div>
                  <div style="font-size:12px;color:#6b7280;">${UI.escape(r.title_ko || '-')} · ${UI.escape(r.title_en || '-')}</div>
                </td>
                <td>
                  <label class="toggle">
                    <input type="checkbox" ${r.is_active ? 'checked' : ''} onchange="toggleNotice('${r.id}', this.checked)">
                    <span class="toggle-slider"></span>
                  </label>
                </td>
                <td style="font-size:12px;color:#6b7280;">${UI.formatDate(r.created_at)}</td>
                <td style="text-align:right;">
                  <button class="btn-icon" onclick="openNoticeForm('${r.id}')"><i class="fas fa-edit"></i></button>
                  <button class="btn-icon" onclick="deleteNotice('${r.id}')"><i class="fas fa-trash"></i></button>
                </td>
              </tr>
            `).join('')
          }
        </tbody>
      </table>
    </div>
  `;
}

async function openNoticeForm(id) {
  const editing = !!id;
  const row = editing ? await DB.get('notices', id) : { title_zh: '', title_ko: '', title_en: '', content_zh: '', content_ko: '', content_en: '', priority: 0, is_active: true };
  const body = `
    <div class="lang-tabs">
      <button class="lang-tab active" data-lang="zh">🇨🇳 中文</button>
      <button class="lang-tab" data-lang="ko">🇰🇷 한국어</button>
      <button class="lang-tab" data-lang="en">🇬🇧 English</button>
    </div>
    ${['zh', 'ko', 'en'].map((lang, i) => `
      <div class="lang-panel ${i === 0 ? 'active' : ''}" data-panel="${lang}">
        <label class="form-field">
          <span>제목 (${lang.toUpperCase()})</span>
          <input type="text" id="notice-title-${lang}" value="${UI.escape(row[`title_${lang}`] || '')}" required>
        </label>
        <label class="form-field" style="margin-top:12px;">
          <span>본문 (${lang.toUpperCase()})</span>
          <textarea id="notice-content-${lang}">${UI.escape(row[`content_${lang}`] || '')}</textarea>
        </label>
      </div>
    `).join('')}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px;">
      <label class="form-field">
        <span>우선순위 (높을수록 먼저)</span>
        <input type="number" id="notice-priority" value="${row.priority || 0}">
      </label>
      <label class="form-field">
        <span>활성 여부</span>
        <select id="notice-active">
          <option value="true" ${row.is_active ? 'selected' : ''}>활성</option>
          <option value="false" ${!row.is_active ? 'selected' : ''}>비활성</option>
        </select>
      </label>
    </div>
  `;
  const actions = `
    <button class="btn-ghost" onclick="UI.closeFormModal()">취소</button>
    <button class="btn-primary" onclick="saveNotice('${id || ''}')"><i class="fas fa-save"></i> 저장</button>
  `;
  UI.openFormModal(editing ? '공지사항 수정' : '새 공지사항', body, actions);
  // Tab switching
  document.querySelectorAll('.lang-tab').forEach(t => {
    t.onclick = () => {
      document.querySelectorAll('.lang-tab').forEach(x => x.classList.remove('active'));
      document.querySelectorAll('.lang-panel').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.querySelector(`.lang-panel[data-panel="${t.dataset.lang}"]`).classList.add('active');
    };
  });
}

async function saveNotice(id) {
  const data = {
    title_zh: document.getElementById('notice-title-zh').value.trim(),
    title_ko: document.getElementById('notice-title-ko').value.trim(),
    title_en: document.getElementById('notice-title-en').value.trim(),
    content_zh: document.getElementById('notice-content-zh').value.trim(),
    content_ko: document.getElementById('notice-content-ko').value.trim(),
    content_en: document.getElementById('notice-content-en').value.trim(),
    priority: parseInt(document.getElementById('notice-priority').value) || 0,
    is_active: document.getElementById('notice-active').value === 'true',
  };
  if (!data.title_zh || !data.title_ko || !data.title_en) {
    return UI.toast('3개 언어 제목을 모두 입력하세요', 'error');
  }
  try {
    if (id) await DB.update('notices', id, data);
    else await DB.insert('notices', data);
    UI.closeFormModal();
    UI.toast(id ? '공지 수정 완료' : '공지 등록 완료', 'success');
    renderNotices();
  } catch (err) {
    UI.toast('저장 실패: ' + err.message, 'error');
  }
}

async function toggleNotice(id, active) {
  try {
    await DB.update('notices', id, { is_active: active });
    UI.toast(active ? '활성화됨' : '비활성화됨', 'success');
  } catch (err) { UI.toast('실패: ' + err.message, 'error'); }
}

async function deleteNotice(id) {
  const ok = await UI.confirm('공지사항 삭제', '정말 삭제하시겠습니까? 복구할 수 없습니다.');
  if (!ok) return;
  try {
    await DB.remove('notices', id);
    UI.toast('삭제 완료', 'success');
    renderNotices();
  } catch (err) { UI.toast('삭제 실패: ' + err.message, 'error'); }
}

window.openNoticeForm = openNoticeForm;
window.saveNotice = saveNotice;
window.toggleNotice = toggleNotice;
window.deleteNotice = deleteNotice;

Router && Router.register && Router.register('notices', renderNotices);
