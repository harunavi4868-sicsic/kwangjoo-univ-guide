// =====================================================
// GU Admin — FAQ CRUD (5 카테고리 × 3개 언어 필수)
// =====================================================

const FAQ_CATEGORIES = [
  { key: 'admission', label: '입학', icon: 'fa-door-open' },
  { key: 'scholarship', label: '장학금', icon: 'fa-award' },
  { key: 'life', label: '생활', icon: 'fa-home' },
  { key: 'career', label: '취업', icon: 'fa-briefcase' },
  { key: 'etc', label: '기타', icon: 'fa-ellipsis-h' },
];

let _faqFilter = { category: '' };

async function renderFaq() {
  UI.setPageTitle('FAQ 관리', '자주 묻는 질문 — 3개 언어(ZH/KO/EN) 필수');
  await drawFaqList();
}

async function drawFaqList() {
  let rows = await DB.list('faqs', { orderBy: 'display_order:asc' });
  if (_faqFilter.category) rows = rows.filter(r => r.category === _faqFilter.category);

  const catOptions = FAQ_CATEGORIES.map(c => `<option value="${c.key}" ${_faqFilter.category === c.key ? 'selected' : ''}>${c.label}</option>`).join('');

  document.getElementById('content-area').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;gap:12px;flex-wrap:wrap;">
      <select class="filter-select" id="faq-category">
        <option value="">전체 카테고리</option>
        ${catOptions}
      </select>
      <button class="btn-primary" onclick="openFaqForm()"><i class="fas fa-plus"></i> 새 FAQ 추가</button>
    </div>
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:100px;">카테고리</th>
            <th style="width:60px;">순서</th>
            <th>질문 (ZH / KO / EN)</th>
            <th style="width:80px;">활성</th>
            <th style="width:120px;text-align:right;">액션</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0 ? `<tr><td colspan="5" class="empty-row"><i class="fas fa-question"></i>FAQ가 없습니다</td></tr>` :
            rows.map(r => {
              const cat = FAQ_CATEGORIES.find(c => c.key === r.category) || { label: r.category, icon: 'fa-tag' };
              return `
                <tr>
                  <td><span style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;background:#fafbfc;border-radius:999px;font-size:12px;font-weight:700;"><i class="fas ${cat.icon}"></i>${cat.label}</span></td>
                  <td style="font-family:Montserrat;font-weight:700;">${r.display_order || 0}</td>
                  <td>
                    <div style="font-weight:700;margin-bottom:2px;">${UI.escape(r.question_zh || '-')}</div>
                    <div style="font-size:12px;color:#6b7280;">${UI.escape(r.question_ko || '-')} · ${UI.escape(r.question_en || '-')}</div>
                  </td>
                  <td>
                    <label class="toggle">
                      <input type="checkbox" ${r.is_active ? 'checked' : ''} onchange="toggleFaq('${r.id}', this.checked)">
                      <span class="toggle-slider"></span>
                    </label>
                  </td>
                  <td style="text-align:right;">
                    <button class="btn-icon" onclick="openFaqForm('${r.id}')"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon" onclick="deleteFaq('${r.id}')"><i class="fas fa-trash"></i></button>
                  </td>
                </tr>
              `;
            }).join('')
          }
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('faq-category').onchange = (e) => { _faqFilter.category = e.target.value; drawFaqList(); };
}

async function openFaqForm(id) {
  const editing = !!id;
  const row = editing ? await DB.get('faqs', id) : {
    category: 'admission', display_order: 0, is_active: true,
    question_zh: '', question_ko: '', question_en: '',
    answer_zh: '', answer_ko: '', answer_en: '',
  };
  const catOptions = FAQ_CATEGORIES.map(c => `<option value="${c.key}" ${row.category === c.key ? 'selected' : ''}>${c.label}</option>`).join('');
  const body = `
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:16px;">
      <label class="form-field">
        <span>카테고리</span>
        <select id="faq-cat">${catOptions}</select>
      </label>
      <label class="form-field">
        <span>표시 순서</span>
        <input type="number" id="faq-order" value="${row.display_order || 0}">
      </label>
      <label class="form-field">
        <span>활성</span>
        <select id="faq-active">
          <option value="true" ${row.is_active ? 'selected' : ''}>활성</option>
          <option value="false" ${!row.is_active ? 'selected' : ''}>비활성</option>
        </select>
      </label>
    </div>
    <div class="lang-tabs">
      <button class="lang-tab active" data-lang="zh">🇨🇳 中文</button>
      <button class="lang-tab" data-lang="ko">🇰🇷 한국어</button>
      <button class="lang-tab" data-lang="en">🇬🇧 English</button>
    </div>
    ${['zh', 'ko', 'en'].map((lang, i) => `
      <div class="lang-panel ${i === 0 ? 'active' : ''}" data-panel="${lang}">
        <label class="form-field">
          <span>질문 (${lang.toUpperCase()})</span>
          <input type="text" id="faq-q-${lang}" value="${UI.escape(row[`question_${lang}`] || '')}" required>
        </label>
        <label class="form-field" style="margin-top:12px;">
          <span>답변 (${lang.toUpperCase()})</span>
          <textarea id="faq-a-${lang}" rows="5">${UI.escape(row[`answer_${lang}`] || '')}</textarea>
        </label>
      </div>
    `).join('')}
  `;
  const actions = `
    <button class="btn-ghost" onclick="UI.closeFormModal()">취소</button>
    <button class="btn-primary" onclick="saveFaq('${id || ''}')"><i class="fas fa-save"></i> 저장</button>
  `;
  UI.openFormModal(editing ? 'FAQ 수정' : '새 FAQ 추가', body, actions);
  document.querySelectorAll('.lang-tab').forEach(t => {
    t.onclick = () => {
      document.querySelectorAll('.lang-tab').forEach(x => x.classList.remove('active'));
      document.querySelectorAll('.lang-panel').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.querySelector(`.lang-panel[data-panel="${t.dataset.lang}"]`).classList.add('active');
    };
  });
}

async function saveFaq(id) {
  const data = {
    category: document.getElementById('faq-cat').value,
    display_order: parseInt(document.getElementById('faq-order').value) || 0,
    is_active: document.getElementById('faq-active').value === 'true',
    question_zh: document.getElementById('faq-q-zh').value.trim(),
    question_ko: document.getElementById('faq-q-ko').value.trim(),
    question_en: document.getElementById('faq-q-en').value.trim(),
    answer_zh: document.getElementById('faq-a-zh').value.trim(),
    answer_ko: document.getElementById('faq-a-ko').value.trim(),
    answer_en: document.getElementById('faq-a-en').value.trim(),
  };
  if (!data.question_zh || !data.question_ko || !data.question_en) return UI.toast('3개 언어 질문 모두 입력 필수', 'error');
  if (!data.answer_zh || !data.answer_ko || !data.answer_en) return UI.toast('3개 언어 답변 모두 입력 필수', 'error');
  try {
    if (id) await DB.update('faqs', id, data);
    else await DB.insert('faqs', data);
    UI.closeFormModal();
    UI.toast(id ? 'FAQ 수정 완료' : 'FAQ 등록 완료', 'success');
    drawFaqList();
  } catch (err) { UI.toast('실패: ' + err.message, 'error'); }
}

async function toggleFaq(id, active) {
  try { await DB.update('faqs', id, { is_active: active }); UI.toast(active ? '활성화' : '비활성화', 'success'); }
  catch (err) { UI.toast('실패: ' + err.message, 'error'); }
}

async function deleteFaq(id) {
  const ok = await UI.confirm('FAQ 삭제', '정말 삭제하시겠습니까?');
  if (!ok) return;
  try { await DB.remove('faqs', id); UI.toast('삭제 완료', 'success'); drawFaqList(); }
  catch (err) { UI.toast('실패: ' + err.message, 'error'); }
}

window.openFaqForm = openFaqForm;
window.saveFaq = saveFaq;
window.toggleFaq = toggleFaq;
window.deleteFaq = deleteFaq;

Router && Router.register && Router.register('faq', renderFaq);
