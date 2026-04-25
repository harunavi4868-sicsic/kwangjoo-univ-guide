// =====================================================
// GU Admin — QnA (student_questions 답변)
// =====================================================

let _qnaFilter = { lang: '', onlyUnanswered: false };

async function renderQna() {
  UI.setPageTitle('QnA 관리', '재학생/예비생 질문에 답변');
  await drawQnaList();
}

async function drawQnaList() {
  let rows = await DB.list('student_questions', { orderBy: 'created_at:desc' });
  if (_qnaFilter.lang) rows = rows.filter(r => r.language === _qnaFilter.lang);
  if (_qnaFilter.onlyUnanswered) rows = rows.filter(r => !r.is_answered);
  // 미답변 우선 정렬
  rows.sort((a, b) => Number(a.is_answered) - Number(b.is_answered));

  document.getElementById('content-area').innerHTML = `
    <div class="data-table-wrap">
      <div class="table-toolbar">
        <select class="filter-select" id="qna-lang">
          <option value="">전체 언어</option>
          <option value="zh" ${_qnaFilter.lang === 'zh' ? 'selected' : ''}>🇨🇳 中文</option>
          <option value="ko" ${_qnaFilter.lang === 'ko' ? 'selected' : ''}>🇰🇷 한국어</option>
          <option value="en" ${_qnaFilter.lang === 'en' ? 'selected' : ''}>🇬🇧 English</option>
        </select>
        <label style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;cursor:pointer;">
          <input type="checkbox" id="qna-only-unanswered" ${_qnaFilter.onlyUnanswered ? 'checked' : ''}> 미답변만
        </label>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:120px;">닉네임</th>
            <th>질문</th>
            <th style="width:90px;">언어</th>
            <th style="width:100px;">상태</th>
            <th style="width:140px;">등록일</th>
            <th style="width:90px;text-align:right;">액션</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0 ? `<tr><td colspan="6" class="empty-row"><i class="fas fa-comment-slash"></i>질문이 없습니다</td></tr>` :
            rows.map(r => `
              <tr>
                <td><strong>${UI.escape(r.nickname)}</strong></td>
                <td style="max-width:460px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${UI.escape(r.question)}</td>
                <td>${(r.language || 'zh').toUpperCase()}</td>
                <td><span class="status ${r.is_answered ? 'answered' : 'pending'}">${r.is_answered ? '답변완료' : '미답변'}</span></td>
                <td style="font-size:12px;color:#6b7280;">${UI.formatDate(r.created_at)}</td>
                <td style="text-align:right;">
                  <button class="btn-icon" onclick="openQnaAnswer('${r.id}')"><i class="fas fa-reply"></i></button>
                  <button class="btn-icon" onclick="deleteQna('${r.id}')"><i class="fas fa-trash"></i></button>
                </td>
              </tr>
            `).join('')
          }
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('qna-lang').onchange = (e) => { _qnaFilter.lang = e.target.value; drawQnaList(); };
  document.getElementById('qna-only-unanswered').onchange = (e) => { _qnaFilter.onlyUnanswered = e.target.checked; drawQnaList(); };
}

async function openQnaAnswer(id) {
  const r = await DB.get('student_questions', id);
  if (!r) return UI.toast('찾을 수 없음', 'error');
  const body = `
    <div class="detail-item detail-full" style="margin-bottom:16px;">
      <div class="detail-label">${UI.escape(r.nickname)} · ${(r.language || 'zh').toUpperCase()} · ${UI.formatDate(r.created_at)}</div>
      <div class="detail-value" style="white-space:pre-wrap;margin-top:8px;font-size:15px;">${UI.escape(r.question)}</div>
    </div>
    <label class="form-field">
      <span>답변 작성</span>
      <textarea id="qna-answer" rows="6" placeholder="답변을 입력하세요...">${UI.escape(r.answer || '')}</textarea>
    </label>
    <label class="form-field" style="margin-top:12px;">
      <span>답변자</span>
      <input type="text" id="qna-answered-by" value="${UI.escape(r.answered_by || 'admin')}">
    </label>
  `;
  const actions = `
    <button class="btn-ghost" onclick="UI.closeFormModal()">닫기</button>
    <button class="btn-primary" onclick="saveQnaAnswer('${id}')"><i class="fas fa-paper-plane"></i> 답변 저장</button>
  `;
  UI.openFormModal('QnA 답변', body, actions);
}

async function saveQnaAnswer(id) {
  const answer = document.getElementById('qna-answer').value.trim();
  if (!answer) return UI.toast('답변 내용을 입력하세요', 'error');
  const data = {
    answer,
    answered_by: document.getElementById('qna-answered-by').value.trim() || 'admin',
    answered_at: new Date().toISOString(),
    is_answered: true,
  };
  try {
    await DB.update('student_questions', id, data);
    UI.closeFormModal();
    UI.toast('답변 저장 완료', 'success');
    drawQnaList();
  } catch (err) { UI.toast('실패: ' + err.message, 'error'); }
}

async function deleteQna(id) {
  const ok = await UI.confirm('QnA 삭제', '정말 삭제하시겠습니까?');
  if (!ok) return;
  try {
    await DB.remove('student_questions', id);
    UI.toast('삭제 완료', 'success');
    drawQnaList();
  } catch (err) { UI.toast('삭제 실패: ' + err.message, 'error'); }
}

window.openQnaAnswer = openQnaAnswer;
window.saveQnaAnswer = saveQnaAnswer;
window.deleteQna = deleteQna;

Router && Router.register && Router.register('qna', renderQna);
