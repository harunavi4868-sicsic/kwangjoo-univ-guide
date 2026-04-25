// =====================================================
// GU Admin — Applications (입학신청서 관리)
// =====================================================

let _appsFilter = { status: '', search: '' };

async function renderApplications() {
  UI.setPageTitle('입학신청 관리', '제출된 입학신청서 조회 및 상태 관리');
  await drawAppsList();
}

async function drawAppsList() {
  const all = await DB.list('applications', { orderBy: 'created_at:desc' });
  let rows = all;
  if (_appsFilter.status) rows = rows.filter(r => r.status === _appsFilter.status);
  if (_appsFilter.search) {
    const q = _appsFilter.search.toLowerCase();
    rows = rows.filter(r =>
      (r.name || '').toLowerCase().includes(q) ||
      (r.email || '').toLowerCase().includes(q) ||
      (r.nationality || '').toLowerCase().includes(q)
    );
  }

  document.getElementById('content-area').innerHTML = `
    <div class="data-table-wrap">
      <div class="table-toolbar">
        <input type="text" class="search-input" placeholder="이름 · 이메일 · 국적 검색..." value="${UI.escape(_appsFilter.search)}" id="apps-search">
        <select class="filter-select" id="apps-status">
          <option value="">전체 상태</option>
          <option value="접수" ${_appsFilter.status === '접수' ? 'selected' : ''}>접수</option>
          <option value="검토중" ${_appsFilter.status === '검토중' ? 'selected' : ''}>검토중</option>
          <option value="완료" ${_appsFilter.status === '완료' ? 'selected' : ''}>완료</option>
          <option value="반려" ${_appsFilter.status === '반려' ? 'selected' : ''}>반려</option>
        </select>
        <button class="btn-secondary" onclick="exportAppsCSV()"><i class="fas fa-download"></i> CSV 다운로드</button>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>이름</th>
            <th>국적</th>
            <th>이메일</th>
            <th>TOPIK</th>
            <th>희망학과</th>
            <th>상태</th>
            <th>접수일</th>
            <th style="text-align:right;">액션</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0 ? `<tr><td colspan="8" class="empty-row"><i class="fas fa-inbox"></i>조건에 맞는 신청이 없습니다</td></tr>` :
            rows.map(r => `
              <tr>
                <td><strong>${UI.escape(r.name)}</strong></td>
                <td>${UI.escape(r.nationality)}</td>
                <td><a href="mailto:${UI.escape(r.email)}" style="color:#3b82f6;">${UI.escape(r.email)}</a></td>
                <td style="font-family:Montserrat;font-weight:700;">${r.topik_level || 0}급</td>
                <td>${UI.escape(r.desired_major || '-')}</td>
                <td><span class="status ${statusClass(r.status)}">${UI.escape(r.status)}</span></td>
                <td style="font-size:12px;color:#6b7280;">${UI.formatDate(r.created_at)}</td>
                <td style="text-align:right;">
                  <button class="btn-icon" onclick="openAppDetail('${r.id}')" title="상세"><i class="fas fa-eye"></i></button>
                </td>
              </tr>
            `).join('')
          }
        </tbody>
      </table>
    </div>
    <div style="margin-top:12px;color:#6b7280;font-size:13px;">총 <strong>${rows.length}</strong>건</div>
  `;

  // 이벤트 바인딩
  document.getElementById('apps-search').oninput = (e) => {
    _appsFilter.search = e.target.value;
    drawAppsList();
  };
  document.getElementById('apps-status').onchange = (e) => {
    _appsFilter.status = e.target.value;
    drawAppsList();
  };
}

async function openAppDetail(id) {
  const r = await DB.get('applications', id);
  if (!r) return UI.toast('찾을 수 없음', 'error');
  const body = `
    <div class="detail-grid">
      <div class="detail-item"><div class="detail-label">이름</div><div class="detail-value">${UI.escape(r.name)}</div></div>
      <div class="detail-item"><div class="detail-label">국적</div><div class="detail-value">${UI.escape(r.nationality)}</div></div>
      <div class="detail-item"><div class="detail-label">이메일</div><div class="detail-value"><a href="mailto:${UI.escape(r.email)}?subject=[광주대학교] 입학신청 관련" style="color:#3b82f6;">${UI.escape(r.email)}</a></div></div>
      <div class="detail-item"><div class="detail-label">WeChat / 연락처</div><div class="detail-value">${UI.escape(r.phone_wechat || '-')}</div></div>
      <div class="detail-item"><div class="detail-label">TOPIK 급수</div><div class="detail-value">${r.topik_level || 0}급</div></div>
      <div class="detail-item"><div class="detail-label">희망 학과</div><div class="detail-value">${UI.escape(r.desired_major || '-')}</div></div>
      <div class="detail-item"><div class="detail-label">전형</div><div class="detail-value">${UI.escape(r.admission_type || '-')}</div></div>
      <div class="detail-item"><div class="detail-label">학기</div><div class="detail-value">${UI.escape(r.admission_term || '-')}</div></div>
      <div class="detail-item detail-full"><div class="detail-label">본인 메시지</div><div class="detail-value" style="white-space:pre-wrap;">${UI.escape(r.message || '-')}</div></div>
      <div class="detail-item"><div class="detail-label">언어</div><div class="detail-value">${UI.escape((r.language || 'zh').toUpperCase())}</div></div>
      <div class="detail-item"><div class="detail-label">접수일시</div><div class="detail-value">${UI.formatDate(r.created_at)}</div></div>
    </div>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
      <label class="form-field">
        <span>처리 상태</span>
        <select id="app-status">
          <option value="접수" ${r.status === '접수' ? 'selected' : ''}>접수</option>
          <option value="검토중" ${r.status === '검토중' ? 'selected' : ''}>검토중</option>
          <option value="완료" ${r.status === '완료' ? 'selected' : ''}>완료</option>
          <option value="반려" ${r.status === '반려' ? 'selected' : ''}>반려</option>
        </select>
      </label>
      <label class="form-field">
        <span>처리 담당자</span>
        <input type="text" id="app-handler" value="${UI.escape(r.handled_by || 'admin')}">
      </label>
    </div>
    <label class="form-field" style="margin-top:12px;">
      <span>관리자 메모 (내부용)</span>
      <textarea id="app-note">${UI.escape(r.admin_note || '')}</textarea>
    </label>
  `;
  const actions = `
    <button class="btn-ghost" onclick="UI.closeFormModal()">닫기</button>
    <a class="btn-secondary" href="mailto:${UI.escape(r.email)}?subject=[광주대학교] 입학신청 답신&body=${encodeURIComponent('안녕하세요 ' + r.name + '님,\n\n광주대학교 유학생 모집 담당입니다.\n\n')}"><i class="fas fa-envelope"></i> 이메일 회신</a>
    <button class="btn-primary" onclick="saveAppDetail('${id}')"><i class="fas fa-save"></i> 저장</button>
  `;
  UI.openFormModal(`입학신청 상세 — ${r.name}`, body, actions);
}

async function saveAppDetail(id) {
  const data = {
    status: document.getElementById('app-status').value,
    handled_by: document.getElementById('app-handler').value.trim(),
    handled_at: new Date().toISOString(),
    admin_note: document.getElementById('app-note').value.trim(),
  };
  try {
    await DB.update('applications', id, data);
    UI.closeFormModal();
    UI.toast('저장 완료', 'success');
    drawAppsList();
  } catch (err) { UI.toast('실패: ' + err.message, 'error'); }
}

async function exportAppsCSV() {
  const all = await DB.list('applications', { orderBy: 'created_at:desc' });
  let rows = all;
  if (_appsFilter.status) rows = rows.filter(r => r.status === _appsFilter.status);
  if (_appsFilter.search) {
    const q = _appsFilter.search.toLowerCase();
    rows = rows.filter(r => (r.name || '').toLowerCase().includes(q) || (r.email || '').toLowerCase().includes(q));
  }
  const today = new Date().toISOString().slice(0, 10);
  UI.exportCSV(`입학신청_${today}.csv`, rows, [
    { label: '이름', value: 'name' },
    { label: '국적', value: 'nationality' },
    { label: '이메일', value: 'email' },
    { label: 'WeChat/연락처', value: 'phone_wechat' },
    { label: 'TOPIK', value: 'topik_level' },
    { label: '희망학과', value: 'desired_major' },
    { label: '전형', value: 'admission_type' },
    { label: '학기', value: 'admission_term' },
    { label: '상태', value: 'status' },
    { label: '메시지', value: 'message' },
    { label: '관리자메모', value: 'admin_note' },
    { label: '접수일시', value: r => UI.formatDate(r.created_at) },
  ]);
}

window.openAppDetail = openAppDetail;
window.saveAppDetail = saveAppDetail;
window.exportAppsCSV = exportAppsCSV;

Router && Router.register && Router.register('applications', renderApplications);
