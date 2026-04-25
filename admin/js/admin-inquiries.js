// =====================================================
// GU Admin — Inquiries (상담문의 관리)
// =====================================================

async function renderInquiries() {
  UI.setPageTitle('상담문의 관리', '간단 연락처 기반 문의');
  const rows = await DB.list('inquiries', { orderBy: 'created_at:desc' });

  document.getElementById('content-area').innerHTML = `
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:140px;">이름</th>
            <th style="width:220px;">연락처</th>
            <th>질문</th>
            <th style="width:100px;">상태</th>
            <th style="width:140px;">등록일</th>
            <th style="width:120px;text-align:right;">액션</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0 ? `<tr><td colspan="6" class="empty-row"><i class="fas fa-phone-slash"></i>문의가 없습니다</td></tr>` :
            rows.map(r => `
              <tr>
                <td><strong>${UI.escape(r.name)}</strong></td>
                <td>${isEmail(r.contact) ? `<a href="mailto:${UI.escape(r.contact)}" style="color:#3b82f6;">${UI.escape(r.contact)}</a>` : UI.escape(r.contact)}</td>
                <td style="max-width:400px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${UI.escape(r.question)}</td>
                <td><span class="status ${r.status === '답변완료' ? 'answered' : 'waiting'}">${UI.escape(r.status)}</span></td>
                <td style="font-size:12px;color:#6b7280;">${UI.formatDate(r.created_at)}</td>
                <td style="text-align:right;">
                  <button class="btn-icon" onclick="toggleInquiry('${r.id}', '${r.status}')" title="${r.status === '답변완료' ? '대기로' : '답변완료로'}"><i class="fas fa-check-circle"></i></button>
                  <button class="btn-icon" onclick="deleteInquiry('${r.id}')"><i class="fas fa-trash"></i></button>
                </td>
              </tr>
            `).join('')
          }
        </tbody>
      </table>
    </div>
  `;
}

function isEmail(s) { return /@/.test(s || ''); }

async function toggleInquiry(id, currentStatus) {
  const newStatus = currentStatus === '답변완료' ? '대기' : '답변완료';
  try {
    await DB.update('inquiries', id, { status: newStatus });
    UI.toast(`상태 변경: ${newStatus}`, 'success');
    renderInquiries();
  } catch (err) { UI.toast('실패: ' + err.message, 'error'); }
}

async function deleteInquiry(id) {
  const ok = await UI.confirm('문의 삭제', '정말 삭제하시겠습니까?');
  if (!ok) return;
  try {
    await DB.remove('inquiries', id);
    UI.toast('삭제 완료', 'success');
    renderInquiries();
  } catch (err) { UI.toast('실패: ' + err.message, 'error'); }
}

window.toggleInquiry = toggleInquiry;
window.deleteInquiry = deleteInquiry;

Router && Router.register && Router.register('inquiries', renderInquiries);
