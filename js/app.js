// ==================== App Core JS ====================

// ---------- State ----------
let screenHistory = [];
let noticeIndex = 0;
let noticeTimer = null;
let calcSelectedTopik = 0;
let calcSelectedAdmType = '신입학';
let calcSelectedDegree = '학사';
let calcSelectedTrack = '한국어';      // 한국어 / 중국어
let calcSelectedGrade = 3;              // 편입학 학년 (3 / 4)
let calcSelectedCollegeIdx = -1;
let calcSelectedDeptIdx = -1;

// ---------- Init ----------
// 터치 디바이스 감지 → 가로 모드에서도 모바일 뷰 유지
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
  document.body.classList.add('force-mobile');
}

// 검수용 강제 모바일 모드: URL에 ?mobile=1 또는 #mobile 붙이면 화면 너비 무관 모바일 뷰 유지
if (new URLSearchParams(location.search).get('mobile') === '1' || location.hash === '#mobile') {
  document.body.classList.add('force-mobile');
}

// ---------- Portrait Lock ----------
// 모바일/태블릿: 세로 방향 강제 고정
(function lockPortrait() {
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!isTouchDevice) return;

  // Screen Orientation API lock (PWA/fullscreen 환경)
  if (screen.orientation && screen.orientation.lock) {
    const doLock = () => {
      screen.orientation.lock('portrait-primary').catch(() => {
        // 브라우저가 lock 거부해도 CSS overlay가 대신 차단
      });
    };
    // DOM 로딩 후 시도
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', doLock);
    } else {
      doLock();
    }
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  // Set default language based on browser (zh-CN default)
  const browserLang = navigator.language || 'zh';
  if (browserLang.startsWith('ko')) currentLang = 'ko';
  else if (browserLang.startsWith('en')) currentLang = 'en';
  else currentLang = 'zh';

  setLanguage(currentLang);

  // Bind lang buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  });

  // Start notice rolling
  startNoticeRolling();

  // Fetch exchange rates
  fetchExchangeRates();

  // PC landing setup
  initPcLanding();

  // Status time
  updateTime();
  setInterval(updateTime, 60000);
});

function updateTime() {
  const now = new Date();
  const h = now.getHours().toString().padStart(2, '0');
  const m = now.getMinutes().toString().padStart(2, '0');
  const el = document.getElementById('status-time');
  if (el) el.textContent = `${h}:${m}`;
}

// ---------- Notice Rolling ----------
function startNoticeRolling() {
  const slides = document.querySelectorAll('.notice-slide');
  if (!slides.length) return;

  document.getElementById('notice-next').addEventListener('click', nextNotice);

  noticeTimer = setInterval(nextNotice, 4000);
}

function nextNotice() {
  const slides = document.querySelectorAll('.notice-slide');
  if (!slides.length) return;

  slides[noticeIndex].classList.remove('active');
  slides[noticeIndex].classList.add('exit');

  setTimeout(() => {
    slides[noticeIndex].classList.remove('exit');
    noticeIndex = (noticeIndex + 1) % slides.length;
    slides[noticeIndex].classList.add('active');
  }, 400);
}

// ---------- Screen Navigation ----------
function openScreen(screenId) {
  const current = document.querySelector('.screen.active');
  const next = document.getElementById(screenId);
  if (!next || !current) return;

  screenHistory.push(current.id);

  // Hide current
  current.classList.remove('active');
  current.style.display = 'none';

  // Render content
  renderScreen(screenId);

  // Show next with animation
  next.style.display = 'flex';
  next.style.transform = 'translateX(100%)';
  next.classList.add('slide-in');

  // Force reflow
  next.offsetHeight;

  next.style.transition = 'transform 0.32s cubic-bezier(0.4,0,0.2,1)';
  next.style.transform = 'translateX(0)';

  setTimeout(() => {
    next.classList.remove('slide-in');
    next.classList.add('active');
    next.style.transform = '';
    next.style.transition = '';
  }, 320);

  // Scroll top
  const body = next.querySelector('.screen-body');
  if (body) body.scrollTop = 0;
}

function goBack() {
  if (!screenHistory.length) return;
  const prevId = screenHistory.pop();

  const current = document.querySelector('.screen.active');
  const prev = document.getElementById(prevId);
  if (!current || !prev) return;

  // Animate current out
  current.style.transition = 'transform 0.28s cubic-bezier(0.4,0,0.2,1)';
  current.style.transform = 'translateX(100%)';

  // Show prev
  prev.style.display = 'flex';
  prev.classList.add('active');
  prev.classList.remove('slide-in', 'slide-out');
  prev.style.zIndex = '1';

  setTimeout(() => {
    current.classList.remove('active');
    current.style.display = 'none';
    current.style.transform = '';
    current.style.transition = '';
    current.style.zIndex = '';
    prev.style.zIndex = '';
  }, 280);
}

// ---------- Render Dispatcher ----------
function renderScreen(screenId) {
  switch (screenId) {
    case 'screen-school': renderSchool(); break;
    case 'screen-cost': renderCost(); break;
    case 'screen-dept': renderDept(); break;
    case 'screen-campus': renderCampus(); break;
    case 'screen-career': renderCareer(); break;
    case 'screen-qna': renderQnA(); break;
    case 'screen-apply': renderConsult(); break;
  }
  // Update screen header i18n
  const screen = document.getElementById(screenId);
  if (screen) {
    screen.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
  }
}

// ==================== 01 학교소개 ====================
function renderSchool() {
  const body = document.getElementById('body-school');
  if (!body) return;

  const stats = [
    { val: '600+', label: currentLang === 'zh' ? '在校留学生' : (currentLang === 'en' ? "Int'l Students" : '재학 유학생') },
    { val: currentLang === 'zh' ? '最高\n100%' : (currentLang === 'en' ? 'Up to\n100%' : '최대\n100%'), label: currentLang === 'zh' ? '学费减免' : (currentLang === 'en' ? 'Scholarship' : '장학감면') },
    { val: '45', label: currentLang === 'zh' ? '年历史' : (currentLang === 'en' ? 'Years History' : '년 역사') },
    /* 연4회 모집 삭제됨 */
  ];

  const advantages = [
    { icon: '💰', titleKey: 'adv1Title', subKey: 'adv1Sub' },
    { icon: '🎓', titleKey: 'adv2Title', subKey: 'adv2Sub' },
    { icon: '📅', titleKey: 'adv3Title', subKey: 'adv3Sub' },
    { icon: '🈶', titleKey: 'adv4Title', subKey: 'adv4Sub' },
    { icon: '🏠', titleKey: 'adv5Title', subKey: 'adv5Sub' },
    { icon: '✈️', titleKey: 'adv6Title', subKey: 'adv6Sub' },
    { icon: '🚀', titleKey: 'adv7Title', subKey: 'adv7Sub' },
    { icon: '🏅', titleKey: 'adv8Title', subKey: 'adv8Sub' },
  ];

  body.innerHTML = `
    <!-- 학교 소개 동영상 (최상단) -->
    <div class="school-video-top">
      <div class="school-video-container">
        <video controls preload="metadata" playsinline
          style="width:100%;aspect-ratio:16/9;border-radius:12px;background:#000;">
          <source src="assets/videos/gju-promo-2025.mp4" type="video/mp4">
        </video>
      </div>
    </div>

    <!-- Hero -->
    <div class="screen-hero">
      <div class="screen-hero-with-mascot">
        <div>
          <div class="screen-hero-title">${t('schoolHeroTitle')}</div>
          <div class="screen-hero-sub">${t('schoolHeroSub').replace(/\\n/g, '<br>')}</div>
          <div class="screen-hero-badge"><i class="fas fa-medal"></i> ${t('schoolBadge')}</div>
        </div>
        <img src="assets/characters/안내.png" alt="" class="screen-hero-mascot">
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-row">
      ${stats.map(s => `
        <div class="stat-item">
          <div class="stat-value">${s.val.replace(/\n/g, '<br>')}</div>
          <div class="stat-label">${s.label}</div>
        </div>
      `).join('')}
    </div>

    <!-- Advantages — 개별 블록 카드 -->
    <div class="adv-card-grid">
      ${advantages.map(a => `
        <div class="adv-card">
          <div class="adv-card-icon">${a.icon}</div>
          <div class="adv-card-title">${t(a.titleKey)}</div>
          <div class="adv-card-desc">${t(a.subKey).replace(/\\n/g, '<br>')}</div>
        </div>
      `).join('')}
    </div>

    <!-- Apply CTA -->
    <div style="padding: 0 16px 24px;">
      <div class="bottom-cta" onclick="openScreen('screen-apply')">
        <i class="fas fa-paper-plane"></i>
        <span>${t('applyBtn')}</span>
        <i class="fas fa-chevron-right"></i>
      </div>
    </div>
  `;
}

// ==================== 02 비용·장학금 ====================
function renderCost() {
  const body = document.getElementById('body-cost');
  if (!body) return;

  const topikLabels = [t('topikNone'), t('topik12'), t('topik3'), t('topik4'), t('topik5'), t('topik6')];
  const topikValues = [0, 0, 40, 100, 100, 100];

  // 중국어트랙이면 TOPIK 할인 0% 강제
  const topikActive = calcSelectedTrack === '한국어';
  const discountPct = topikActive ? topikValues[calcSelectedTopik] : 0;

  // 필터링된 대학·학과 데이터 (admType+degree+track 기준)
  const colleges = getTuitionColleges(calcSelectedAdmType, calcSelectedDegree, calcSelectedTrack);
  const selCollege = (calcSelectedCollegeIdx >= 0 && colleges[calcSelectedCollegeIdx]) ? colleges[calcSelectedCollegeIdx] : null;
  const selDept = (selCollege && calcSelectedDeptIdx >= 0 && selCollege.departments[calcSelectedDeptIdx]) ? selCollege.departments[calcSelectedDeptIdx] : null;
  const tuitionBase = (selDept && selDept.tuition != null) ? selDept.tuition : TUITION_BASE;

  // 편입학이면 선택 학과의 grades 확인 (3·4 또는 3만)
  const availableGrades = (calcSelectedAdmType === '편입학' && selDept && selDept.grades) ? selDept.grades : null;
  // 선택한 학년이 가능 목록에 없으면 첫 번째로 보정
  if (availableGrades && !availableGrades.includes(calcSelectedGrade)) {
    calcSelectedGrade = availableGrades[0];
  }

  const tuition = Math.round(tuitionBase * (1 - discountPct / 100) * 10) / 10;
  const discountAmt = Math.round(tuitionBase * discountPct / 100 * 10) / 10;
  const dormCost = Math.round(DORM_COST);
  const total = Math.round((tuition + dormCost) * 10) / 10;

  // 외화 계산
  const foreignTotal = convertFromManwon(total);
  const foreignTuition = convertFromManwon(tuition);
  const foreignDorm = convertFromManwon(dormCost);
  const foreignBase = convertFromManwon(TUITION_BASE);
  const foreignDiscount = convertFromManwon(discountAmt);
  const isForeign = currentLang !== 'ko';
  const en = currentLang === 'en';

  // 환율 정보 텍스트
  const rateInfo = isForeign && foreignTotal ? (() => {
    const code = foreignTotal.code;
    const sym = foreignTotal.symbol;
    const rate = code === 'RMB' ? exchangeRates.CNY : exchangeRates.USD;
    const rateStr = rate ? (1 / rate).toFixed(0) : '?';
    if (currentLang === 'zh') {
      return `1 ${code} ≈ ₩${rateStr} KRW`;
    } else {
      return `1 ${code} ≈ ₩${rateStr} KRW`;
    }
  })() : '';

  // 외화 표시 헬퍼
  function fv(manwon) {
    const f = convertFromManwon(manwon);
    return f && isForeign ? `<span class="foreign-val">${f.symbol}${f.amount.toLocaleString()} ${f.code}</span>` : '';
  }

  // 비교 테이블 데이터
  const seoulTuition = 700;
  const seoulDorm = 125; // 평균
  const seoul4yr = 8100;
  const gu4yr = 4000; // 광주대 4년 총비용 (고정값)

  const compareRows = [
    {
      label: currentLang === 'zh' ? '入学注册费' : (currentLang === 'en' ? 'Entry tuition' : '입학 등록금'),
      seoul: `약 ${seoulTuition}만원 KRW${isForeign ? '<br>' + fv(seoulTuition) : ''}`,
      gu: `약 ${tuition}만원 KRW${isForeign ? '<br>' + fv(tuition) : ''}`
    },
    {
      label: currentLang === 'zh' ? '奖学金方式' : (currentLang === 'en' ? 'Scholarship' : '장학금 방식'),
      seoul: currentLang === 'zh' ? '竞争审核' : (currentLang === 'en' ? 'Competitive' : '경쟁 심사'),
      gu: currentLang === 'zh' ? '自动(TOPIK)' : (currentLang === 'en' ? 'Auto (TOPIK)' : '자동(TOPIK)')
    },
    {
      label: currentLang === 'zh' ? '宿舍费' : (currentLang === 'en' ? 'Dorm fee' : '기숙사비'),
      seoul: `약 100~150만원 KRW${isForeign ? '<br>' + fv(seoulDorm) : ''}`,
      gu: `약 ${dormCost}만원 KRW${isForeign ? '<br>' + fv(dormCost) : ''}`
    },
    {
      label: currentLang === 'zh' ? '4年总费用' : (currentLang === 'en' ? '4-year total' : '4년 총비용'),
      seoul: `<span class="tag-highlight">~${seoul4yr.toLocaleString()}만원</span>${isForeign ? '<br>' + fv(seoul4yr) : ''}`,
      gu: `<span class="tag-highlight" style="background:var(--success);color:white">~${gu4yr.toLocaleString()}만원</span>${isForeign ? '<br>' + fv(gu4yr) : ''}`
    },
  ];

  // 환율 면책 조항
  const disclaimerText = currentLang === 'zh'
    ? '※ 以上金额以韩元(KRW)为基准。外币金额根据汇率可能有所变动。'
    : (currentLang === 'en'
      ? '※ All amounts are based on Korean Won (KRW). Foreign currency amounts may vary depending on exchange rates.'
      : '※ 위 금액은 원화(KRW) 기준입니다. 환율에 따라 외화 금액은 변동될 수 있습니다.');

  const rateSourceText = isForeign && rateInfo
    ? `<div class="rate-info"><i class="fas fa-sync-alt"></i> ${currentLang === 'zh' ? '当前汇率' : 'Current rate'}: ${rateInfo}</div>`
    : '';

  body.innerHTML = `
    <div class="screen-hero">
      <div class="screen-hero-with-mascot">
        <div>
          <div class="screen-hero-title">${t('costHeroTitle')}</div>
          <div class="screen-hero-sub">${t('costHeroSub').replace(/\\n/g, '<br>')}</div>
        </div>
        <img src="assets/characters/기쁨.png" alt="" class="screen-hero-mascot">
      </div>
    </div>

    <!-- Calculator -->
    <div class="calc-card">
      <div class="calc-title"><i class="fas fa-calculator"></i> ${t('calcTitle')}</div>

      <!-- TOPIK -->
      <div class="calc-sub-label">${t('calcSelectLabel')}</div>
      <div class="topik-selector ${!topikActive ? 'topik-disabled' : ''}">
        ${topikLabels.map((label, i) => `
          <button class="topik-btn ${i === calcSelectedTopik && topikActive ? 'active' : ''}" ${!topikActive ? 'disabled' : ''}
            onclick="selectTopik(${i})">${label}</button>
        `).join('')}
      </div>
      ${!topikActive ? `<div class="topik-disabled-hint">${currentLang === 'zh' ? '中文课程不适用TOPIK奖学金。' : (en ? 'Chinese track is not eligible for TOPIK scholarship.' : '중국어트랙은 TOPIK 장학금이 적용되지 않습니다.')}</div>` : ''}

      <!-- 입학구분 -->
      <div class="calc-sub-label">${currentLang === 'zh' ? '入学类型' : (en ? 'Admission Type' : '입학구분')}</div>
      <div class="topik-selector">
        <button class="topik-btn ${calcSelectedAdmType === '신입학' ? 'active' : ''}" onclick="selectAdmType('신입학')">${currentLang === 'zh' ? '新入学' : (en ? 'Freshman' : '신입학')}</button>
        <button class="topik-btn ${calcSelectedAdmType === '편입학' ? 'active' : ''}" onclick="selectAdmType('편입학')">${currentLang === 'zh' ? '转学' : (en ? 'Transfer' : '편입학')}</button>
      </div>

      <!-- 학위과정 -->
      <div class="calc-sub-label">${currentLang === 'zh' ? '学位课程' : (en ? 'Degree' : '학위과정')}</div>
      <div class="topik-selector">
        <button class="topik-btn ${calcSelectedDegree === '학사' ? 'active' : ''}" onclick="selectDegree('학사')">${currentLang === 'zh' ? '学士' : (en ? 'Bachelor' : '학사')}</button>
        <button class="topik-btn ${calcSelectedDegree === '석사' ? 'active' : ''}" onclick="selectDegree('석사')">${currentLang === 'zh' ? '硕士' : (en ? 'Master' : '석사')}</button>
      </div>

      <!-- 트랙 -->
      <div class="calc-sub-label">${currentLang === 'zh' ? '语言课程' : (en ? 'Track' : '트랙')}</div>
      <div class="topik-selector">
        <button class="topik-btn ${calcSelectedTrack === '한국어' ? 'active' : ''}" onclick="selectTrack('한국어')">${currentLang === 'zh' ? '韩语课程' : (en ? 'Korean Track' : '한국어트랙')}</button>
        <button class="topik-btn ${calcSelectedTrack === '중국어' ? 'active' : ''}" onclick="selectTrack('중국어')">${currentLang === 'zh' ? '中文课程' : (en ? 'Chinese Track' : '중국어트랙')}</button>
      </div>

      ${availableGrades ? `
        <!-- 학년 (편입학 + 학과 선택 후) -->
        <div class="calc-sub-label">${currentLang === 'zh' ? '入学年级' : (en ? 'Entry Grade' : '편입 학년')}</div>
        <div class="topik-selector">
          ${availableGrades.map(g => `
            <button class="topik-btn ${g === calcSelectedGrade ? 'active' : ''}" onclick="selectGrade(${g})">${g}${currentLang === 'zh' ? '年级' : (en ? 'Y' : '학년')}</button>
          `).join('')}
        </div>
      ` : ''}

      <!-- 지원대학 -->
      <div class="calc-sub-label">${currentLang === 'zh' ? '申请大学' : (en ? 'College' : '지원대학')}</div>
      <select class="calc-select" id="calc-college" onchange="selectCalcCollege(this.value)">
        <option value="-1">${currentLang === 'zh' ? '请先选择大学' : (en ? 'Select college first' : '먼저 대학을 선택하세요')}</option>
        ${colleges.map((c, i) => `<option value="${i}" ${i === calcSelectedCollegeIdx ? 'selected' : ''}>${c.name}</option>`).join('')}
      </select>

      <!-- 지원학과 -->
      <div class="calc-sub-label">${currentLang === 'zh' ? '申请学科' : (en ? 'Department' : '지원학과')}</div>
      <select class="calc-select" id="calc-dept" onchange="selectCalcDept(this.value)" ${!selCollege ? 'disabled' : ''}>
        <option value="-1">${currentLang === 'zh' ? '请选择学科' : (en ? 'Select department' : '학과를 선택하세요')}</option>
        ${selCollege ? selCollege.departments.map((d, i) => `<option value="${i}" ${i === calcSelectedDeptIdx ? 'selected' : ''}>${d.name}${d.tuition == null ? ' (추후 확인)' : ''}</option>`).join('') : ''}
      </select>

      <div class="calc-result">
        <div class="calc-result-row">
          <span class="label">${t('tuitionLabel')}</span>
          <span class="value">${selDept && selDept.tuition == null ? (currentLang === 'zh' ? '待确认' : (en ? 'TBD' : '추후 확인')) : tuitionBase.toLocaleString() + '만원 KRW'}${isForeign && (!selDept || selDept.tuition != null) ? '<br>' + fv(tuitionBase) : ''}</span>
        </div>
        <div class="calc-result-row">
          <span class="label">${t('discountLabel')}</span>
          <span class="value" style="color:var(--danger)">-${discountPct}% (${discountAmt}만원 ${currentLang === 'zh' ? '减免' : (en ? 'off' : '감면')})${isForeign && discountAmt > 0 ? '<br>' + fv(discountAmt) : ''}</span>
        </div>
        <hr class="calc-result-divider">
        <div class="calc-result-row">
          <span class="label">${currentLang === 'zh' ? '实缴学费' : (en ? 'Net tuition' : '실납 등록금')}</span>
          <span class="value">${tuition.toLocaleString()}만원 KRW${isForeign ? '<br>' + fv(tuition) : ''}</span>
        </div>
        <div class="calc-result-row">
          <span class="label">${t('dormLabel')}</span>
          <span class="value">${dormCost}만원 KRW${isForeign ? '<br>' + fv(dormCost) : ''}</span>
        </div>
        <hr class="calc-result-divider">
        <div class="calc-result-row highlight">
          <span class="label" style="font-weight:700;">${t('totalLabel')}</span>
          <span class="value">약 ${total.toLocaleString()}만원 KRW${isForeign && foreignTotal ? '<br><span class="foreign-total">' + foreignTotal.symbol + foreignTotal.amount.toLocaleString() + ' ' + foreignTotal.code + '</span>' : ''}</span>
        </div>
      </div>
      ${rateSourceText}
      <div class="rmb-note">${disclaimerText}</div>
    </div>

    <!-- Compare Table -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">🆚</span>
        <div class="title">${t('compareTitle')}</div>
      </div>
      <div class="section-block-body" style="padding:0">
        <table class="compare-table">
          <thead>
            <tr>
              <th>${currentLang === 'zh' ? '比较项目' : (currentLang === 'en' ? 'Item' : '항목')}</th>
              <th>${currentLang === 'zh' ? '首尔私立' : (currentLang === 'en' ? 'Seoul Univ.' : '서울 사립')}</th>
              <th>${currentLang === 'zh' ? '光州大学' : (currentLang === 'en' ? 'Gwangju Univ.' : '광주대')}</th>
            </tr>
          </thead>
          <tbody>
            ${compareRows.map(r => `
              <tr>
                <td>${r.label}</td>
                <td>${r.seoul}</td>
                <td>${r.gu}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="cost-disclaimer">
      <p>${disclaimerText}</p>
    </div>

    <div style="padding: 0 16px 24px;">
      <div class="bottom-cta" onclick="openScreen('screen-apply')">
        <img src="assets/characters/파이팅.png" alt="" class="bottom-cta-mascot">
        <span>${t('applyBtn')}</span>
        <i class="fas fa-chevron-right"></i>
      </div>
    </div>
  `;
}

function selectTopik(idx) {
  calcSelectedTopik = idx;
  renderCost();
}
function selectAdmType(v) {
  calcSelectedAdmType = v;
  renderCost();
}
function selectDegree(v) {
  calcSelectedDegree = v;
  calcSelectedCollegeIdx = -1;
  calcSelectedDeptIdx = -1;
  renderCost();
}
function selectTrack(v) {
  calcSelectedTrack = v;
  // 트랙 바뀌면 대학/학과 초기화 (필터링 결과가 달라지므로)
  calcSelectedCollegeIdx = -1;
  calcSelectedDeptIdx = -1;
  renderCost();
}
function selectGrade(g) {
  calcSelectedGrade = g;
  renderCost();
}
function selectCalcCollege(v) {
  calcSelectedCollegeIdx = parseInt(v);
  calcSelectedDeptIdx = -1;
  renderCost();
}
function selectCalcDept(v) {
  calcSelectedDeptIdx = parseInt(v);
  renderCost();
}

// ==================== 03 학과안내 ====================
let deptActiveTab = 'bilingual';

// 대학별 카테고리 구조 (대표님 새 구조)
const COLLEGE_DIRECTORY = [
  {
    name: '보건복지대학',
    icon: 'assets/colleges/health-welfare.png',
    emoji: '🏥',
    freshman: ['보건행정학과', '사회복지학부', '식품영양학과', '반려동물보건산업학과'],
    transferOnly: ['언어치료학과', '응급구조학과'],
  },
  {
    name: '문화산업대학',
    icon: 'assets/colleges/culture-industry.png',
    emoji: '🎨',
    freshman: ['스포츠과학부', '태권도학과', '시각영상디자인학과', '산업디자인학과', '인테리어디자인학과', '패션주얼리디자인학과', '뷰티미용학과', '사진영상미디어학과', '문예창작과', '항공서비스학과', '호텔조리제과제빵학과'],
    transferOnly: ['호텔관광경영학부', '사진영상학과'],
  },
  {
    name: '인문사회과학대학',
    icon: 'assets/colleges/humanities-social.png',
    emoji: '📚',
    freshman: ['청소년상담·평생교육학과', '심리학과', '경찰행정학과', '소방행정학과', '문헌정보학과', '경영학과', '회계세무학과', '무역유통학과', '도시·부동산학과'],
    transferOnly: ['사이버보안경찰학과'],
  },
  {
    name: '공과대학',
    icon: 'assets/colleges/engineering.png',
    emoji: '⚙️',
    freshman: ['건축학과 (5년제)', '건축공학과', '컴퓨터공학과', 'AI소프트웨어학과', '전기공학과', '토목공학과', '기계자동차공학과'],
    transferOnly: [],
  },
  {
    name: 'AI앙트십대학',
    icon: null, // .ai 파일 변환 실패 → 이모지만
    emoji: '🚀',
    freshman: ['글로벌콘텐츠학부', '창의융합학부', '글로컬미래설계학부', '기초교양학부'],
    transferOnly: [],
  },
];

function renderDept() {
  const body = document.getElementById('body-dept');
  if (!body) return;
  const zh = currentLang === 'zh', en = currentLang === 'en';

  const transferLabel = zh ? '转学' : (en ? 'Transfer' : '편입');

  body.innerHTML = `
    <div class="screen-hero">
      <div class="screen-hero-title">${t('deptHeroTitle')}</div>
      <div class="screen-hero-sub">${t('deptHeroSub')}</div>
    </div>
    <div class="college-directory">
      ${COLLEGE_DIRECTORY.map(c => `
        <div class="college-section">
          <div class="college-header">
            ${c.icon ? `<img class="college-char" src="${c.icon}" alt="" onerror="this.style.display='none'">` : `<div class="college-emoji">${c.emoji}</div>`}
            <div class="college-name"><span class="college-name-emoji">${c.emoji}</span> ${c.name}</div>
          </div>
          <div class="college-depts">
            ${c.freshman.map(d => `<div class="college-dept-item" onclick="openDeptByName('${d.replace(/'/g, "\\'")}')">${d}<i class="fas fa-chevron-right college-dept-chev"></i></div>`).join('')}
            ${c.transferOnly.map(d => `<div class="college-dept-item college-dept-transfer" onclick="openDeptByName('${d.replace(/'/g, "\\'")}')">${d} <span class="college-transfer-badge">${transferLabel}</span><i class="fas fa-chevron-right college-dept-chev"></i></div>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function switchDeptTab(tab) {
  deptActiveTab = tab;
  document.querySelectorAll('.dept-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === t(tab === 'bilingual' ? 'tabBilingual' : 'tabKorean') || btn.onclick.toString().includes(tab));
  });
  // Re-render tabs
  renderDept();
}

// 학과명으로 상세 페이지 열기 (DEPT_INFO 우선, DEPARTMENTS 보강)
function openDeptByName(name) {
  // 1) DEPT_INFO 매칭 (광주대 입학처 크롤링 데이터 — 39개 학과 전부)
  const info = (typeof DEPT_INFO !== 'undefined') ? DEPT_INFO.find(d => d.name === name) : null;
  // 2) DEPARTMENTS에서 더 상세한 정보(desc/badges/features) 보강
  const all = [...(DEPARTMENTS.bilingual || []), ...(DEPARTMENTS.korean || [])];
  let dpt = all.find(d => d.name === name);
  if (!dpt) {
    const key = name.replace(/\s+/g, '').replace(/학과$|학부$|과$/, '');
    dpt = all.find(d => d.name.replace(/\s+/g, '').includes(key));
  }

  // 합성 dept 객체
  let dept;
  if (info) {
    // DEPT_INFO 베이스 → DEPARTMENTS 매칭 있으면 desc/icon/badges/features 보강
    const videos = info.videos.map((url, i) => ({ url, title: `${name} ${i + 1}` }));
    // 영상 없으면 단과대 통합 영상 fallback
    if (videos.length === 0 && COLLEGE_VIDEOS[info.college]) {
      videos.push({ url: COLLEGE_VIDEOS[info.college], title: `${info.college} 홍보영상` });
    }
    dept = {
      id: 'info-' + name,
      icon: (dpt && dpt.icon) || COLLEGE_EMOJI[info.college] || '🎓',
      name,
      nameZh: (dpt && dpt.nameZh) || name,
      desc: (dpt && dpt.desc) || `${info.college} · 광주대학교`,
      descZh: (dpt && dpt.descZh) || `${info.college} · 光州大学`,
      badges: (dpt && dpt.badges) || [info.college],
      videos,
      features: (dpt && dpt.features) || [],
      homepageUrl: info.homepageUrl,
    };
  } else if (dpt) {
    dept = dpt;
  } else {
    const zh = currentLang === 'zh', en = currentLang === 'en';
    showToast(zh ? '该学科详情正在准备中' : (en ? 'Department details coming soon' : '학과 상세 정보 준비 중입니다'), 2500);
    return;
  }
  openDeptDetail(dept);
}

function renderDeptCards(depts) {
  return depts.map(dept => `
    <div class="dept-card" onclick="openDeptDetail('${dept.id}')">
      <div class="dept-card-icon">${dept.icon}</div>
      <div class="dept-card-info">
        <div class="dept-card-name">${currentLang === 'zh' ? dept.nameZh : dept.name}</div>
        <div class="dept-card-sub">${currentLang === 'zh' ? dept.descZh : dept.desc}</div>
        <div class="dept-card-badges">
          ${dept.badges.map(b => `<span class="badge badge-blue">${b}</span>`).join('')}
        </div>
      </div>
      <div class="dept-card-arrow"><i class="fas fa-chevron-right"></i></div>
    </div>
  `).join('');
}

// YouTube URL → embed ID 추출
function getYouTubeId(url) {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  return m ? m[1] : null;
}

function openDeptDetail(deptOrId) {
  // 문자열(id) → 기존 DEPARTMENTS 검색 / 객체 → 그대로 사용
  let dept;
  if (typeof deptOrId === 'string') {
    dept = DEPARTMENTS.bilingual.find(d => d.id === deptOrId) ||
           DEPARTMENTS.korean.find(d => d.id === deptOrId);
  } else {
    dept = deptOrId;
  }
  if (!dept) return;
  // 누락 필드 fallback
  dept.badges = dept.badges || [];
  dept.features = dept.features || [];
  dept.videos = dept.videos || [];

  document.getElementById('dept-detail-title').textContent = currentLang === 'zh' ? dept.nameZh : dept.name;

  const videos = dept.videos || [];
  const hasVideos = videos.length > 0;

  // 첫 번째 영상 임베드 + 나머지 목록
  const firstVideo = hasVideos ? videos[0] : null;
  const firstVideoId = firstVideo ? getYouTubeId(firstVideo.url) : null;

  const videoListLabel = currentLang === 'zh' ? '更多视频' : (currentLang === 'en' ? 'More Videos' : '더보기 영상');
  const videoSectionLabel = currentLang === 'zh' ? '学科介绍视频' : (currentLang === 'en' ? 'Department Videos' : '학과 소개 영상');

  const body = document.getElementById('body-dept-detail');
  body.innerHTML = `
    <div class="dept-detail-hero">
      <h3>${dept.icon} ${currentLang === 'zh' ? dept.nameZh : dept.name}</h3>
      <p>${currentLang === 'zh' ? dept.descZh : dept.desc}</p>
      <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;">
        ${dept.badges.map(b => `<span class="badge badge-blue">${b}</span>`).join('')}
      </div>
    </div>

    <!-- Video Section -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">🎬</span>
        <div class="title">${videoSectionLabel}</div>
      </div>
      <div class="section-block-body" style="padding:12px;">
        ${firstVideoId ? `
          <div class="video-container">
            <iframe src="https://www.youtube.com/embed/${firstVideoId}?rel=0"
              frameborder="0" allowfullscreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              title="${firstVideo.title}"></iframe>
          </div>
          <div class="video-current-title">
            <i class="fas fa-play-circle"></i> ${firstVideo.title}
          </div>
        ` : `
          <div class="video-placeholder" onclick="openVideoLink('${dept.homepageUrl || DEPT_OVERVIEW_VIDEO}')">
            <i class="fas fa-play-circle"></i>
            <span>${t('deptVideoLabel')}</span>
          </div>
        `}

        ${videos.length > 1 ? `
          <div class="video-list-header">${videoListLabel} (${videos.length})</div>
          <div class="video-list">
            ${videos.map((v, i) => {
              const vid = getYouTubeId(v.url);
              return `
              <div class="video-list-item ${i === 0 ? 'active' : ''}" onclick="switchVideo(this, '${vid}', '${v.title.replace(/'/g, "\\'")}')">
                <div class="video-list-thumb">
                  <img src="https://img.youtube.com/vi/${vid}/mqdefault.jpg" alt="" loading="lazy">
                  <div class="video-list-play"><i class="fas fa-play"></i></div>
                </div>
                <div class="video-list-info">
                  <div class="video-list-title">${v.title}</div>
                </div>
              </div>`;
            }).join('')}
          </div>
        ` : ''}
      </div>
    </div>

    <!-- Features (배열 있을 때만) -->
    ${dept.features.length > 0 ? `
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">📋</span>
        <div class="title">${currentLang === 'zh' ? '主要学习内容' : (currentLang === 'en' ? 'Key Curriculum' : '주요 학습 내용')}</div>
      </div>
      <div class="section-block-body">
        ${dept.features.map(f => `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);">
            <i class="fas fa-check-circle" style="color:var(--success);font-size:16px;flex-shrink:0;"></i>
            <span style="font-size:14px;color:var(--text-primary);">${f}</span>
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Homepage Link -->
    ${dept.homepageUrl ? `
    <a href="${dept.homepageUrl}" target="_blank" class="dept-link-btn">
      <i class="fas fa-external-link-alt"></i>
      ${t('deptHomepageLabel')}
    </a>
    ` : ''}

    <!-- Apply CTA -->
    <div style="padding: 0 16px 24px;">
      <div class="bottom-cta" onclick="openScreen('screen-apply')">
        <img src="assets/characters/파이팅.png" alt="" class="bottom-cta-mascot">
        <span>${t('applyBtn')}</span>
        <i class="fas fa-chevron-right"></i>
      </div>
    </div>
  `;

  openScreen('screen-dept-detail');
}

// ==================== 04 캠퍼스·기숙사 ====================
function renderCampus() {
  const body = document.getElementById('body-campus');
  if (!body) return;

  body.innerHTML = `
    <div class="screen-hero">
      <div class="screen-hero-title">${t('campusHeroTitle')}</div>
      <div class="screen-hero-sub">${t('campusHeroSub').replace(/\\n/g, '<br>')}</div>
      <div class="screen-hero-badge">
        <i class="fas fa-home"></i>
        ${currentLang === 'zh' ? '外国留学生宿舍优先' : (currentLang === 'en' ? 'Dorm priority for int\'l students' : '외국인 유학생 기숙사 우선 배정')}
      </div>
    </div>

    <!-- Campus Video -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">🎬</span>
        <div class="title">${t('campusVideoLabel')}</div>
      </div>
      <div class="section-block-body" style="padding:12px;">
        <div class="video-container">
          <iframe src="https://www.youtube.com/embed/W5Bvc7ggFM4?rel=0"
            frameborder="0" allowfullscreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            title="Campus Tour"></iframe>
        </div>
      </div>
    </div>

    <!-- Dorm 1: 매원관 -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">🏢</span>
        <div>
          <div class="title">${currentLang === 'zh' ? '梅园馆 (第1生活馆)' : (currentLang === 'en' ? 'Maewon Hall (Dorm 1)' : '매원관 (제1생활관)')}</div>
          <div class="subtitle">${currentLang === 'zh' ? '男生宿舍 · 2001年建成' : (currentLang === 'en' ? 'Male Dormitory · Built 2001' : '남학생 기숙사 · 2001년 개관')}</div>
        </div>
      </div>
      <div class="section-block-body">
        <!-- 매원관 이미지 갤러리 -->
        <div class="dorm-gallery" id="gallery-maewon">
          <div class="dorm-gallery-track">
            ${[
              {src:'assets/dorm/maewon-exterior.jpg', zh:'梅园馆全景', en:'Maewon Hall Exterior', ko:'매원관 전경'},
              {src:'assets/dorm/maewon-sign.jpg', zh:'梅园馆入口', en:'Maewon Hall Entrance', ko:'매원관 입구'},
              {src:'assets/dorm/maewon-single.jpg', zh:'1人间', en:'Single Room', ko:'1인실'},
              {src:'assets/dorm/maewon-double.jpg', zh:'2人间', en:'Double Room', ko:'2인실'},
              {src:'assets/dorm/maewon-quad.jpg', zh:'4人间', en:'Quad Room', ko:'4인실'},
              {src:'assets/dorm/maewon-cafeteria.jpg', zh:'食堂', en:'Cafeteria', ko:'식당'},
              {src:'assets/dorm/maewon-shower.jpg', zh:'洗浴室', en:'Shower Room', ko:'샤워실'},
              {src:'assets/dorm/maewon-study.jpg', zh:'自习室', en:'Study Room', ko:'독서실'},
              {src:'assets/dorm/maewon-lounge.jpg', zh:'社区休息室', en:'Community Lounge', ko:'커뮤니티라운지'},
              {src:'assets/dorm/maewon-counseling.jpg', zh:'咨询室', en:'Counseling Room', ko:'상담실'},
              {src:'assets/dorm/maewon-laundry.jpg', zh:'洗衣房', en:'Laundry', ko:'세탁실'},
            ].map((img, i) => `
              <div class="dorm-gallery-slide${i === 0 ? ' active' : ''}">
                <img src="${img.src}" alt="${currentLang === 'zh' ? img.zh : (currentLang === 'en' ? img.en : img.ko)}" loading="lazy">
                <div class="dorm-gallery-caption">${currentLang === 'zh' ? img.zh : (currentLang === 'en' ? img.en : img.ko)}</div>
              </div>
            `).join('')}
          </div>
          <button class="dorm-gallery-prev" onclick="slideDormGallery('maewon',-1)"><i class="fas fa-chevron-left"></i></button>
          <button class="dorm-gallery-next" onclick="slideDormGallery('maewon',1)"><i class="fas fa-chevron-right"></i></button>
          <div class="dorm-gallery-dots">
            ${Array.from({length:11}, (_,i) => `<span class="dorm-dot${i === 0 ? ' active' : ''}" onclick="goToDormSlide('maewon',${i})"></span>`).join('')}
          </div>
        </div>
        <p style="font-size:13px;color:var(--text-secondary);line-height:1.8;margin-top:14px;">
          ${currentLang === 'zh'
            ? '地下1层 + 地上10层 · 约5,351坪<br>学生宿舍261室 · 外国人教授宿舍26室<br>1~4人间可选 · 豪华别墅式外观<br>全室冷暖空调 · 有线/无线网络<br>个人家具配套'
            : (currentLang === 'en'
              ? 'B1+10F · ~5,351 pyeong<br>261 student rooms · 26 faculty suites<br>1-4 person rooms · Luxury villa exterior<br>Full A/C · Wired & wireless internet<br>Individual furniture in every room'
              : '지하1층 + 지상10층 · 약 5,351평<br>학생실 261실 · 외국인 교수 숙소 26실<br>1~4인실 선택 가능 · 최고급 빌라 외관<br>전실 냉난방 · 유무선 인터넷<br>개인 가구 비치')}
        </p>
        <div class="facility-grid" style="margin-top:14px;">
          ${[
            {e:'🛏️', zh:'1~4人间', en:'1-4 person', ko:'1~4인실', slide:2},
            {e:'🍽️', zh:'食堂', en:'Cafeteria', ko:'식당', slide:5},
            {e:'🏪', zh:'便利店', en:'Conv. Store', ko:'편의점', slide:-1},
            {e:'🏋️', zh:'健身房', en:'Gym', ko:'체력단련실', slide:-1},
            {e:'📚', zh:'自习室', en:'Study Room', ko:'독서실', slide:7},
            {e:'🚿', zh:'洗浴室', en:'Shower', ko:'샤워실', slide:6},
            {e:'👔', zh:'洗衣房', en:'Laundry', ko:'세탁실', slide:10},
            {e:'💬', zh:'咨询室', en:'Counseling', ko:'상담실', slide:9},
            {e:'🎉', zh:'社区休息室', en:'Lounge', ko:'커뮤니티라운지', slide:8},
            {e:'📦', zh:'快递收发', en:'Package', ko:'택배보관', slide:-1},
          ].map(f => `
            <div class="facility-item${f.slide >= 0 ? ' has-photo' : ''}" ${f.slide >= 0 ? `onclick="goToDormSlide('maewon',${f.slide})"` : ''}>
              <div class="facility-icon">${f.e}</div>
              <div class="facility-name">${currentLang === 'zh' ? f.zh : (currentLang === 'en' ? f.en : f.ko)}</div>
              ${f.slide >= 0 ? '<div class="facility-photo-badge"><i class="fas fa-camera"></i></div>' : ''}
            </div>
          `).join('')}
        </div>
        <div style="margin-top:12px;text-align:center;">
          <a href="https://dorm.gwangju.ac.kr/?d=maewon-hall" target="_blank" class="dept-link-btn" style="display:inline-flex;width:auto;margin:0;padding:10px 20px;font-size:13px;">
            <i class="fas fa-external-link-alt"></i>
            ${currentLang === 'zh' ? '梅园馆详情 →' : (currentLang === 'en' ? 'Maewon Hall Details →' : '매원관 상세정보 →')}
          </a>
        </div>
      </div>
    </div>

    <!-- Dorm 2: 사임당관 -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">🏠</span>
        <div>
          <div class="title">${currentLang === 'zh' ? '师任堂馆 (第2生活馆)' : (currentLang === 'en' ? 'Saimdang Hall (Dorm 2)' : '사임당관 (제2생활관)')}</div>
          <div class="subtitle">${currentLang === 'zh' ? '女生专用 · 585名' : (currentLang === 'en' ? "Women-only · 585 residents" : '여학생 전용 · 585명')}</div>
        </div>
      </div>
      <div class="section-block-body">
        <!-- 사임당관 이미지 갤러리 -->
        <div class="dorm-gallery" id="gallery-saimdang">
          <div class="dorm-gallery-track">
            ${[
              {src:'assets/dorm/saimdang-single.jpg', zh:'1人间', en:'Single Room', ko:'1인실'},
              {src:'assets/dorm/saimdang-double.jpg', zh:'2人间', en:'Double Room', ko:'2인실'},
              {src:'assets/dorm/saimdang-triple.jpg', zh:'3人间', en:'Triple Room', ko:'3인실'},
              {src:'assets/dorm/saimdang-quad.jpg', zh:'4人间', en:'Quad Room', ko:'4인실'},
              {src:'assets/dorm/saimdang-cafeteria.png', zh:'食堂', en:'Cafeteria', ko:'식당'},
              {src:'assets/dorm/saimdang-shower.jpg', zh:'洗浴室', en:'Shower Room', ko:'샤워실'},
              {src:'assets/dorm/saimdang-gym.jpg', zh:'健身房', en:'Gym', ko:'체력단련실'},
              {src:'assets/dorm/saimdang-pilates.jpg', zh:'普拉提室', en:'Pilates Room', ko:'필라테스실'},
              {src:'assets/dorm/saimdang-studyroom.jpg', zh:'讨论室', en:'Study Room', ko:'스터디룸'},
              {src:'assets/dorm/saimdang-lounge.jpg', zh:'社区休息室', en:'Community Lounge', ko:'커뮤니티라운지'},
              {src:'assets/dorm/saimdang-study.jpg', zh:'自习室', en:'Reading Room', ko:'독서실'},
              {src:'assets/dorm/saimdang-laundry.jpg', zh:'洗衣房', en:'Laundry', ko:'세탁실'},
              {src:'assets/dorm/saimdang-rest.jpg', zh:'休息区', en:'Rest Area', ko:'휴게실'},
            ].map((img, i) => `
              <div class="dorm-gallery-slide${i === 0 ? ' active' : ''}">
                <img src="${img.src}" alt="${currentLang === 'zh' ? img.zh : (currentLang === 'en' ? img.en : img.ko)}" loading="lazy">
                <div class="dorm-gallery-caption">${currentLang === 'zh' ? img.zh : (currentLang === 'en' ? img.en : img.ko)}</div>
              </div>
            `).join('')}
          </div>
          <button class="dorm-gallery-prev" onclick="slideDormGallery('saimdang',-1)"><i class="fas fa-chevron-left"></i></button>
          <button class="dorm-gallery-next" onclick="slideDormGallery('saimdang',1)"><i class="fas fa-chevron-right"></i></button>
          <div class="dorm-gallery-dots">
            ${Array.from({length:13}, (_,i) => `<span class="dorm-dot${i === 0 ? ' active' : ''}" onclick="goToDormSlide('saimdang',${i})"></span>`).join('')}
          </div>
        </div>
        <p style="font-size:13px;color:var(--text-secondary);line-height:1.8;margin-top:14px;">
          ${currentLang === 'zh'
            ? '女生专用宿舍 · 585名可入住<br>1~4人间 · 网络专线<br>冷暖空调及便利设施齐全'
            : (currentLang === 'en'
              ? 'Women-only · 585 capacity<br>1-4 person rooms · Dedicated internet<br>Full A/C & amenities'
              : '여학생 전용 · 585명 수용<br>1~4인실 · 인터넷 전용선<br>냉난방 및 편의시설 완비')}
        </p>
        <div class="facility-grid" style="margin-top:14px;">
          ${[
            {e:'🛏️', zh:'1~4人间', en:'1-4 person', ko:'1~4인실', slide:0},
            {e:'🍽️', zh:'食堂', en:'Cafeteria', ko:'식당', slide:4},
            {e:'🏪', zh:'便利店', en:'Conv. Store', ko:'편의점', slide:-1},
            {e:'🧘', zh:'普拉提室', en:'Pilates', ko:'필라테스실', slide:7},
            {e:'📖', zh:'讨论室', en:'Study Room', ko:'스터디룸', slide:8},
            {e:'💬', zh:'社区休息室', en:'Lounge', ko:'커뮤니티라운지', slide:9},
            {e:'🏋️', zh:'健身房', en:'Gym', ko:'체력단련실', slide:6},
            {e:'🚿', zh:'洗浴室', en:'Shower', ko:'샤워실', slide:5},
            {e:'😴', zh:'休息区', en:'Rest Area', ko:'휴게실', slide:12},
          ].map(f => `
            <div class="facility-item${f.slide >= 0 ? ' has-photo' : ''}" ${f.slide >= 0 ? `onclick="goToDormSlide('saimdang',${f.slide})"` : ''}>
              <div class="facility-icon">${f.e}</div>
              <div class="facility-name">${currentLang === 'zh' ? f.zh : (currentLang === 'en' ? f.en : f.ko)}</div>
              ${f.slide >= 0 ? '<div class="facility-photo-badge"><i class="fas fa-camera"></i></div>' : ''}
            </div>
          `).join('')}
        </div>
        <div style="margin-top:12px;text-align:center;">
          <a href="https://dorm.gwangju.ac.kr/?d=saimdang-hall" target="_blank" class="dept-link-btn" style="display:inline-flex;width:auto;margin:0;padding:10px 20px;font-size:13px;">
            <i class="fas fa-external-link-alt"></i>
            ${currentLang === 'zh' ? '师任堂馆详情 →' : (currentLang === 'en' ? 'Saimdang Hall Details →' : '사임당관 상세정보 →')}
          </a>
        </div>
      </div>
    </div>

    <!-- 연락처 -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">📞</span>
        <div class="title">${currentLang === 'zh' ? '宿舍联系方式' : (currentLang === 'en' ? 'Dormitory Contact' : '기숙사 연락처')}</div>
      </div>
      <div class="section-block-body" style="font-size:13px;color:var(--text-secondary);line-height:2;">
        <div><strong>${currentLang === 'zh' ? '梅园馆' : 'Maewon'}:</strong> 062-670-2802, 2803, 2804, 2815</div>
        <div><strong>${currentLang === 'zh' ? '师任堂馆' : 'Saimdang'}:</strong> 062-670-2813, 2814</div>
        <div><strong>Email:</strong> gjdorm@gwangju.ac.kr</div>
        <div><strong>${currentLang === 'zh' ? '地址' : (currentLang === 'en' ? 'Address' : '주소')}:</strong> ${currentLang === 'zh' ? '光州广域市南区孝德路277号 (61743)' : '광주광역시 남구 효덕로 277 (61743)'}</div>
      </div>
    </div>

    <!-- Campus Facilities -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">🏫</span>
        <div class="title">${t('facilityTitle')}</div>
      </div>
      <div class="section-block-body">
        <div class="facility-grid">
          ${FACILITIES.map(f => `
            <div class="facility-item">
              <div class="facility-icon">${f.icon}</div>
              <div class="facility-name">${currentLang === 'zh' ? f.nameZh : f.name}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Student Life Programs -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">🎉</span>
        <div class="title">${currentLang === 'zh' ? '留学生活支援项目' : (currentLang === 'en' ? 'Student Support Programs' : '유학생활 지원 프로그램')}</div>
      </div>
      <div class="section-block-body">
        <ul class="advantage-list">
          ${[
            {icon:'🌍', title: currentLang === 'zh' ? '韩国文化体验项目' : (currentLang === 'en' ? 'Korean Culture Experience' : '한국 문화체험 프로그램')},
            {icon:'🎤', title: currentLang === 'zh' ? 'GU K-POP大赛' : (currentLang === 'en' ? 'GU K-POP Contest' : 'GU K-POP 대회')},
            {icon:'📚', title: currentLang === 'zh' ? 'TOPIK特别辅导班' : (currentLang === 'en' ? 'TOPIK Special Class' : 'TOPIK 특강')},
            {icon:'🤝', title: currentLang === 'zh' ? '外国留学生早期适应项目' : (currentLang === 'en' ? 'Early Adjustment Program' : '조기적응 프로그램')},
            {icon:'🎓', title: currentLang === 'zh' ? '导师制度（韩国学生辅导）' : (currentLang === 'en' ? 'Tutoring System' : '외국인 유학생 튜터링')},
            {icon:'🏥', title: currentLang === 'zh' ? '健康咨询中心（中/蒙/越）' : (currentLang === 'en' ? 'Health Counseling (CN/MN/VI)' : '건강상담센터 (중/몽/베트남어)')},
          ].map(item => `
            <li class="advantage-item">
              <div class="advantage-icon">${item.icon}</div>
              <div>
                <div class="advantage-text-title">${item.title}</div>
              </div>
            </li>
          `).join('')}
        </ul>
      </div>
    </div>

    <div style="padding: 0 16px 24px;">
      <div class="bottom-cta" onclick="openScreen('screen-apply')">
        <i class="fas fa-paper-plane"></i>
        <span>${t('applyBtn')}</span>
        <i class="fas fa-chevron-right"></i>
      </div>
    </div>
  `;
}

// ==================== 05 취업·창업 ====================
function renderCareer() {
  const body = document.getElementById('body-career');
  if (!body) return;

  body.innerHTML = `
    <div class="screen-hero">
      <div class="screen-hero-title">${t('careerHeroTitle')}</div>
      <div class="screen-hero-sub">${t('careerHeroSub').replace(/\\n/g, '<br>')}</div>
    </div>

    <!-- ★ 취업 지원 센터 (붉은색 카드 — 상단 배치) -->
    <div class="career-support-card">
      <div class="career-support-icon"><i class="fas fa-briefcase"></i></div>
      <div class="career-support-body">
        <h4>${t('supportCenterTitle')}</h4>
        <p>${t('supportCenterSub')}</p>
      </div>
      <a href="https://jobpluscenter.gwangju.ac.kr/" target="_blank" class="career-support-link">
        <i class="fas fa-external-link-alt"></i>
      </a>
    </div>

    <!-- ★ 취업·창업 공고 (상단 배치) -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">📋</span>
        <div>
          <div class="title">${t('jobBoardTitle')}</div>
          <div class="subtitle">${t('jobBoardSub')}</div>
        </div>
      </div>
      <div class="section-block-body" style="padding:0;">
        ${JOB_POSTS.map(job => `
          <a href="${job.link}" target="_blank" style="text-decoration:none;">
            <div style="padding:14px 16px;border-bottom:1px solid var(--border);cursor:pointer;transition:background 0.2s;"
              onmouseenter="this.style.background='#f9fafb'" onmouseleave="this.style.background=''">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                <div>
                  <div style="font-size:14px;font-weight:700;color:var(--text-primary);">${job.position}</div>
                  <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${job.company}</div>
                  <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px;">
                    ${job.tags.map(tag => `<span class="badge badge-blue">${tag}</span>`).join('')}
                  </div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  <div style="font-size:11px;color:var(--text-light);">${currentLang === 'zh' ? '截止' : (currentLang === 'en' ? 'Due' : '마감')}</div>
                  <div style="font-size:12px;font-weight:600;color:var(--text-primary);">${job.deadline}</div>
                </div>
              </div>
            </div>
          </a>
        `).join('')}
        <a href="https://jobpluscenter.gwangju.ac.kr/" target="_blank"
          style="display:flex;align-items:center;justify-content:center;gap:6px;padding:14px;font-size:13px;color:var(--primary);font-weight:600;">
          ${currentLang === 'zh' ? '查看更多公告' : (currentLang === 'en' ? 'View More' : '더 많은 공고 보기')} <i class="fas fa-chevron-right"></i>
        </a>
      </div>
    </div>

    <!-- ★ 공유오피스 무료 제공 -->
    <div class="startup-card">
      <h4>${t('startupTitle')}</h4>
      <p>${t('startupDesc').replace(/\\n/g, '<br>')}</p>
      <span class="startup-badge">${t('startupBadge')}</span>
    </div>

    <!-- ★ 3 Career Paths (하단 배치) -->
    <div class="career-path-list">
      <div class="career-path-card">
        <div class="career-path-title">${t('path1Title')}</div>
        <div class="career-path-desc">${t('path1Desc').replace(/\\n/g, '<br>')}</div>
      </div>
      <div class="career-path-card accent">
        <div class="career-path-title">${t('path2Title')}</div>
        <div class="career-path-desc">${t('path2Desc').replace(/\\n/g, '<br>')}</div>
      </div>
      <div class="career-path-card green">
        <div class="career-path-title">${t('path3Title')}</div>
        <div class="career-path-desc">${t('path3Desc').replace(/\\n/g, '<br>')}</div>
      </div>
    </div>

    <!-- Graduation timeline -->
    <div class="section-block">
      <div class="section-block-header">
        <span class="icon">🗺️</span>
        <div class="title">${currentLang === 'zh' ? '入学到就业路线图' : (currentLang === 'en' ? 'Roadmap: Entry to Career' : '입학 ~ 취업 로드맵')}</div>
      </div>
      <div class="section-block-body" style="padding-bottom:4px;">
        <div class="timeline">
          ${[
            {icon:'✈️', time: currentLang === 'zh' ? '入学前' : (currentLang === 'en' ? 'Before' : '입학 전'),
             title: currentLang === 'zh' ? '准备材料·申请' : (currentLang === 'en' ? 'Prepare & Apply' : '서류 준비 · 지원'),
             desc: currentLang === 'zh' ? 'TOPIK准备, 材料提交, 宿舍申请' : (currentLang === 'en' ? 'TOPIK prep, docs, dorm apply' : 'TOPIK 준비, 서류 제출, 기숙사 신청')},
            {icon:'🎒', time: currentLang === 'zh' ? '1-2학년' : (currentLang === 'en' ? 'Year 1-2' : '1-2학년'),
             title: currentLang === 'zh' ? '学习·适应' : (currentLang === 'en' ? 'Study & Adapt' : '학업 · 적응'),
             desc: currentLang === 'zh' ? 'TOPIK级别提升→奖学金增加, 参加社团·文化体验' : (currentLang === 'en' ? 'Improve TOPIK→more scholarship, clubs, culture' : 'TOPIK 올릴수록 장학금 증가, 동아리 · 문화체험')},
            {icon:'💼', time: currentLang === 'zh' ? '3학년' : (currentLang === 'en' ? 'Year 3' : '3학년'),
             title: currentLang === 'zh' ? '实习·创业' : (currentLang === 'en' ? 'Internship & Startup' : '인턴십 · 창업 도전'),
             desc: currentLang === 'zh' ? '利用共享办公室创业, 参加实习项目' : (currentLang === 'en' ? 'Use co-working, join internships' : '공유오피스 활용 창업, 인턴십 프로그램')},
            {icon:'🏅', time: currentLang === 'zh' ? '4학년' : (currentLang === 'en' ? 'Year 4' : '4학년'),
             title: currentLang === 'zh' ? '毕业·求职' : (currentLang === 'en' ? 'Graduate & Job Hunt' : '졸업 · 취업 준비'),
             desc: currentLang === 'zh' ? '就业支援中心连接, 准备D-10签证' : (currentLang === 'en' ? 'Job center linkage, prepare D-10 visa' : '일자리플러스센터 연계, D-10 비자 준비')},
          ].map(item => `
            <div class="timeline-item">
              <div class="timeline-dot-col">
                <div class="timeline-dot">${item.icon}</div>
                <div class="timeline-line"></div>
              </div>
              <div class="timeline-content">
                <div class="timeline-time">${item.time}</div>
                <div class="timeline-title">${item.title}</div>
                <div class="timeline-desc">${item.desc}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div style="padding: 0 16px 24px;">
      <div class="bottom-cta" onclick="openScreen('screen-apply')">
        <i class="fas fa-paper-plane"></i>
        <span>${t('applyBtn')}</span>
        <i class="fas fa-chevron-right"></i>
      </div>
    </div>
  `;
}

// ==================== 06 Q&A ====================
let qnaTab = 'faq';

function renderQnA() {
  const body = document.getElementById('body-qna');
  if (!body) return;

  body.innerHTML = `
    <div class="qna-tabs">
      <button class="qna-tab-btn ${qnaTab === 'faq' ? 'active' : ''}" onclick="switchQnaTab('faq')">${t('tabFaq')}</button>
      <button class="qna-tab-btn ${qnaTab === 'student' ? 'active' : ''}" onclick="switchQnaTab('student')">${t('tabStudent')}</button>
    </div>
    <div id="qna-content"></div>
  `;

  renderQnaContent();
}

function switchQnaTab(tab) {
  qnaTab = tab;
  renderQnA();
}

function renderQnaContent() {
  const container = document.getElementById('qna-content');
  if (!container) return;

  if (qnaTab === 'faq') {
    const categories = [...new Set(FAQ_DATA.map(f => f.cat))];
    container.innerHTML = `
      <div class="faq-list">
        ${FAQ_DATA.map((faq, i) => `
          <div class="faq-item">
            <div class="faq-question" id="faq-q-${i}" onclick="toggleFaq(${i})">
              <span class="q-icon">Q</span>
              <span class="q-text">${currentLang === 'zh' ? faq.qZh : faq.q}</span>
              <i class="fas fa-chevron-right q-arrow"></i>
            </div>
            <div class="faq-answer" id="faq-a-${i}">
              <div class="faq-answer-inner">
                ${currentLang === 'zh' ? faq.aZh : faq.a}
                <div class="faq-answerer">
                  <div class="avatar ${faq.studentAnswer ? 'student' : ''}">${faq.studentAnswer ? '★' : 'A'}</div>
                  <span>${faq.answerer}</span>
                  ${faq.studentAnswer ? `<span class="badge badge-yellow" style="margin-left:4px;">${currentLang === 'zh' ? '在校生' : (currentLang === 'en' ? 'Student' : '재학생 답변')}</span>` : ''}
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } else {
    // Student answers only
    const studentFaqs = FAQ_DATA.filter(f => f.studentAnswer);
    container.innerHTML = `
      <div class="student-answers">
        ${studentFaqs.map((faq, i) => {
          const initials = faq.answerer.charAt(0);
          return `
            <div class="student-answer-card">
              <div class="student-card-header">
                <div class="student-avatar">${initials}</div>
                <div>
                  <div class="student-name">${faq.answerer}</div>
                  <div class="student-info">${currentLang === 'zh' ? '在校生直接解答' : (currentLang === 'en' ? 'Direct answer from student' : '재학생 직접 답변')}</div>
                </div>
              </div>
              <div class="student-q">${currentLang === 'zh' ? faq.qZh : faq.q}</div>
              <div class="student-a">${currentLang === 'zh' ? faq.aZh : faq.a}</div>
            </div>
          `;
        }).join('')}

        <!-- 비밀 질문 등록 섹션 -->
        <div class="section-block" style="margin:0 0 12px;">
          <div class="section-block-header">
            <span class="icon">✏️</span>
            <div class="title">${currentLang === 'zh' ? '向在校生提问（保密）' : (currentLang === 'en' ? 'Ask a Student (Private)' : '재학생에게 질문하기 (비공개)')}</div>
          </div>
          <div class="section-block-body">
            <div class="form-group" style="margin-bottom:8px;">
              <input type="text" class="form-control" id="sq-nickname" placeholder="${currentLang === 'zh' ? '昵称' : (currentLang === 'en' ? 'Nickname' : '닉네임')}">
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <input type="password" class="form-control" id="sq-password" placeholder="${currentLang === 'zh' ? '密码（用于查看回复）' : (currentLang === 'en' ? 'Password (to view reply)' : '비밀번호 (답변 확인용)')}">
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <textarea class="form-control" id="sq-question" style="min-height:60px;" placeholder="${currentLang === 'zh' ? '输入您的问题...' : (currentLang === 'en' ? 'Type your question...' : '궁금한 점을 입력하세요...')}"></textarea>
            </div>
            <button onclick="submitPrivateQuestion()" class="form-submit-btn" style="margin-top:4px;">
              <i class="fas fa-lock"></i>
              ${currentLang === 'zh' ? '提交保密问题' : (currentLang === 'en' ? 'Submit Private Question' : '비공개 질문 등록')}
            </button>
          </div>
        </div>

        <!-- 내 질문 확인 섹션 -->
        <div class="section-block" style="margin:0 0 12px;">
          <div class="section-block-header">
            <span class="icon">🔍</span>
            <div class="title">${currentLang === 'zh' ? '查看我的回复' : (currentLang === 'en' ? 'Check My Reply' : '내 답변 확인하기')}</div>
          </div>
          <div class="section-block-body">
            <div class="form-group" style="margin-bottom:8px;">
              <input type="text" class="form-control" id="sq-check-id" placeholder="${currentLang === 'zh' ? '问题编号' : (currentLang === 'en' ? 'Question ID' : '질문 번호')}">
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <input type="password" class="form-control" id="sq-check-pw" placeholder="${currentLang === 'zh' ? '密码' : (currentLang === 'en' ? 'Password' : '비밀번호')}">
            </div>
            <button onclick="checkMyQuestion()" style="width:100%;padding:12px;background:var(--text-primary);color:white;border-radius:var(--radius-sm);font-size:14px;font-weight:700;cursor:pointer;border:none;">
              <i class="fas fa-search"></i>
              ${currentLang === 'zh' ? '查看回复' : (currentLang === 'en' ? 'Check Reply' : '답변 확인')}
            </button>
            <div id="sq-check-result" style="margin-top:10px;"></div>
          </div>
        </div>
      </div>
    `;
  }
}

function toggleFaq(idx) {
  const qEl = document.getElementById(`faq-q-${idx}`);
  const aEl = document.getElementById(`faq-a-${idx}`);
  if (!qEl || !aEl) return;
  const isOpen = aEl.classList.contains('open');
  // Close all
  document.querySelectorAll('.faq-answer').forEach(a => a.classList.remove('open'));
  document.querySelectorAll('.faq-question').forEach(q => q.classList.remove('open'));
  if (!isOpen) {
    aEl.classList.add('open');
    qEl.classList.add('open');
  }
}

async function submitStudentQ() {
  const input = document.getElementById('student-q-input');
  if (!input || !input.value.trim()) {
    showToast(currentLang === 'zh' ? '请输入问题' : (currentLang === 'en' ? 'Please enter a question' : '질문을 입력해주세요'));
    return;
  }
  try {
    await fetch('tables/qna', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: input.value.trim(),
        questioner: '익명',
        category: '기타',
        is_approved: false,
        is_student_answer: false,
        language: currentLang
      })
    });
    input.value = '';
    showToast(currentLang === 'zh' ? '问题已提交！在校生将尽快回复。' : (currentLang === 'en' ? 'Question submitted! A student will reply soon.' : '질문이 제출되었습니다! 재학생이 곧 답변해드릴게요.'));
  } catch (e) {
    showToast(currentLang === 'zh' ? '提交失败，请重试。' : (currentLang === 'en' ? 'Failed. Please try again.' : '제출에 실패했습니다. 다시 시도해주세요.'));
  }
}

// ==================== 입학 상담 신청 (한 화면 폼) ====================
function renderConsult() {
  const body = document.getElementById('body-apply');
  if (!body) return;
  const L = currentLang, zh = L === 'zh', en = L === 'en';

  body.innerHTML = `
    <div class="consult-container">
      <div class="consult-header">
        <img class="consult-logo" src="assets/icons/gu-logo-ko.png" alt="GU" onerror="this.style.display='none'">
        <div class="consult-header-text">
          <div class="consult-school">${zh ? '光州大学校' : (en ? 'Gwangju University' : '광주대학교')}</div>
          <div class="consult-school-sub">${zh ? '留学官方咨询' : (en ? 'Study Abroad Consultation' : '광주유학 입학상담')}</div>
        </div>
      </div>

      <div class="consult-tabs">
        <div class="consult-tab active" data-pane="form">${zh ? '申请' : (en ? 'Apply' : '신청하기')}</div>
        <div class="consult-tab" data-pane="done">${zh ? '完成' : (en ? 'Done' : '완료')}</div>
      </div>

      <div class="consult-pane" id="consult-pane-form">
        <h2 class="consult-title">${zh ? '入学咨询申请' : (en ? 'Consultation Request' : '입학 상담 신청')}</h2>

        <div class="consult-field">
          <label class="consult-label">${zh ? '姓名（中文）' : (en ? 'Name' : '이름(중문)')}</label>
          <input type="text" class="consult-input" id="ct-name" placeholder="${zh ? '例：王小明' : (en ? 'e.g. Wang Xiaoming' : '예: 王小明')}" oninput="updateConsultSubmitState()">
        </div>

        <div class="consult-field">
          <label class="consult-label">${zh ? '关注课程' : (en ? 'Track' : '관심 과정')}</label>
          <div class="consult-btn-row">
            <button type="button" class="consult-btn active" data-track="학위과정" onclick="setConsultTrack(this)">${zh ? '学位课程' : (en ? 'Degree' : '학위과정')}</button>
            <button type="button" class="consult-btn" data-track="어학연수" onclick="setConsultTrack(this)">${zh ? '语言研修' : (en ? 'Language' : '어학연수')}</button>
          </div>
        </div>

        <div class="consult-field">
          <label class="consult-label">TOPIK ${zh ? '级别' : (en ? 'Level' : '급수')}</label>
          <div class="consult-btn-row">
            <button type="button" class="consult-btn active" data-topik="0" onclick="setConsultTopik(this)">${zh ? '无' : (en ? 'None' : '없음')}</button>
            <button type="button" class="consult-btn" data-topik="2" onclick="setConsultTopik(this)">1~2${zh ? '级' : (en ? '' : '급')}</button>
            <button type="button" class="consult-btn" data-topik="3" onclick="setConsultTopik(this)">3${zh ? '级' : (en ? '' : '급')}</button>
            <button type="button" class="consult-btn" data-topik="6" onclick="setConsultTopik(this)">4-6${zh ? '级' : (en ? '' : '급')}</button>
          </div>
        </div>

        <div class="consult-field">
          <label class="consult-label">${zh ? '联系方式' : (en ? 'Contact' : '연락처')}</label>
          <div class="consult-btn-row">
            <button type="button" class="consult-btn active" data-ctype="WeChat" onclick="setConsultContactType(this)">WeChat</button>
            <button type="button" class="consult-btn" data-ctype="Phone" onclick="setConsultContactType(this)">Phone</button>
            <button type="button" class="consult-btn" data-ctype="Telegram" onclick="setConsultContactType(this)">Telegram</button>
          </div>
          <input type="text" class="consult-input" id="ct-contact" placeholder="${zh ? '请输入微信ID' : (en ? 'Enter WeChat ID' : '위챗 ID를 입력하세요')}" oninput="updateConsultSubmitState()">
        </div>

        <div class="consult-agree-group">
          <label class="consult-check">
            <input type="checkbox" id="ct-agree1" onchange="updateConsultSubmitState()">
            <span class="consult-check-box"></span>
            <span class="consult-check-text">
              <strong>${zh ? '个人信息收集·使用同意' : (en ? 'Personal Info Collection' : '개인정보 수집·이용 동의')}</strong> <em class="consult-required">[${zh ? '必须' : (en ? 'Required' : '필수')}]</em>
              <small>${zh ? '姓名、联系方式 - 仅用于入学咨询' : (en ? 'Name, contact - for consultation only' : '성명, 연락처를 입학 상담 목적으로 수집')}</small>
            </span>
          </label>
          <label class="consult-check">
            <input type="checkbox" id="ct-agree2">
            <span class="consult-check-box"></span>
            <span class="consult-check-text">
              <strong>${zh ? '营销信息接收同意' : (en ? 'Marketing Info' : '마케팅 정보 수신 동의')}</strong> <em class="consult-optional">[${zh ? '可选' : (en ? 'Optional' : '선택')}]</em>
            </span>
          </label>
          <label class="consult-check">
            <input type="checkbox" id="ct-agree3">
            <span class="consult-check-box"></span>
            <span class="consult-check-text">
              <strong>${zh ? '微信通知接收同意' : (en ? 'WeChat Notification' : '위챗 알림 수신 동의')}</strong> <em class="consult-optional">[${zh ? '可选' : (en ? 'Optional' : '선택')}]</em>
            </span>
          </label>
        </div>

        <button class="consult-submit" id="ct-submit" disabled onclick="submitConsult()">${zh ? '提交申请' : (en ? 'Submit' : '제출하기')}</button>
      </div>

      <div class="consult-pane consult-done-v2" id="consult-pane-done" style="display:none;">
        <div class="cdone-hero">
          <div class="cdone-check"><i class="fas fa-check"></i></div>
          <div class="cdone-title">${zh ? '申请已完成！' : (en ? 'Request Submitted!' : '신청이 완료됐어요!')}</div>
          <div class="cdone-sub" id="cdone-channel-msg">${zh ? '我们将通过微信在24小时内联系您' : (en ? 'We will contact you via WeChat within 24 hours' : '담당자가 위챗으로 24시간 내 연락드려요')}</div>
        </div>

        <div class="cdone-card">
          <div class="cdone-card-label">${zh ? '关注课程' : (en ? 'Track' : '관심 과정')}</div>
          <div class="cdone-card-value" id="cdone-track">${zh ? '学位课程' : (en ? 'Degree Program' : '학위과정')}</div>
        </div>
        <div class="cdone-card">
          <div class="cdone-card-label">${zh ? '预期奖学金' : (en ? 'Expected Scholarship' : '장학금 예상')}</div>
          <div class="cdone-card-value" id="cdone-schol">${zh ? '咨询后确认' : (en ? 'TBD after consultation' : '상담 후 확인')}</div>
        </div>

        <button class="cdone-btn-line" onclick="consultBackHome()">${zh ? '继续浏览APP' : (en ? 'Continue Browsing' : '앱 계속 보기')}</button>

        <button class="cdone-btn-wechat" onclick="openWeChatChat()">
          <i class="fab fa-weixin"></i> ${zh ? '微信咨询' : (en ? 'WeChat Consult' : '위챗 상담 바로하기')}
        </button>
        <div class="cdone-btn-hint">${zh ? '点击按钮将打开微信APP' : (en ? 'Tap to open WeChat app' : '버튼 클릭 시 위챗 앱이 열려요')}</div>

        <button class="cdone-btn-telegram" onclick="openTelegramChat()">
          <i class="fab fa-telegram-plane"></i> ${zh ? 'Telegram 咨询' : (en ? 'Telegram Consult' : '텔레그램 상담 바로하기')}
        </button>
        <div class="cdone-btn-hint">${zh ? '点击按钮将打开Telegram' : (en ? 'Tap to open Telegram' : '버튼 클릭 시 텔레그램 앱이 열려요')}</div>

        <button class="cdone-btn-kakao" onclick="openKakaoChat()">
          <svg class="cdone-kakao-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.48 3 2 6.58 2 11c0 2.84 1.79 5.35 4.5 6.78V22l4.18-2.46c.43.04.87.06 1.32.06 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/></svg>
          ${zh ? 'KakaoTalk 咨询' : (en ? 'KakaoTalk Consult' : '카카오톡 상담 바로하기')}
        </button>
        <div class="cdone-btn-hint">${zh ? '点击按钮将打开KakaoTalk' : (en ? 'Tap to open KakaoTalk' : '버튼 클릭 시 카카오톡 앱이 열려요')}</div>

        <div class="cdone-hint">${zh ? '오이자 광州大留学中心' : (en ? 'Osori Gwangju Study Center' : '오이자 광주대 유학센터')}</div>
      </div>
    </div>
  `;

  window._consultState = { track: '학위과정', topik: 0, contactType: 'WeChat' };
  window._consultSubmitted = false;

  body.querySelectorAll('.consult-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      if (tab.dataset.pane === 'done' && !window._consultSubmitted) return;
      body.querySelectorAll('.consult-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      body.querySelectorAll('.consult-pane').forEach(p => p.style.display = 'none');
      const target = document.getElementById('consult-pane-' + tab.dataset.pane);
      if (target) target.style.display = 'block';
    });
  });
}

function setConsultTrack(el) {
  el.parentElement.querySelectorAll('.consult-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  if (window._consultState) window._consultState.track = el.dataset.track;
}
function setConsultTopik(el) {
  el.parentElement.querySelectorAll('.consult-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  if (window._consultState) window._consultState.topik = parseInt(el.dataset.topik);
}
function setConsultContactType(el) {
  el.parentElement.querySelectorAll('.consult-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  if (window._consultState) window._consultState.contactType = el.dataset.ctype;
  const ctype = el.dataset.ctype;
  const zh = currentLang === 'zh', en = currentLang === 'en';
  let ph;
  if (ctype === 'WeChat') {
    ph = zh ? '请输入微信ID' : (en ? 'Enter WeChat ID' : '위챗 ID를 입력하세요');
  } else if (ctype === 'Phone') {
    ph = zh ? '电话号码 (010-0000-0000)' : (en ? 'Phone (010-0000-0000)' : '전화번호 (010-0000-0000)');
  } else {
    ph = zh ? '请输入Telegram @用户名' : (en ? 'Enter Telegram @username' : '텔레그램 @username을 입력하세요');
  }
  const input = document.getElementById('ct-contact');
  if (input) input.placeholder = ph;
}
function updateConsultSubmitState() {
  const nameEl = document.getElementById('ct-name');
  const contactEl = document.getElementById('ct-contact');
  const agree1El = document.getElementById('ct-agree1');
  const btn = document.getElementById('ct-submit');
  if (!nameEl || !contactEl || !agree1El || !btn) return;
  btn.disabled = !(nameEl.value.trim() && contactEl.value.trim() && agree1El.checked);
}

async function submitConsult() {
  const zh = currentLang === 'zh', en = currentLang === 'en';
  const btn = document.getElementById('ct-submit');
  btn.disabled = true;
  const origText = btn.textContent;
  btn.textContent = zh ? '提交中...' : (en ? 'Submitting...' : '제출 중...');

  const name = document.getElementById('ct-name').value.trim();
  const contact = document.getElementById('ct-contact').value.trim();
  const agree2 = document.getElementById('ct-agree2').checked;
  const agree3 = document.getElementById('ct-agree3').checked;
  const s = window._consultState || { track: '학위과정', topik: 0, contactType: 'WeChat' };

  const data = {
    name,
    nationality: '상담문의',
    email: 'consult@gwangju.ac.kr',
    phone_wechat: `${s.contactType}: ${contact}`,
    topik_level: s.topik,
    desired_major: s.track,
    admission_type: '신입',
    admission_term: '',
    message: `[관심과정] ${s.track}\n[연락방식] ${s.contactType}\n[마케팅동의] ${agree2 ? 'Y' : 'N'}\n[위챗동의] ${agree3 ? 'Y' : 'N'}`,
    language: currentLang,
    status: '접수'
  };

  try {
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.from('applications').insert([data]);
      if (error) throw error;
    } else {
      const saved = JSON.parse(localStorage.getItem('gju_consults') || '[]');
      saved.push({ ...data, id: Date.now(), created_at: new Date().toISOString() });
      localStorage.setItem('gju_consults', JSON.stringify(saved));
    }
    window._consultSubmitted = true;

    // 완료 화면 데이터 채우기
    const trackLabel = s.track === '학위과정'
      ? (zh ? '学位课程' : (en ? 'Degree Program' : '학위과정'))
      : (zh ? '语言研修' : (en ? 'Language Program' : '어학연수'));
    const topikLabel = {
      0: zh ? '咨询后确认' : (en ? 'TBD after consultation' : '상담 후 확인'),
      2: zh ? '一般 (无奖学金)' : (en ? 'General (no scholarship)' : '일반 (장학금 없음)'),
      3: zh ? 'TOPIK 3级 → 学费 40% 减免' : (en ? 'TOPIK L3 → 40% tuition discount' : 'TOPIK 3급 → 학비 40% 감면'),
      6: zh ? 'TOPIK 4-6级 → 学费 100% 全免' : (en ? 'TOPIK L4-6 → 100% FREE tuition' : 'TOPIK 4-6급 → 학비 100% 전액')
    }[s.topik] || (zh ? '咨询后确认' : (en ? 'TBD after consultation' : '상담 후 확인'));
    const channelMsg = {
      WeChat: zh ? '我们将通过微信在24小时内联系您' : (en ? 'We will contact you via WeChat within 24 hours' : '담당자가 위챗으로 24시간 내 연락드려요'),
      Phone: zh ? '我们将通过电话在24小时内联系您' : (en ? 'We will contact you by phone within 24 hours' : '담당자가 전화로 24시간 내 연락드려요'),
      Telegram: zh ? '我们将通过Telegram在24小时内联系您' : (en ? 'We will contact you via Telegram within 24 hours' : '담당자가 텔레그램으로 24시간 내 연락드려요')
    }[s.contactType] || '';
    const trackEl = document.getElementById('cdone-track');
    const scholEl = document.getElementById('cdone-schol');
    const chMsgEl = document.getElementById('cdone-channel-msg');
    if (trackEl) trackEl.textContent = trackLabel;
    if (scholEl) scholEl.textContent = topikLabel;
    if (chMsgEl) chMsgEl.textContent = channelMsg;

    document.querySelectorAll('.consult-tab').forEach(t => t.classList.remove('active'));
    const doneTab = document.querySelector('.consult-tab[data-pane="done"]');
    if (doneTab) doneTab.classList.add('active');
    const formPane = document.getElementById('consult-pane-form');
    const donePane = document.getElementById('consult-pane-done');
    if (formPane) formPane.style.display = 'none';
    if (donePane) donePane.style.display = 'block';
  } catch (e) {
    console.error('Consult submit error:', e);
    btn.disabled = false;
    btn.textContent = origText;
    showToast(zh ? '提交失败，请重试。' : (en ? 'Submission failed.' : '제출 실패. 다시 시도해주세요.'));
  }
}

// 위챗 친구추가 모달 — QR + ID + 위챗 앱 호출
// (위챗 정책상 개인 ID로 대화창 직접 진입 불가 → QR 스캔 또는 친구추가 흐름)
const WECHAT_ID = 'ly-3259';

function openWeChatChat() {
  const zh = currentLang === 'zh', en = currentLang === 'en';

  // 기존 모달 있으면 제거
  const existing = document.getElementById('wechat-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'wechat-modal';
  modal.className = 'wechat-modal-overlay';
  modal.innerHTML = `
    <div class="wechat-modal-card">
      <button class="wechat-modal-close" onclick="closeWeChatModal()">×</button>
      <div class="wechat-modal-title">${zh ? '微信咨询' : (en ? 'WeChat Consultation' : '위챗 상담 연결')}</div>
      <div class="wechat-modal-sub">${zh ? '使用微信扫一扫 或 添加好友' : (en ? 'Scan with WeChat or Add Friend' : '위챗 스캔 또는 친구추가')}</div>

      <div class="wechat-modal-qr-wrap">
        <div id="wechat-qr-box"></div>
        <div class="wechat-modal-id">
          <span class="wechat-modal-id-label">ID</span>
          <span class="wechat-modal-id-val">${WECHAT_ID}</span>
          <button class="wechat-modal-copy" onclick="copyWeChatId(this)">${zh ? '复制' : (en ? 'Copy' : '복사')}</button>
        </div>
      </div>

      <ol class="wechat-modal-steps">
        <li>${zh ? '点击下方 "打开微信"' : (en ? 'Tap "Open WeChat" below' : '"위챗 열기" 버튼 탭')}</li>
        <li>${zh ? '微信 → 添加朋友 → 输入微信号' : (en ? 'WeChat → Add Friends → Enter WeChat ID' : '위챗 → 친구추가 → 위챗ID 검색')}</li>
        <li>${zh ? `粘贴 ${WECHAT_ID} → 添加` : (en ? `Paste ${WECHAT_ID} → Add` : `${WECHAT_ID} 붙여넣기 → 추가`)}</li>
      </ol>

      <button class="wechat-modal-open" onclick="launchWeChatApp()">
        <i class="fab fa-weixin"></i> ${zh ? '打开微信' : (en ? 'Open WeChat' : '위챗 열기')}
      </button>
    </div>
  `;
  document.body.appendChild(modal);

  // QR 생성
  if (typeof QRCode !== 'undefined') {
    new QRCode(document.getElementById('wechat-qr-box'), {
      text: WECHAT_ID,
      width: 140, height: 140,
      colorDark: '#1F5538',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.M
    });
  } else {
    document.getElementById('wechat-qr-box').innerHTML = '<div class="wechat-qr-fallback">QR</div>';
  }

  // 배경 클릭 시 닫기
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeWeChatModal();
  });
}

function closeWeChatModal() {
  const m = document.getElementById('wechat-modal');
  if (m) m.remove();
}

async function copyWeChatId(btn) {
  const zh = currentLang === 'zh', en = currentLang === 'en';
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(WECHAT_ID);
    } else {
      const ta = document.createElement('textarea');
      ta.value = WECHAT_ID;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    btn.textContent = zh ? '✓ 已复制' : (en ? '✓ Copied' : '✓ 복사됨');
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = zh ? '复制' : (en ? 'Copy' : '복사');
      btn.classList.remove('copied');
    }, 2000);
  } catch (e) {
    console.warn('copy fail', e);
  }
}

function launchWeChatApp() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(WECHAT_ID).catch(() => {});
  }
  try { window.location.href = 'weixin://'; } catch (e) {}
}

// 텔레그램 — t.me 링크는 텔레그램 앱이 설치되어 있으면 자동 진입
function openTelegramChat() {
  window.open('https://t.me/yjlee_helen', '_blank', 'noopener');
}

// 카카오톡 오픈채팅방
function openKakaoChat() {
  window.open('https://invite.kakao.com/tc/WVBftsnCf6', '_blank', 'noopener');
}

// 완료화면에서 홈으로 — 신청 상태 초기화
function consultBackHome() {
  window._consultSubmitted = false;
  // 라우팅 히스토리 클리어 후 홈으로
  screenHistory = [];
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const home = document.getElementById('screen-home');
  if (home) { home.classList.add('active'); home.style.display = 'flex'; }
  const apply = document.getElementById('screen-apply');
  if (apply) apply.style.display = 'none';
}

// ==================== [DEPRECATED] 기존 입학신청 wizard (사용 안 됨) ====================
function renderApply() {
  const body = document.getElementById('body-apply');
  if (!body) return;

  const L = currentLang;
  const zh = L === 'zh', en = L === 'en';

  const colleges = [
    { name: zh ? '保健福利大学' : (en ? 'College of Health & Welfare' : '보건복지대학'), depts: zh ? ['间护学科','作业治疗学科','社会福利学部','言语治疗学科','食品营养学科','保健行政学科','应急救助学科'] : (en ? ['Nursing','Occupational Therapy','Social Welfare','Speech Therapy','Food & Nutrition','Health Admin','Emergency Rescue'] : ['간호학과','작업치료학과','사회복지학부','언어치료학과','식품영양학과','보건행정학과','응급구조학과']) },
    { name: zh ? '文化产业大学' : (en ? 'College of Culture & Industry' : '문화산업대학'), depts: zh ? ['体育科学学部','跆拳道学科','视觉影像设计系','产业设计系','室内设计系','时尚珠宝设计系','美容学系','照片影像媒体学科','文艺创作科','酒店观光经营学部','航空服务系','酒店烹饪西点系'] : (en ? ['Sports Science','Taekwondo','Visual Design','Industrial Design','Interior Design','Fashion & Jewelry','Beauty Arts','Photo & Media','Creative Writing','Hotel & Tourism','Aviation Service','Hotel Culinary'] : ['스포츠과학부','태권도학과','시각영상디자인학과','산업디자인학과','인테리어디자인학과','패션주얼리디자인학과','뷰티미용학과','사진영상미디어학과','문예창작과','호텔관광경영학부','항공서비스학과','호텔조리제과제빵학과']) },
    { name: zh ? '人文社会科学大学' : (en ? 'College of Humanities & Social Sciences' : '인문사회과학대학'), depts: zh ? ['青少年咨询·终身教育系','儿童学科','韩语教育系','心理学科','警察行政系','消防行政学科','文献情报学科','经营管理系','会计税务学科','贸易物流系','都市·房地产学科','国防学科'] : (en ? ['Youth Counseling','Child Studies','Korean Education','Psychology','Police Admin','Fire Admin','Library Science','Business Admin','Accounting & Tax','Trade & Logistics','Urban & Real Estate','National Defense'] : ['청소년상담·평생교육학과','아동학과','한국어교육학과','심리학과','경찰행정학과','소방행정학과','문헌정보학과','경영학과','회계세무학과','무역유통학과','도시·부동산학과','국방학과']) },
    { name: zh ? '工科大学' : (en ? 'College of Engineering' : '공과대학'), depts: zh ? ['建筑学科','建筑工程学科','计算机工程系','AI软件设计系','电气工程学科','土木工程学科','机械汽车学部'] : (en ? ['Architecture','Architectural Eng.','Computer Eng.','AI Software','Electrical Eng.','Civil Eng.','Mechanical & Auto'] : ['건축학과','건축공학과','컴퓨터공학과','AI소프트웨어학과','전기공학과','토목공학과','기계자동차공학과']) },
  ];

  const stepLabels = [
    zh ? '入学·个人信息' : (en ? 'Admission & Personal' : '입학·인적사항'),
    zh ? '学历·韩语' : (en ? 'Education' : '학력·한국어'),
    zh ? '家庭信息' : (en ? 'Family' : '가족정보'),
    zh ? '财务担保人' : (en ? 'Financial' : '재정보증인'),
    zh ? '自我介绍' : (en ? 'Statement' : '자기소개서'),
    zh ? '确认提交' : (en ? 'Review' : '최종확인'),
  ];

  body.innerHTML = `
    <div class="screen-hero" style="padding:20px 20px 16px;">
      <div class="screen-hero-with-mascot">
        <div>
          <div class="screen-hero-title">📋 ${t('applyTitle')}</div>
          <div class="screen-hero-sub">${zh ? '填写申请表，国际合作处将在3个工作日内联系您。' : (en ? 'Fill in the form and we will contact you within 3 business days.' : '신청서를 작성하시면 국제협력처에서 3영업일 내 연락드립니다.')}</div>
        </div>
        <img src="assets/characters/파이팅.png" alt="" class="screen-hero-mascot" style="width:60px;height:60px;">
      </div>
    </div>

    <!-- Progress Bar -->
    <div class="apply-progress" id="apply-progress">
      ${stepLabels.map((_, i) => `<div class="apply-progress-bar${i === 0 ? ' active' : ''}"></div>`).join('')}
    </div>
    <div class="apply-step-label" id="apply-step-label">${stepLabels[0]}</div>

    <div id="apply-form-wrap">

      <!-- ===== STEP 1: 입학정보 + 인적사항 ===== -->
      <div class="apply-step active" data-step="0">
        <div class="form-section-title">${zh ? '入学信息' : (en ? 'Admission Info' : '입학정보')}</div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${zh ? '入学年度' : (en ? 'Year' : '입학년도')} <span class="required">*</span></label>
            <select class="form-control" id="ap-year"><option value="2026">2026</option><option value="2027">2027</option></select>
          </div>
          <div class="form-group">
            <label class="form-label">${zh ? '学期' : (en ? 'Semester' : '학기')} <span class="required">*</span></label>
            <select class="form-control" id="ap-term">
              <option value="가을 학기 (9월)">${zh ? '秋季 (9月)' : (en ? 'Fall (Sep)' : '가을 학기 (9월)')}</option>
              <option value="봄 학기 (3월)">${zh ? '春季 (3月)' : (en ? 'Spring (Mar)' : '봄 학기 (3월)')}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '入学类型' : (en ? 'Type' : '입학구분')} <span class="required">*</span></label>
          <div class="form-btn-group" id="ap-type-group">
            <button type="button" class="form-toggle-btn active" data-value="신입학" onclick="toggleFormBtn(this)">${zh ? '新入学' : (en ? 'Freshman' : '신입학')}</button>
            <button type="button" class="form-toggle-btn" data-value="편입학" onclick="toggleFormBtn(this)">${zh ? '转学' : (en ? 'Transfer' : '편입학')}</button>
            <button type="button" class="form-toggle-btn" data-value="교환학생" onclick="toggleFormBtn(this)">${zh ? '交换生' : (en ? 'Exchange' : '교환학생')}</button>
            <button type="button" class="form-toggle-btn" data-value="기타" onclick="toggleFormBtn(this)">${zh ? '其他' : (en ? 'Other' : '기타')}</button>
          </div>
          <input type="hidden" id="ap-type" value="신입학">
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '学位课程' : (en ? 'Degree' : '학위과정')} <span class="required">*</span></label>
          <div class="form-btn-group" id="ap-degree-group">
            <button type="button" class="form-toggle-btn active" data-value="어학연수" onclick="toggleFormBtn(this)">${zh ? '语言研修' : (en ? 'Language' : '어학연수')}</button>
            <button type="button" class="form-toggle-btn" data-value="학사" onclick="toggleFormBtn(this)">${zh ? '学士' : (en ? 'Bachelor' : '학사')}</button>
            <button type="button" class="form-toggle-btn" data-value="석사" onclick="toggleFormBtn(this)">${zh ? '硕士' : (en ? 'Master' : '석사')}</button>
            <button type="button" class="form-toggle-btn" data-value="박사" onclick="toggleFormBtn(this)">${zh ? '博士' : (en ? 'Ph.D.' : '박사')}</button>
          </div>
          <input type="hidden" id="ap-degree" value="어학연수">
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '申请大学' : (en ? 'College' : '지원대학')} <span class="required">*</span></label>
          <select class="form-control" id="ap-college" onchange="updateDeptOptions()">
            <option value="">${zh ? '请先选择大学' : (en ? 'Select college first' : '먼저 대학을 선택하세요')}</option>
            ${colleges.map((c, i) => `<option value="${i}">${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '申请学科' : (en ? 'Department' : '지원학과')} <span class="required">*</span></label>
          <select class="form-control" id="ap-major">
            <option value="">${zh ? '请选择学科' : (en ? 'Select department' : '학과를 선택하세요')}</option>
          </select>
        </div>

        <div class="form-section-title" style="margin-top:20px;">${zh ? '个人信息' : (en ? 'Personal Info' : '인적사항')}</div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${zh ? '姓名(母语)' : (en ? 'Name (native)' : '성명(국문)')} <span class="required">*</span></label>
            <input type="text" class="form-control" id="ap-name" placeholder="${zh ? '姓名' : (en ? 'Name' : '성명')}">
          </div>
          <div class="form-group">
            <label class="form-label">${zh ? '姓名(英文)' : (en ? 'Name (English)' : '성명(영문)')} <span class="required">*</span></label>
            <input type="text" class="form-control" id="ap-name-en" placeholder="${zh ? '英文姓名' : (en ? 'English name' : '영문 성명')}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${zh ? '性别' : (en ? 'Gender' : '성별')} <span class="required">*</span></label>
            <div class="form-btn-group" id="ap-gender-group">
              <button type="button" class="form-toggle-btn active" data-value="남성" onclick="toggleFormBtn(this)">${zh ? '男' : (en ? 'Male' : '남성')}</button>
              <button type="button" class="form-toggle-btn" data-value="여성" onclick="toggleFormBtn(this)">${zh ? '女' : (en ? 'Female' : '여성')}</button>
            </div>
            <input type="hidden" id="ap-gender" value="남성">
          </div>
          <div class="form-group">
            <label class="form-label">${zh ? '出生日期' : (en ? 'Date of Birth' : '생년월일')} <span class="required">*</span></label>
            <input type="date" class="form-control" id="ap-dob">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${zh ? '国籍' : (en ? 'Nationality' : '국적')} <span class="required">*</span></label>
            <select class="form-control" id="ap-nat">
              <option value="">${zh ? '国籍' : (en ? 'Nationality' : '국적')}</option>
              <option value="中国">${zh ? '中国' : (en ? 'China' : '중국')}</option>
              <option value="越南">${zh ? '越南' : (en ? 'Vietnam' : '베트남')}</option>
              <option value="蒙古">${zh ? '蒙古' : (en ? 'Mongolia' : '몽골')}</option>
              <option value="日本">${zh ? '日本' : (en ? 'Japan' : '일본')}</option>
              <option value="乌兹别克">${zh ? '乌兹别克斯坦' : (en ? 'Uzbekistan' : '우즈베키스탄')}</option>
              <option value="其他">${zh ? '其他' : (en ? 'Other' : '기타')}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${zh ? '护照号码' : (en ? 'Passport No.' : '여권번호')} <span class="required">*</span></label>
            <input type="text" class="form-control" id="ap-passport" placeholder="${zh ? '护照号码' : (en ? 'Passport No.' : '여권번호')}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '护照到期日' : (en ? 'Passport Expiry' : '여권만료일')} <span class="required">*</span></label>
          <input type="date" class="form-control" id="ap-passport-exp">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${zh ? '电话/微信' : (en ? 'Phone/WeChat' : '전화번호')} <span class="required">*</span></label>
            <input type="text" class="form-control" id="ap-phone" placeholder="${zh ? '手机号或微信' : (en ? 'Phone or WeChat' : '전화번호')}">
          </div>
          <div class="form-group">
            <label class="form-label">${zh ? '电子邮件' : (en ? 'Email' : '이메일')} <span class="required">*</span></label>
            <input type="email" class="form-control" id="ap-email" placeholder="example@email.com">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '地址' : (en ? 'Address' : '주소')} <span class="required">*</span></label>
          <input type="text" class="form-control" id="ap-address" placeholder="${zh ? '详细地址' : (en ? 'Full address' : '주소')}">
        </div>
      </div>

      <!-- ===== STEP 2: 학력 및 한국어 능력 ===== -->
      <div class="apply-step" data-step="1">
        <div class="form-section-title">${zh ? '高中' : (en ? 'High School' : '고등학교')}</div>
        <div class="form-group">
          <label class="form-label">${zh ? '学校名称' : (en ? 'School Name' : '학교명')} <span class="required">*</span></label>
          <input type="text" class="form-control" id="ap-hs-name" placeholder="${zh ? '学校名称' : (en ? 'School name' : '학교명')}">
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '毕业状态' : (en ? 'Graduation Status' : '졸업구분')} <span class="required">*</span></label>
          <div class="form-btn-group" id="ap-hs-grad-group">
            <button type="button" class="form-toggle-btn active" data-value="졸업" onclick="toggleFormBtn(this)">${zh ? '已毕业' : (en ? 'Graduated' : '졸업')}</button>
            <button type="button" class="form-toggle-btn" data-value="졸업예정" onclick="toggleFormBtn(this)">${zh ? '预计毕业' : (en ? 'Expected' : '졸업예정')}</button>
          </div>
          <input type="hidden" id="ap-hs-grad" value="졸업">
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '毕业(预计)日期' : (en ? 'Graduation Date' : '졸업예정일')} <span class="required">*</span></label>
          <input type="date" class="form-control" id="ap-hs-date">
        </div>

        <div class="form-section-title" style="margin-top:20px;">
          <span>${zh ? '大学' : (en ? 'University' : '대학교')}</span>
          <button type="button" class="form-add-btn" onclick="addUnivRow()"><i class="fas fa-plus"></i> ${zh ? '大学' : (en ? 'University' : '대학교')}</button>
        </div>
        <div id="ap-univ-list">
          <div class="form-note" style="text-align:center;color:var(--text-light);">${zh ? '大学' : (en ? 'University' : '대학교')}</div>
        </div>

        <div class="form-section-title" style="margin-top:20px;">${zh ? '韩语能力' : (en ? 'Korean Proficiency' : '한국어능력')}</div>
        <div class="form-group">
          <label class="form-label">${zh ? '韩语能力' : (en ? 'Korean Level' : '한국어능력')} <span class="required">*</span></label>
          <div class="form-btn-group form-btn-group-vertical" id="ap-topik-group">
            <button type="button" class="form-toggle-btn active" data-value="GU-TOPIK" onclick="toggleFormBtn(this)">GU-TOPIK (${zh ? '校内考试' : (en ? 'Campus Test' : '교내시험')})</button>
            <button type="button" class="form-toggle-btn" data-value="TOPIK 3급" onclick="toggleFormBtn(this)">TOPIK 3${zh ? '级' : (en ? '' : '급')}</button>
            <button type="button" class="form-toggle-btn" data-value="TOPIK 4급" onclick="toggleFormBtn(this)">TOPIK 4${zh ? '级' : (en ? '' : '급')}</button>
            <button type="button" class="form-toggle-btn" data-value="TOPIK 5급" onclick="toggleFormBtn(this)">TOPIK 5${zh ? '级' : (en ? '' : '급')}</button>
            <button type="button" class="form-toggle-btn" data-value="TOPIK 6급" onclick="toggleFormBtn(this)">TOPIK 6${zh ? '级' : (en ? '' : '급')}</button>
          </div>
          <input type="hidden" id="ap-topik" value="GU-TOPIK">
        </div>
        <div class="form-note">
          ${zh ? '<strong>选择:</strong><ul><li>GU-TOPIK: 光州大学校内韩语考试</li><li>TOPIK 3级以上: 韩国语能力考试</li><li>没有成绩时请选择GU-TOPIK</li></ul>'
            : (en ? '<strong>Note:</strong><ul><li>GU-TOPIK: Gwangju Univ. internal test</li><li>TOPIK 3+: Official Korean proficiency</li><li>Select GU-TOPIK if no score</li></ul>'
            : '<strong>선택:</strong><ul><li>GU-TOPIK: 광주대학교 교내 한국어 시험</li><li>TOPIK 3급 이상: 한국어능력시험</li><li>성적이 없는 경우 GU-TOPIK를 선택하세요</li></ul>')}
        </div>
      </div>

      <!-- ===== STEP 3: 가족정보 ===== -->
      <div class="apply-step" data-step="2">
        <div class="form-section-title">
          <span>${zh ? '家庭关系' : (en ? 'Family Info' : '가족관계')}</span>
          <button type="button" class="form-add-btn" onclick="addFamilyRow()"><i class="fas fa-plus"></i> ${zh ? '添加成员' : (en ? 'Add Member' : '구성원 추가')}</button>
        </div>
        <div class="form-note" style="margin-bottom:12px;">${zh ? '请填写父母中至少一位的信息' : (en ? 'Please enter at least one parent\'s info' : '부모 중 한 분 이상의 정보를 입력하세요')}</div>
        <div id="ap-family-list"></div>
      </div>

      <!-- ===== STEP 4: 재정보증인 정보 ===== -->
      <div class="apply-step" data-step="3">
        <div class="form-section-title">${zh ? '学费说明' : (en ? 'Tuition Info' : '학비 안내')}</div>
        <div class="tuition-table">
          <div class="tuition-row"><span>${zh ? '入学金' : (en ? 'Admission Fee' : '입학금')}</span><span>150,000 ${zh ? '韩元' : (en ? 'KRW' : '원')}</span></div>
          <div class="tuition-row"><span>${zh ? '学费 (1学期)' : (en ? 'Tuition (1 sem.)' : '등록금 (1학기)')}</span><span class="tuition-highlight">2,500,000 ${zh ? '韩元' : (en ? 'KRW' : '원')}</span></div>
          <div class="tuition-row"><span>${zh ? '宿舍费 (1学期)' : (en ? 'Dorm (1 sem.)' : '기숙사비 (1학기)')}</span><span>1,200,000 ${zh ? '韩元' : (en ? 'KRW' : '원')}</span></div>
          <div class="tuition-row"><span>${zh ? '教材费 (预计)' : (en ? 'Books (est.)' : '교재비 (예상)')}</span><span>200,000 ${zh ? '韩元' : (en ? 'KRW' : '원')}</span></div>
          <div class="tuition-row tuition-total"><span>${zh ? '合计 (1学期)' : (en ? 'Total (1 sem.)' : '합계 (1학기)')}</span><span>4,050,000 ${zh ? '韩元' : (en ? 'KRW' : '원')}</span></div>
        </div>
        <div class="form-note">
          ${zh ? '※ 以上金额仅供参考，实际金额请查看学校公告。<br>※ 宿舍费因房型不同可能有所差异。'
            : (en ? '※ Amounts above are for reference only.<br>※ Dorm fees vary by room type.'
            : '※ 위 금액은 참고용이며, 실제 금액은 학교 공지를 확인하세요.<br>※ 기숙사비는 방 유형에 따라 달라질 수 있습니다.')}
        </div>

        <div class="form-section-title" style="margin-top:20px;">${zh ? '财务担保人' : (en ? 'Financial Guarantor' : '재정보증인')}</div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${zh ? '姓名' : (en ? 'Name' : '성명')} <span class="required">*</span></label>
            <input type="text" class="form-control" id="ap-guar-name" placeholder="${zh ? '姓名' : (en ? 'Name' : '성명')}">
          </div>
          <div class="form-group">
            <label class="form-label">${zh ? '姓名(英文)' : (en ? 'Name (EN)' : '성명(영문)')} <span class="required">*</span></label>
            <input type="text" class="form-control" id="ap-guar-name-en" placeholder="${zh ? '英文姓名' : (en ? 'English name' : '성명(영문)')}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${zh ? '与申请人关系' : (en ? 'Relationship' : '신청자와의관계')} <span class="required">*</span></label>
            <select class="form-control" id="ap-guar-rel">
              <option value="">${zh ? '必选' : (en ? 'Required' : '필수')}</option>
              <option value="부">${zh ? '父亲' : (en ? 'Father' : '부')}</option>
              <option value="모">${zh ? '母亲' : (en ? 'Mother' : '모')}</option>
              <option value="배우자">${zh ? '配偶' : (en ? 'Spouse' : '배우자')}</option>
              <option value="형제">${zh ? '兄弟姐妹' : (en ? 'Sibling' : '형제자매')}</option>
              <option value="기타">${zh ? '其他' : (en ? 'Other' : '기타')}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${zh ? '职业' : (en ? 'Occupation' : '직업')} <span class="required">*</span></label>
            <input type="text" class="form-control" id="ap-guar-job" placeholder="${zh ? '职业' : (en ? 'Occupation' : '직업')}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '年收入' : (en ? 'Annual Income' : '연소득')} <span class="required">*</span></label>
          <select class="form-control" id="ap-guar-income">
            <option value="">${zh ? '年收入' : (en ? 'Annual income' : '연소득')}</option>
            <option value="~3000만원">${zh ? '3000万韩元以下' : (en ? 'Under 30M KRW' : '~3000만원')}</option>
            <option value="3000~5000만원">${zh ? '3000~5000万韩元' : (en ? '30~50M KRW' : '3000~5000만원')}</option>
            <option value="5000~1억원">${zh ? '5000万~1亿韩元' : (en ? '50M~100M KRW' : '5000~1억원')}</option>
            <option value="1억원~">${zh ? '1亿韩元以上' : (en ? 'Over 100M KRW' : '1억원 이상')}</option>
          </select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${zh ? '电话' : (en ? 'Phone' : '전화번호')} <span class="required">*</span></label>
            <input type="text" class="form-control" id="ap-guar-phone" placeholder="${zh ? '电话号码' : (en ? 'Phone' : '전화번호')}">
          </div>
          <div class="form-group">
            <label class="form-label">${zh ? '电子邮件' : (en ? 'Email' : '이메일')} <span class="required">*</span></label>
            <input type="email" class="form-control" id="ap-guar-email" placeholder="${zh ? '电子邮件' : (en ? 'Email' : '이메일')}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '地址' : (en ? 'Address' : '주소')} <span class="required">*</span></label>
          <input type="text" class="form-control" id="ap-guar-addr" placeholder="${zh ? '详细地址' : (en ? 'Full address' : '주소')}">
        </div>
      </div>

      <!-- ===== STEP 5: 자기소개서 ===== -->
      <div class="apply-step" data-step="4">
        <div class="form-note" style="background:#eef2ff;border-color:#c7d2fe;margin-bottom:16px;">
          <i class="fas fa-info-circle" style="color:var(--primary);"></i>
          ${zh ? '请用韩语或中文撰写，也可以用母语撰写后由我们翻译。每项至少50字以上。'
            : (en ? 'Write in Korean, English, or your native language. At least 50 characters each.'
            : '한국어 또는 모국어로 작성해 주세요. 각 항목 50자 이상 권장합니다.')}
        </div>

        <div class="form-section-title">${zh ? '学业计划书' : (en ? 'Study Plan' : '학업계획서')}</div>
        <div class="form-group">
          <label class="form-label">${zh ? '留学动机 / 选择理由' : (en ? 'Motivation' : '유학하셨고 기간을?')} <span class="required">*</span></label>
          <textarea class="form-control form-textarea" id="ap-essay-motive" placeholder="${zh ? '请写明选择韩国留学的动机和原因（至少50字）' : (en ? 'Why study in Korea? (min 50 chars)' : '유학을 결심하게 된 동기와 이유를 적어주세요 (50자 이상)')}"></textarea>
          <div class="form-char-count"><span id="cc-motive">0</span>/500</div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '专业选择理由' : (en ? 'Why this major?' : '전공선택이유')} <span class="required">*</span></label>
          <textarea class="form-control form-textarea" id="ap-essay-major" placeholder="${zh ? '为什么选择该专业？请具体说明（至少50字）' : (en ? 'Why this major? (min 50 chars)' : '해당 전공을 선택한 이유를 구체적으로 작성해 주세요 (50자 이상)')}"></textarea>
          <div class="form-char-count"><span id="cc-major">0</span>/500</div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '入学后学习计划' : (en ? 'Study plan after admission' : '입학 후 학습계획')} <span class="required">*</span></label>
          <textarea class="form-control form-textarea" id="ap-essay-plan" placeholder="${zh ? '入学后的学习目标和计划（至少50字）' : (en ? 'Study goals and plan (min 50 chars)' : '입학 후 학업 목표와 계획을 적어주세요 (50자 이상)')}"></textarea>
          <div class="form-char-count"><span id="cc-plan">0</span>/500</div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '活动经验' : (en ? 'Activities & Experience' : '활동경험')} <span class="required">*</span></label>
          <textarea class="form-control form-textarea" id="ap-essay-activity" placeholder="${zh ? '参加过的社会活动、志愿服务等经验（至少50字）' : (en ? 'Social activities, volunteering, etc. (min 50 chars)' : '참여했던 사회활동, 봉사활동 등의 경험을 적어주세요 (50자 이상)')}"></textarea>
          <div class="form-char-count"><span id="cc-activity">0</span>/500</div>
        </div>

        <div class="form-section-title" style="margin-top:20px;">${zh ? '自我介绍' : (en ? 'Self Introduction' : '자기소개서')}</div>
        <div class="form-group">
          <label class="form-label">${zh ? '成长过程' : (en ? 'Background' : '성장과정')} <span class="required">*</span></label>
          <textarea class="form-control form-textarea" id="ap-essay-growth" placeholder="${zh ? '请介绍您的成长环境和经历（至少50字）' : (en ? 'Describe your background (min 50 chars)' : '성장환경과 경험을 소개해 주세요 (50자 이상)')}"></textarea>
          <div class="form-char-count"><span id="cc-growth">0</span>/500</div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '学校生活' : (en ? 'School Life' : '학교생활')} <span class="required">*</span></label>
          <textarea class="form-control form-textarea" id="ap-essay-school" placeholder="${zh ? '请描述您的学校生活经验（至少50字）' : (en ? 'Describe school experience (min 50 chars)' : '학교생활 경험을 작성해 주세요 (50자 이상)')}"></textarea>
          <div class="form-char-count"><span id="cc-school">0</span>/500</div>
        </div>
        <div class="form-group">
          <label class="form-label">${zh ? '志愿动机' : (en ? 'Application Motive' : '지원동기')} <span class="required">*</span></label>
          <textarea class="form-control form-textarea" id="ap-essay-why" placeholder="${zh ? '为什么选择光州大学？（至少50字）' : (en ? 'Why Gwangju University? (min 50 chars)' : '광주대학교를 선택한 이유를 적어주세요 (50자 이상)')}"></textarea>
          <div class="form-char-count"><span id="cc-why">0</span>/500</div>
        </div>

        <div class="form-note">
          ${zh ? '<strong>写作 TIP:</strong><ul><li>请认真填写，审核时会作为重要参考依据</li><li>可以使用母语填写</li><li>每项至少50字以上</li><li>内容要具体和真实</li></ul>'
            : (en ? '<strong>Writing TIP:</strong><ul><li>This is an important review criteria</li><li>Write in your native language</li><li>Min. 50 characters per field</li><li>Be specific and honest</li></ul>'
            : '<strong>작성 TIP:</strong><ul><li>심사 시 중요한 참고자료로 활용됩니다</li><li>모국어로 작성 가능합니다</li><li>각 항목 50자 이상 권장</li><li>내용은 구체적이고 진실되게 작성해 주세요</li></ul>')}
        </div>
      </div>

      <!-- ===== STEP 6: 최종확인 ===== -->
      <div class="apply-step" data-step="5">
        <div class="form-section-title">${zh ? '申请信息确认' : (en ? 'Application Review' : '신청정보 확인')}</div>
        <div id="ap-review-content"></div>

        <div class="form-section-title" style="margin-top:20px;">${zh ? '同意事项' : (en ? 'Agreements' : '동의사항')}</div>
        <label class="form-checkbox"><input type="checkbox" id="ap-agree1"> ${zh ? '我确认所有填写信息属实' : (en ? 'I confirm all info is accurate' : '기재한 모든 정보가 사실임을 확인합니다')}</label>
        <label class="form-checkbox"><input type="checkbox" id="ap-agree2"> ${zh ? '同意收集和使用个人信息' : (en ? 'I agree to data collection & use' : '개인정보 수집 및 이용에 동의합니다')}</label>
        <label class="form-checkbox"><input type="checkbox" id="ap-agree3"> ${zh ? '如有虚假信息，同意取消录取资格' : (en ? 'False info may result in revocation' : '허위 기재 시 입학 취소에 동의합니다')}</label>

        <!-- 서명 캔버스 -->
        <div class="form-section-title" style="margin-top:20px;">${zh ? '签名确认' : (en ? 'Signature' : '서명 확인')}</div>
        <div class="signature-box">
          <canvas id="ap-signature" width="320" height="150"></canvas>
          <div class="signature-actions">
            <span class="signature-hint">${zh ? '请在上方区域签名' : (en ? 'Sign in the area above' : '위 영역에 서명해 주세요')}</span>
            <button type="button" class="signature-clear" onclick="clearSignature()">${zh ? '清除签名' : (en ? 'Clear' : '서명 삭제')}</button>
          </div>
        </div>

        <div class="form-note" style="margin-top:12px;">
          ${zh ? '<strong>提交前确认事项:</strong><ul><li>所有信息属实</li><li>所有条款已阅读并同意</li><li>提交后无法修改</li></ul>'
            : (en ? '<strong>Before submitting:</strong><ul><li>All information is accurate</li><li>All terms read and agreed</li><li>Cannot modify after submission</li></ul>'
            : '<strong>제출 전 확인 사항:</strong><ul><li>모든 정보는 사실입니다</li><li>모든 약관을 읽고 동의했습니다</li><li>제출 후에는 수정할 수 없습니다</li></ul>')}
        </div>

        <div class="form-section-title" style="margin-top:20px;">${zh ? '所需材料' : (en ? 'Required Documents' : '서류제출')}</div>
        <div class="form-note">
          ${zh ? '<ul><li>✅ 护照复印件 (有效期6个月以上)</li><li>✅ 最终学历证明 + 成绩证明</li><li>✅ 存款证明 (约2万美元以上)</li></ul>'
            : (en ? '<ul><li>✅ Passport copy (valid 6+ months)</li><li>✅ Diploma + Transcript</li><li>✅ Bank statement (~$20,000+)</li></ul>'
            : '<ul><li>✅ 여권 사본 (유효기간 6개월 이상)</li><li>✅ 최종학력 증명서 + 성적증명서</li><li>✅ 은행 잔고증명서 (약 $20,000 이상)</li></ul>')}
        </div>

        <div class="form-group">
          <label class="form-label">${zh ? '自由备注' : (en ? 'Additional Notes' : '자유메모')}</label>
          <textarea class="form-control" id="ap-msg" placeholder="${zh ? '补充说明（选填）' : (en ? 'Optional notes' : '추가 전달 사항 (선택)')}"></textarea>
          <div class="form-char-count"><span id="cc-msg">0</span>/1000</div>
        </div>

        <div class="form-note">
          ${zh ? '※ 个人信息仅用于入学咨询，不会用于其他目的。' :
            (en ? '※ Your information will only be used for admission consultation.' :
            '※ 입력하신 개인정보는 입학 상담 목적으로만 사용됩니다.')}
        </div>
      </div>

    </div><!-- /apply-form-wrap -->

    <!-- Navigation Buttons -->
    <div class="apply-nav" id="apply-nav">
      <button type="button" class="apply-nav-btn apply-nav-prev" id="ap-prev" onclick="applyStep(-1)" style="visibility:hidden;">
        ${zh ? '上一步' : (en ? 'Previous' : '이전')}
      </button>
      <button type="button" class="apply-nav-btn apply-nav-next" id="ap-next" onclick="applyStep(1)">
        ${zh ? '下一步' : (en ? 'Next' : '다음')}
      </button>
    </div>

    <!-- 보존 버튼 -->
    <div class="apply-save-hint" id="apply-save-hint">
      <button type="button" class="apply-save-btn" onclick="saveApplyDraft()"><i class="fas fa-save"></i> ${zh ? '保存' : (en ? 'Save' : '보존')}</button>
    </div>

    <div class="apply-success" id="apply-success" style="display:none;">
      <div class="check-icon"><i class="fas fa-check-circle"></i></div>
      <h3>${t('successTitle')}</h3>
      <p>${t('successMsg').replace(/\\n/g, '<br>')}</p>
      <div style="margin-top:24px;">
        <div class="bottom-cta" onclick="goBack()" style="margin:0;">
          <i class="fas fa-home"></i>
          <span>${zh ? '返回首页' : (en ? 'Back to Home' : '홈으로 돌아가기')}</span>
        </div>
      </div>
    </div>
  `;

  window._applyColleges = colleges;
  window._applyStep = 0;
  window._applyStepLabels = stepLabels;

  // 가족 구성원 1명 자동 추가
  addFamilyRow();

  // 글자수 카운터 바인딩
  ['motive','major','plan','activity','growth','school','why','msg'].forEach(id => {
    const el = document.getElementById('ap-essay-' + id) || document.getElementById('ap-' + id);
    if (el) el.addEventListener('input', () => {
      const cc = document.getElementById('cc-' + id);
      if (cc) cc.textContent = el.value.length;
    });
  });
}

// ==================== 실시간 환율 ====================
let exchangeRates = { CNY: null, USD: null, lastUpdate: null };

async function fetchExchangeRates() {
  // 캐시 확인 (1시간 유효)
  const cached = localStorage.getItem('gju_exchange_rates');
  if (cached) {
    const parsed = JSON.parse(cached);
    if (parsed.lastUpdate && (Date.now() - parsed.lastUpdate) < 3600000) {
      exchangeRates = parsed;
      return;
    }
  }

  try {
    // 한국은행 기준 환율 API (무료) — KRW 기준
    const res = await fetch('https://open.er-api.com/v6/latest/KRW');
    if (res.ok) {
      const data = await res.json();
      if (data.rates) {
        exchangeRates.CNY = data.rates.CNY;
        exchangeRates.USD = data.rates.USD;
        exchangeRates.lastUpdate = Date.now();
        localStorage.setItem('gju_exchange_rates', JSON.stringify(exchangeRates));
      }
    }
  } catch (e) {
    console.warn('Exchange rate fetch failed, using fallback:', e);
  }

  // Fallback (API 실패 시)
  if (!exchangeRates.CNY) exchangeRates.CNY = 0.0052;
  if (!exchangeRates.USD) exchangeRates.USD = 0.00072;
}

// KRW 만원 → 외화 변환 (만원 단위 입력)
function convertFromManwon(manwon) {
  const krw = manwon * 10000;
  if (currentLang === 'zh') {
    return { amount: Math.round(krw * exchangeRates.CNY), symbol: '¥', code: 'RMB' };
  } else if (currentLang === 'en') {
    return { amount: Math.round(krw * exchangeRates.USD), symbol: '$', code: 'USD' };
  }
  return null;
}

// 금액 포맷팅 (KRW + 외화)
function formatCost(manwon) {
  const krwStr = `${manwon.toLocaleString()}만원 (₩${(manwon * 10000).toLocaleString()} KRW)`;
  const foreign = convertFromManwon(manwon);
  if (foreign && currentLang !== 'ko') {
    return `${krwStr}<br><span class="foreign-currency">${foreign.symbol}${foreign.amount.toLocaleString()} ${foreign.code}</span>`;
  }
  return krwStr;
}

// 간단 포맷 (외화만)
function formatForeignOnly(manwon) {
  const foreign = convertFromManwon(manwon);
  if (foreign && currentLang !== 'ko') {
    return `≈ ${foreign.symbol}${foreign.amount.toLocaleString()} ${foreign.code}`;
  }
  return '';
}

// ==================== Supabase 설정 ====================
const SUPABASE_URL = 'https://yxxsqqhrjgbdpjodoqrl.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_N7ZiRFoPcKXdnuSVvetd3g_0HQpn7zO';
let supabaseClient = null;

function getSupabase() {
  if (!supabaseClient && window.supabase) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return supabaseClient;
}

async function submitApply(event) {
  event.preventDefault();

  const btn = document.getElementById('ap-submit-btn');
  btn.disabled = true;
  btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${currentLang === 'zh' ? '提交中...' : (currentLang === 'en' ? 'Submitting...' : '제출 중...')}`;

  const data = {
    name: document.getElementById('ap-name').value.trim(),
    nationality: document.getElementById('ap-nat').value.trim(),
    email: document.getElementById('ap-email').value.trim(),
    phone_wechat: document.getElementById('ap-phone').value.trim(),
    topik_level: parseInt(document.getElementById('ap-topik').value) || 0,
    desired_major: document.getElementById('ap-major').value.trim(),
    admission_type: document.getElementById('ap-type').value,
    admission_term: document.getElementById('ap-term').value,
    message: document.getElementById('ap-msg').value.trim(),
    language: currentLang,
    status: '접수'
  };

  try {
    const sb = getSupabase();
    if (sb) {
      // Supabase 연동
      const { error } = await sb.from('applications').insert([data]);
      if (error) throw error;
    } else {
      // Supabase 미설정 시 로컬 스토리지에 임시 저장
      const saved = JSON.parse(localStorage.getItem('gju_applications') || '[]');
      saved.push({ ...data, id: Date.now(), created_at: new Date().toISOString() });
      localStorage.setItem('gju_applications', JSON.stringify(saved));
    }

    document.getElementById('apply-form-wrap').style.display = 'none';
    const successEl = document.getElementById('apply-success');
    successEl.style.display = 'block';
  } catch (e) {
    console.error('Submit error:', e);
    btn.disabled = false;
    btn.innerHTML = `<i class="fas fa-paper-plane"></i> ${t('submitBtn')}`;
    showToast(currentLang === 'zh' ? '提交失败，请重试。' : (currentLang === 'en' ? 'Submission failed. Please try again.' : '제출 실패. 다시 시도해주세요.'));
  }
}

// ==================== Utilities ====================
function openVideoLink(url) {
  window.open(url, '_blank');
}

// ==================== Private Question (비밀 질문) ====================
async function submitPrivateQuestion() {
  const nickname = document.getElementById('sq-nickname')?.value.trim();
  const password = document.getElementById('sq-password')?.value;
  const question = document.getElementById('sq-question')?.value.trim();
  const zh = currentLang === 'zh', en = currentLang === 'en';

  if (!nickname || !password || !question) {
    showToast(zh ? '请填写所有字段' : (en ? 'Please fill all fields' : '모든 항목을 입력해주세요'));
    return;
  }

  try {
    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb.from('student_questions').insert([{
        nickname, password_hash: password, question, language: currentLang
      }]).select('id');
      if (error) throw error;
      const qId = data?.[0]?.id || 'SAVED';
      showToast(zh ? `已提交！编号: ${qId.substring(0,8)}` : (en ? `Submitted! ID: ${qId.substring(0,8)}` : `등록 완료! 번호: ${qId.substring(0,8)}`), 5000);
    } else {
      const saved = JSON.parse(localStorage.getItem('gju_questions') || '[]');
      const qId = Date.now().toString(36);
      saved.push({ id: qId, nickname, password, question, answer: null, created_at: new Date().toISOString() });
      localStorage.setItem('gju_questions', JSON.stringify(saved));
      showToast(zh ? `已提交！编号: ${qId}` : (en ? `Submitted! ID: ${qId}` : `등록 완료! 번호: ${qId}`), 5000);
    }
    document.getElementById('sq-nickname').value = '';
    document.getElementById('sq-password').value = '';
    document.getElementById('sq-question').value = '';
  } catch (e) {
    console.error(e);
    showToast(zh ? '提交失败' : (en ? 'Failed' : '등록 실패'));
  }
}

async function checkMyQuestion() {
  const qId = document.getElementById('sq-check-id')?.value.trim();
  const pw = document.getElementById('sq-check-pw')?.value;
  const result = document.getElementById('sq-check-result');
  const zh = currentLang === 'zh', en = currentLang === 'en';

  if (!qId || !pw || !result) return;

  try {
    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb.rpc('get_my_question', { q_id: qId, q_password: pw });
      if (error || !data?.length) {
        result.innerHTML = `<div style="padding:12px;background:#fff1f2;border-radius:8px;color:#be123c;font-size:13px;">${zh ? '未找到或密码错误' : (en ? 'Not found or wrong password' : '질문을 찾을 수 없거나 비밀번호가 틀립니다')}</div>`;
        return;
      }
      const q = data[0];
      result.innerHTML = `
        <div style="padding:12px;background:#f0fdf4;border-radius:8px;border:1px solid #bbf7d0;">
          <div style="font-size:12px;color:var(--text-light);margin-bottom:4px;">${zh ? '我的问题' : (en ? 'My Question' : '내 질문')}</div>
          <div style="font-size:14px;font-weight:600;margin-bottom:8px;">${q.question}</div>
          ${q.is_answered ? `
            <div style="font-size:12px;color:var(--text-light);margin-bottom:4px;">${zh ? '回复' : (en ? 'Reply' : '답변')}</div>
            <div style="font-size:14px;color:var(--success);font-weight:600;">${q.answer}</div>
            <div style="font-size:11px;color:var(--text-light);margin-top:4px;">— ${q.answered_by}</div>
          ` : `<div style="font-size:13px;color:var(--text-secondary);">${zh ? '⏳ 等待回复中...' : (en ? '⏳ Waiting for reply...' : '⏳ 답변 대기 중...')}</div>`}
        </div>`;
    } else {
      const saved = JSON.parse(localStorage.getItem('gju_questions') || '[]');
      const q = saved.find(s => s.id === qId && s.password === pw);
      if (!q) {
        result.innerHTML = `<div style="padding:12px;background:#fff1f2;border-radius:8px;color:#be123c;font-size:13px;">${zh ? '未找到或密码错误' : (en ? 'Not found or wrong password' : '질문을 찾을 수 없거나 비밀번호가 틀립니다')}</div>`;
        return;
      }
      result.innerHTML = `<div style="padding:12px;background:#f0fdf4;border-radius:8px;border:1px solid #bbf7d0;">
        <div style="font-size:14px;font-weight:600;">${q.question}</div>
        <div style="font-size:13px;color:var(--text-secondary);margin-top:6px;">${q.answer ? q.answer : (zh ? '⏳ 等待回复中...' : (en ? '⏳ Waiting...' : '⏳ 답변 대기 중...'))}</div>
      </div>`;
    }
  } catch (e) {
    console.error(e);
    result.innerHTML = `<div style="color:#be123c;font-size:13px;">Error</div>`;
  }
}

// ==================== Apply Multi-Step ====================
function applyStep(dir) {
  const steps = document.querySelectorAll('.apply-step');
  const bars = document.querySelectorAll('.apply-progress-bar');
  const total = steps.length;
  let cur = window._applyStep || 0;

  // 최종 제출 (next 범위 체크보다 먼저 실행해야 함 — 안 그러면 next>=total로 return)
  if (cur === total - 1 && dir === 1) {
    submitApplyWizard();
    return;
  }

  const next = cur + dir;
  if (next < 0 || next >= total) return;

  // 최종확인 단계 진입 시 리뷰 생성 + 서명 초기화
  if (next === total - 1) {
    buildApplyReview();
    setTimeout(initSignature, 100);
  }

  steps[cur].classList.remove('active');
  steps[next].classList.add('active');
  bars.forEach((b, i) => b.classList.toggle('active', i <= next));
  window._applyStep = next;

  // 버튼 상태
  const zh = currentLang === 'zh', en = currentLang === 'en';
  document.getElementById('ap-prev').style.visibility = next === 0 ? 'hidden' : 'visible';
  const nextBtn = document.getElementById('ap-next');
  if (next === total - 1) {
    nextBtn.innerHTML = `<i class="fas fa-paper-plane"></i> ${zh ? '提交申请' : (en ? 'Submit' : '신청서 제출하기')}`;
    nextBtn.classList.add('submit-mode');
  } else {
    nextBtn.textContent = zh ? '下一步' : (en ? 'Next' : '다음');
    nextBtn.classList.remove('submit-mode');
  }

  // 라벨 업데이트
  const label = document.getElementById('apply-step-label');
  if (label && window._applyStepLabels) label.textContent = window._applyStepLabels[next];

  // 스크롤 맨 위로
  const screenBody = document.getElementById('body-apply');
  if (screenBody) screenBody.scrollTop = 0;
}

function addFamilyRow() {
  const list = document.getElementById('ap-family-list');
  if (!list) return;
  const idx = list.children.length + 1;
  const zh = currentLang === 'zh', en = currentLang === 'en';
  const div = document.createElement('div');
  div.className = 'form-card';
  div.innerHTML = `
    <div class="form-card-title">${zh ? '家庭成员' : (en ? 'Family Member' : '가족구성원')} ${idx}
      ${idx > 1 ? `<button type="button" class="form-remove-btn" onclick="this.closest('.form-card').remove()"><i class="fas fa-times"></i></button>` : ''}
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">${zh ? '关系' : (en ? 'Relation' : '관계')} <span class="required">*</span></label>
        <select class="form-control fam-rel">
          <option value="">${zh ? '必选' : (en ? 'Required' : '필수')}</option>
          <option value="부">${zh ? '父亲' : (en ? 'Father' : '부')}</option>
          <option value="모">${zh ? '母亲' : (en ? 'Mother' : '모')}</option>
          <option value="형제">${zh ? '兄弟姐妹' : (en ? 'Sibling' : '형제자매')}</option>
          <option value="배우자">${zh ? '配偶' : (en ? 'Spouse' : '배우자')}</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">${zh ? '姓名' : (en ? 'Name' : '성명')} <span class="required">*</span></label>
        <input type="text" class="form-control fam-name" placeholder="${zh ? '姓名' : (en ? 'Name' : '성명')}">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">${zh ? '出生日期' : (en ? 'DOB' : '생년월일')} <span class="required">*</span></label>
        <input type="date" class="form-control fam-dob">
      </div>
      <div class="form-group">
        <label class="form-label">${zh ? '学历' : (en ? 'Education' : '학력')} <span class="required">*</span></label>
        <select class="form-control fam-edu">
          <option value="">${zh ? '必选' : (en ? 'Required' : '필수')}</option>
          <option value="고졸">${zh ? '高中' : (en ? 'High School' : '고졸')}</option>
          <option value="대졸">${zh ? '大学' : (en ? 'Bachelor' : '대졸')}</option>
          <option value="대학원">${zh ? '研究生' : (en ? 'Graduate' : '대학원')}</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">${zh ? '职业' : (en ? 'Occupation' : '직업')} <span class="required">*</span></label>
        <input type="text" class="form-control fam-job" placeholder="${zh ? '职业' : (en ? 'Occupation' : '직업')}">
      </div>
      <div class="form-group">
        <label class="form-label">${zh ? '联系电话' : (en ? 'Phone' : '연락처')} <span class="required">*</span></label>
        <input type="text" class="form-control fam-phone" placeholder="${zh ? '联系电话' : (en ? 'Phone' : '연락처')}">
      </div>
    </div>
  `;
  list.appendChild(div);
}

function addUnivRow() {
  const list = document.getElementById('ap-univ-list');
  if (!list) return;
  // 첫 추가 시 placeholder 제거
  const placeholder = list.querySelector('.form-note');
  if (placeholder) placeholder.remove();
  const idx = list.querySelectorAll('.form-card').length + 1;
  const zh = currentLang === 'zh', en = currentLang === 'en';
  const div = document.createElement('div');
  div.className = 'form-card';
  div.innerHTML = `
    <div class="form-card-title">${zh ? '大学' : (en ? 'University' : '대학교')} ${idx}
      <button type="button" class="form-remove-btn" onclick="this.closest('.form-card').remove()"><i class="fas fa-times"></i></button>
    </div>
    <div class="form-group">
      <label class="form-label">${zh ? '学校名称' : (en ? 'University Name' : '학교명')}</label>
      <input type="text" class="form-control univ-name" placeholder="${zh ? '学校名称' : (en ? 'University name' : '학교명')}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">${zh ? '专业' : (en ? 'Major' : '전공')}</label>
        <input type="text" class="form-control univ-major" placeholder="${zh ? '专业' : (en ? 'Major' : '전공')}">
      </div>
      <div class="form-group">
        <label class="form-label">${zh ? '毕业状态' : (en ? 'Status' : '졸업구분')}</label>
        <select class="form-control univ-status">
          <option value="재학">${zh ? '在读' : (en ? 'Enrolled' : '재학')}</option>
          <option value="졸업">${zh ? '毕业' : (en ? 'Graduated' : '졸업')}</option>
          <option value="중퇴">${zh ? '退学' : (en ? 'Dropped' : '중퇴')}</option>
        </select>
      </div>
    </div>
  `;
  list.appendChild(div);
}

function buildApplyReview() {
  const el = document.getElementById('ap-review-content');
  if (!el) return;
  const zh = currentLang === 'zh', en = currentLang === 'en';
  const v = id => (document.getElementById(id)?.value || '').trim() || '-';
  const T = (z,e,k) => zh ? z : (en ? e : k);
  // 한국어 고정값 → 다국어 변환
  const trMap = {
    '신입학': T('新入学','Freshman','신입학'), '편입학': T('转学','Transfer','편입학'),
    '교환학생': T('交换生','Exchange','교환학생'), '기타': T('其他','Other','기타'),
    '어학연수': T('语言研修','Language','어학연수'), '학사': T('学士','Bachelor','학사'),
    '석사': T('硕士','Master','석사'), '박사': T('博士','Ph.D.','박사'),
    '남성': T('男','Male','남성'), '여성': T('女','Female','여성'),
    '졸업': T('已毕业','Graduated','졸업'), '졸업예정': T('预计毕业','Expected','졸업예정'),
    'GU-TOPIK': 'GU-TOPIK',
  };
  const tr = val => trMap[val] || val;
  const vt = id => tr(v(id));
  const sections = [
    { title: T('入学信息','Admission','입학정보'), items: [
      [T('年度','Year','입학년도'), v('ap-year')],
      [T('学期','Semester','학기'), v('ap-term')],
      [T('类型','Type','입학구분'), vt('ap-type')],
      [T('学位','Degree','학위과정'), vt('ap-degree')],
      [T('学科','Dept','지원학과'), v('ap-major')],
    ]},
    { title: T('个人信息','Personal','인적사항'), items: [
      [T('姓名','Name','성명'), v('ap-name')],
      [T('英文名','EN Name','영문명'), v('ap-name-en')],
      [T('性别','Gender','성별'), vt('ap-gender')],
      [T('出生','DOB','생년월일'), v('ap-dob')],
      [T('国籍','Nationality','국적'), v('ap-nat')],
      [T('护照','Passport','여권번호'), v('ap-passport')],
      [T('电话','Phone','전화번호'), v('ap-phone')],
      [T('邮件','Email','이메일'), v('ap-email')],
      [T('地址','Address','주소'), v('ap-address')],
    ]},
    { title: T('学历','Education','학력'), items: [
      [T('高中','High School','고등학교'), v('ap-hs-name')],
      [T('毕业','Status','졸업구분'), vt('ap-hs-grad')],
      [T('韩语','Korean','한국어능력'), vt('ap-topik')],
    ]},
    { title: T('担保人','Guarantor','재정보증인'), items: [
      [T('姓名','Name','성명'), v('ap-guar-name')],
      [T('关系','Relation','관계'), v('ap-guar-rel')],
      [T('职业','Job','직업'), v('ap-guar-job')],
      [T('收入','Income','연소득'), v('ap-guar-income')],
      [T('电话','Phone','전화번호'), v('ap-guar-phone')],
    ]},
  ];
  el.innerHTML = sections.map(s => `
    <div class="review-section">
      <div class="review-title">${s.title}</div>
      ${s.items.map(([k,val]) => `<div class="review-row"><span class="review-key">${k}</span><span class="review-val">${val}</span></div>`).join('')}
    </div>
  `).join('');
}

function saveApplyDraft() {
  const zh = currentLang === 'zh', en = currentLang === 'en';
  const inputs = document.querySelectorAll('#apply-form-wrap input, #apply-form-wrap select, #apply-form-wrap textarea');
  const draft = {};
  inputs.forEach(el => { if (el.id) draft[el.id] = el.value; });
  localStorage.setItem('gju_apply_draft', JSON.stringify(draft));
  showToast(zh ? '已保存草稿' : (en ? 'Draft saved' : '임시 저장되었습니다'));
}

async function submitApplyWizard() {
  const zh = currentLang === 'zh', en = currentLang === 'en';
  // 동의 체크
  if (!document.getElementById('ap-agree1')?.checked || !document.getElementById('ap-agree2')?.checked || !document.getElementById('ap-agree3')?.checked) {
    showToast(zh ? '请同意所有条款' : (en ? 'Please agree to all terms' : '모든 동의사항에 체크해주세요'));
    return;
  }
  // 서명 체크
  if (!sigHasData) {
    showToast(zh ? '请签名' : (en ? 'Please sign' : '서명을 해주세요'));
    return;
  }

  const nextBtn = document.getElementById('ap-next');
  nextBtn.disabled = true;
  nextBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${zh ? '提交中...' : (en ? 'Submitting...' : '제출 중...')}`;

  const data = {
    name: document.getElementById('ap-name')?.value?.trim(),
    name_en: document.getElementById('ap-name-en')?.value?.trim(),
    nationality: document.getElementById('ap-nat')?.value?.trim(),
    email: document.getElementById('ap-email')?.value?.trim(),
    phone_wechat: document.getElementById('ap-phone')?.value?.trim(),
    address: document.getElementById('ap-address')?.value?.trim(),
    topik_level: parseInt((document.getElementById('ap-topik')?.value || '').replace(/[^0-9]/g, ''), 10) || 0,
    desired_major: document.getElementById('ap-major')?.value?.trim(),
    admission_type: document.getElementById('ap-type')?.value,
    admission_term: document.getElementById('ap-term')?.value,
    message: document.getElementById('ap-msg')?.value?.trim(),
    language: currentLang,
    status: '접수'
  };

  try {
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.from('applications').insert([data]);
      if (error) throw error;
    } else {
      const saved = JSON.parse(localStorage.getItem('gju_applications') || '[]');
      saved.push({ ...data, id: Date.now(), created_at: new Date().toISOString() });
      localStorage.setItem('gju_applications', JSON.stringify(saved));
    }
    localStorage.removeItem('gju_apply_draft');
    document.getElementById('apply-form-wrap').style.display = 'none';
    document.getElementById('apply-nav').style.display = 'none';
    document.getElementById('apply-progress').style.display = 'none';
    document.getElementById('apply-step-label').style.display = 'none';
    document.getElementById('apply-save-hint').style.display = 'none';
    document.getElementById('apply-success').style.display = 'block';
  } catch (e) {
    console.error('Submit error:', e);
    nextBtn.disabled = false;
    nextBtn.innerHTML = `<i class="fas fa-paper-plane"></i> ${zh ? '提交申请' : (en ? 'Submit' : '신청서 제출하기')}`;
    showToast(zh ? '提交失败，请重试' : (en ? 'Failed. Try again.' : '제출 실패. 다시 시도해주세요.'));
  }
}

// ==================== Signature Canvas ====================
let sigCanvas, sigCtx, sigDrawing = false, sigHasData = false;

function initSignature() {
  sigCanvas = document.getElementById('ap-signature');
  if (!sigCanvas) return;
  sigCtx = sigCanvas.getContext('2d');
  // 캔버스 크기를 부모에 맞춤
  const rect = sigCanvas.parentElement.getBoundingClientRect();
  sigCanvas.width = Math.floor(rect.width - 4);
  sigCanvas.height = 150;
  sigCtx.strokeStyle = '#1e3a5f';
  sigCtx.lineWidth = 2.5;
  sigCtx.lineCap = 'round';
  sigCtx.lineJoin = 'round';

  const getPos = (e) => {
    const r = sigCanvas.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: t.clientX - r.left, y: t.clientY - r.top };
  };
  const start = (e) => { e.preventDefault(); sigDrawing = true; const p = getPos(e); sigCtx.beginPath(); sigCtx.moveTo(p.x, p.y); };
  const move = (e) => { if (!sigDrawing) return; e.preventDefault(); const p = getPos(e); sigCtx.lineTo(p.x, p.y); sigCtx.stroke(); sigHasData = true; };
  const end = () => { sigDrawing = false; };

  sigCanvas.addEventListener('mousedown', start);
  sigCanvas.addEventListener('mousemove', move);
  sigCanvas.addEventListener('mouseup', end);
  sigCanvas.addEventListener('mouseleave', end);
  sigCanvas.addEventListener('touchstart', start, { passive: false });
  sigCanvas.addEventListener('touchmove', move, { passive: false });
  sigCanvas.addEventListener('touchend', end);
}

function clearSignature() {
  if (!sigCanvas || !sigCtx) return;
  sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
  sigHasData = false;
}

// ==================== Form Helpers ====================
function toggleFormBtn(btn) {
  const group = btn.parentElement;
  group.querySelectorAll('.form-toggle-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  // hidden input 업데이트
  const hidden = group.nextElementSibling;
  if (hidden && hidden.type === 'hidden') {
    hidden.value = btn.dataset.value;
  }
}

function updateDeptOptions() {
  const collegeIdx = document.getElementById('ap-college').value;
  const majorSelect = document.getElementById('ap-major');
  const L = currentLang;
  const zh = L === 'zh', en = L === 'en';

  if (!collegeIdx && collegeIdx !== 0) {
    majorSelect.innerHTML = `<option value="">${zh ? '请选择学科' : (en ? 'Select department' : '학과를 선택하세요')}</option>`;
    return;
  }

  const colleges = window._applyColleges;
  if (!colleges || !colleges[collegeIdx]) return;

  const depts = colleges[collegeIdx].depts;
  majorSelect.innerHTML = `<option value="">${zh ? '请选择学科' : (en ? 'Select department' : '학과를 선택하세요')}</option>` +
    depts.map(d => `<option value="${d}">${d}</option>`).join('');
}

function switchVideo(el, videoId, title) {
  // 메인 플레이어 교체
  const container = document.querySelector('#body-dept-detail .video-container');
  if (container && videoId) {
    container.innerHTML = `<iframe src="https://www.youtube.com/embed/${videoId}?rel=0&autoplay=1"
      frameborder="0" allowfullscreen
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      title="${title}"></iframe>`;
  }
  // 현재 제목 업데이트
  const titleEl = document.querySelector('#body-dept-detail .video-current-title');
  if (titleEl) titleEl.innerHTML = `<i class="fas fa-play-circle"></i> ${title}`;
  // active 상태 변경
  document.querySelectorAll('.video-list-item').forEach(item => item.classList.remove('active'));
  el.classList.add('active');
}

function showToast(msg, duration = 3000) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// ==================== PC Landing 로직 ====================
let isPcMode = false;
let pcNoticeIndex = 0;

function initPcLanding() {
  isPcMode = window.innerWidth > 768;
  if (!isPcMode) return;

  // PC 공지사항 롤링 (모바일 공지와 동기화)
  const pcTrack = document.getElementById('pc-notice-track');
  if (pcTrack) {
    const slides = document.querySelectorAll('#notice-track .notice-slide');
    if (slides.length > 0) {
      pcTrack.textContent = slides[0].textContent;
      setInterval(() => {
        pcNoticeIndex = (pcNoticeIndex + 1) % slides.length;
        pcTrack.style.opacity = '0';
        setTimeout(() => {
          pcTrack.textContent = slides[pcNoticeIndex].textContent;
          pcTrack.style.opacity = '1';
        }, 300);
      }, 4000);
    }
  }

  // PC lang 버튼도 바인딩
  document.querySelectorAll('.pc-lang .lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setLanguage(btn.dataset.lang);
      // PC의 i18n도 업데이트
      document.querySelectorAll('#pc-landing [data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const val = t(key);
        if (val) el.innerHTML = val.replace(/\\n/g, '<br>').replace(/\n/g, '<br>');
      });
      // PC lang 버튼 active 상태
      document.querySelectorAll('.pc-lang .lang-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.lang === btn.dataset.lang);
      });
    });
  });

  // ESC 키로 모바일 오버레이 닫기
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileFrame();
  });
}

function pcOpenMobile(screenId) {
  // PC에서도 팝업 없이 모바일 웹으로 직접 이동
  const pcLanding = document.getElementById('pc-landing');
  const appWrapper = document.getElementById('app-wrapper');
  if (pcLanding) pcLanding.style.display = 'none';
  if (appWrapper) {
    appWrapper.style.display = 'flex';
    appWrapper.classList.add('pc-fullscreen');
  }
  // 해당 스크린 열기
  if (screenId !== 'screen-home') {
    setTimeout(() => openScreen(screenId), 50);
  }
}

function closeMobileFrame() {
  const overlay = document.getElementById('mobile-overlay');
  const appWrapper = document.getElementById('app-wrapper');

  if (!overlay) return;

  overlay.classList.remove('active');
  setTimeout(() => {
    overlay.style.display = 'none';
    // app-wrapper를 원래 위치(body)로 복원
    if (appWrapper) {
      document.body.appendChild(appWrapper);
      appWrapper.classList.remove('in-overlay');
      appWrapper.style.display = '';

      // 모든 화면 초기화 → 홈으로
      screenHistory = [];
      document.querySelectorAll('.screen').forEach(s => {
        s.classList.remove('active', 'slide-in', 'slide-out');
        s.style.display = 'none';
        s.style.transform = '';
      });
      const home = document.getElementById('screen-home');
      if (home) {
        home.classList.add('active');
        home.style.display = 'flex';
      }
    }
  }, 350);
}

function closeMobileOverlay(event) {
  // 오버레이 배경 클릭 시만 닫기 (폰 프레임 안쪽 클릭은 무시)
  if (event.target === event.currentTarget) {
    closeMobileFrame();
  }
}

// ==================== 기숙사 이미지 갤러리 ====================
const dormGalleryState = {};

function slideDormGallery(id, dir) {
  const gallery = document.getElementById('gallery-' + id);
  if (!gallery) return;
  const slides = gallery.querySelectorAll('.dorm-gallery-slide');
  const dots = gallery.querySelectorAll('.dorm-dot');
  const total = slides.length;
  if (!dormGalleryState[id]) dormGalleryState[id] = 0;
  dormGalleryState[id] = (dormGalleryState[id] + dir + total) % total;
  updateDormGallery(id, slides, dots);
}

function goToDormSlide(id, idx) {
  const gallery = document.getElementById('gallery-' + id);
  if (!gallery) return;
  const slides = gallery.querySelectorAll('.dorm-gallery-slide');
  const dots = gallery.querySelectorAll('.dorm-dot');
  dormGalleryState[id] = idx;
  updateDormGallery(id, slides, dots);
  // 갤러리가 화면에 보이도록 스크롤
  // 갤러리 상단에 맞추되 위에 약간 여백
  const parent = gallery.closest('.section-block');
  if (parent) {
    parent.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    gallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function updateDormGallery(id, slides, dots) {
  const idx = dormGalleryState[id] || 0;
  slides.forEach((s, i) => s.classList.toggle('active', i === idx));
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
}
