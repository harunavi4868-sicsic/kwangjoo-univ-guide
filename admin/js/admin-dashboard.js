// =====================================================
// GU Admin — Dashboard
// =====================================================

async function renderDashboard() {
  UI.setPageTitle('대시보드', '오늘의 현황을 한눈에');

  const todayStart = new Date(); todayStart.setHours(0,0,0,0);
  const apps = await DB.list('applications', { orderBy: 'created_at:desc' });
  const qnas = await DB.list('student_questions', { orderBy: 'created_at:desc' });
  const inqs = await DB.list('inquiries', { orderBy: 'created_at:desc' });
  const notices = await DB.list('notices', { orderBy: 'created_at:desc' });

  const todayApps = apps.filter(a => new Date(a.created_at) >= todayStart).length;
  const pendingApps = apps.filter(a => a.status === '접수' || a.status === '검토중').length;
  const unansweredQna = qnas.filter(q => !q.is_answered).length;
  const waitingInq = inqs.filter(i => i.status === '대기').length;

  // 사이드바 뱃지 업데이트
  const setBadge = (id, n) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (n > 0) { el.textContent = n; el.classList.add('show'); }
    else { el.classList.remove('show'); }
  };
  setBadge('nav-apps-count', pendingApps);
  setBadge('nav-qna-count', unansweredQna);
  setBadge('nav-inq-count', waitingInq);

  const recent = apps.slice(0, 5);
  const recentQna = qnas.slice(0, 5);

  document.getElementById('content-area').innerHTML = `
    <div class="stats-grid">
      <div class="stat-card info">
        <div class="stat-icon"><i class="fas fa-file-alt"></i></div>
        <div class="stat-label">오늘 신규 입학신청</div>
        <div class="stat-value">${todayApps}</div>
        <div class="stat-meta">총 ${apps.length}건 중</div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon"><i class="fas fa-clock"></i></div>
        <div class="stat-label">미처리 입학신청</div>
        <div class="stat-value">${pendingApps}</div>
        <div class="stat-meta">접수 + 검토중</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-comments"></i></div>
        <div class="stat-label">미답변 QnA</div>
        <div class="stat-value">${unansweredQna}</div>
        <div class="stat-meta">총 ${qnas.length}건 중</div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon"><i class="fas fa-phone"></i></div>
        <div class="stat-label">대기 상담문의</div>
        <div class="stat-value">${waitingInq}</div>
        <div class="stat-meta">총 ${inqs.length}건 중</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
      <div class="card">
        <div class="card-title"><i class="fas fa-file-alt"></i> 최근 입학신청</div>
        ${recent.length === 0 ? '<p style="color:#9ca3af;text-align:center;padding:20px;">신청 내역이 없습니다</p>' :
          recent.map(r => `
            <div style="padding:12px 0;border-bottom:1px solid #f3f4f6;display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div style="flex:1;min-width:0;">
                <div style="font-weight:700;">${UI.escape(r.name)} <span style="color:#9ca3af;font-weight:400;font-size:12px;">· ${UI.escape(r.nationality)}</span></div>
                <div style="font-size:12px;color:#6b7280;margin-top:2px;">${UI.escape(r.desired_major || '-')} · TOPIK ${r.topik_level}</div>
              </div>
              <div style="text-align:right;">
                <span class="status ${statusClass(r.status)}">${UI.escape(r.status)}</span>
                <div style="font-size:11px;color:#9ca3af;margin-top:4px;">${UI.formatRelative(r.created_at)}</div>
              </div>
            </div>
          `).join('')
        }
      </div>

      <div class="card">
        <div class="card-title"><i class="fas fa-comments"></i> 최근 QnA</div>
        ${recentQna.length === 0 ? '<p style="color:#9ca3af;text-align:center;padding:20px;">질문이 없습니다</p>' :
          recentQna.map(q => `
            <div style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:4px;">
                <div style="font-weight:700;">${UI.escape(q.nickname)} <span style="color:#9ca3af;font-weight:400;font-size:11px;">· ${UI.escape(q.language?.toUpperCase() || '')}</span></div>
                <span class="status ${q.is_answered ? 'answered' : 'pending'}">${q.is_answered ? '답변완료' : '미답변'}</span>
              </div>
              <div style="font-size:13px;color:#6b7280;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${UI.escape(q.question)}</div>
            </div>
          `).join('')
        }
      </div>
    </div>
  `;
}

function statusClass(s) {
  if (s === '접수') return 'pending';
  if (s === '검토중') return 'review';
  if (s === '완료') return 'done';
  if (s === '반려') return 'rejected';
  return 'pending';
}
window.statusClass = statusClass;

Router && Router.register && Router.register('dashboard', renderDashboard);
