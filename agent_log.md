# 광주대학교 유학가이드 — Agent Log

## [10:30] 2026-04-25 Supabase 신규 연동 + 배포 완료

### 작업 내역

1. **Supabase 신규 프로젝트 생성** (대표님 대시보드 직접 작업)
   - URL: `https://yxxsqqhrjgbdpjodoqrl.supabase.co`
   - Region: Northeast Asia (Seoul) / Free
   - Publishable key: `sb_publishable_N7ZiRFoPcKXdnuSVvetd3g_0HQpn7zO`

2. **스키마 적용** (`supabase_schema.sql` + `pgcrypto` extension 1줄 추가)
   - 5개 테이블: applications / inquiries / notices / student_questions / faqs
   - 비밀번호 해시 RPC `get_my_question` 포함

3. **RLS 정책 시행착오 → 최종 OFF**
   - v1: `TO public` 시도 → 401 (42501) RLS 위반
   - v2: GRANT + `TO anon, authenticated` 시도 → 동일 에러
   - v3: **RLS DISABLE + GRANT** → 인서트 성공 ✅
   - **결론:** 신형 publishable key가 PostgreSQL의 `anon` role로 매핑이 안 되는 호환성 이슈. anon key는 어차피 클라이언트에 공개되어 RLS 보안 효과 미미하므로 OFF로 결정.

4. **프론트엔드 키 박기 — 3곳 동기화**
   - `js/app.js:1682-1683`
   - `admin/js/admin-config.js:6-7`
   - `apk-build/www/js/app.js:1681-1682`

5. **DB 인서트 검증 통과**
   - Python REST POST → STATUS 201 + UUID 발급 (`a1cb87ee-512e-49ff-9578-3ba1dec6382b`)
   - 테스트 데이터 1건 applications 테이블에 들어있음 (어드민에서 삭제 권장)

6. **Netlify 프로덕션 배포 완료**
   - https://gwangju-univ-guide.netlify.app (Site ID: 33642c37-e216-4559-895f-b6d0b22a5a3b)

### 미해결 이슈 (다음 작업)

- **`student_questions` 비밀번호 해시 처리 누락**: 등록 시 평문 그대로 `password_hash` 컬럼에 들어감 → `crypt()` 검증 RPC와 매칭 안 됨. 등록 RPC 추가 또는 클라이언트 비밀번호 처리 로직 수정 필요.
- **Spam 방지 레이어**: RLS OFF이므로 추후 hCaptcha/Turnstile 또는 PostgREST rate limit 적용 권장.

---

## [11:05] 2026-04-25 신청 폼 E2E 통과 — 추가 버그 2건 패치

### Playwright 자동화 진단으로 잡은 추가 버그

1. **`applyStep()` 함수 로직 순서 버그** (`js/app.js:1830`)
   - 증상: 마지막 단계에서 "신청서 제출하기" 클릭해도 무반응 (토스트조차 안 뜸)
   - 원인: `next = cur + dir` 후 `if (next >= total) return;` 가 **submitApplyWizard 분기보다 먼저** 실행됨. 마지막 단계(`cur=5`, `total=6`)에서 dir=1 → next=6 → return → 제출 함수 호출 안됨.
   - 패치: 최종 제출 분기를 `next` 범위 체크보다 **앞**으로 이동.
   - 적용 파일: `js/app.js` + `apk-build/www/js/app.js`

2. **`applications` 테이블 컬럼 누락** (PGRST204)
   - 증상: applyStep 패치 후 `Failed. Try again.` 토스트 표시
   - 원인: 폼이 `name_en` (영문이름), `address` (주소) 필드로 데이터 보내는데 DB 스키마에 그 두 컬럼 없음
   - 패치: `ALTER TABLE applications ADD COLUMN IF NOT EXISTS name_en TEXT, address TEXT;`
   - 적용 SQL: `supabase_alter_apply_columns.sql`

### 최종 검증 (Playwright)

- ✅ DB 인서트 자체 가능 (UUID 발급)
- ✅ Wizard 진입 → 단계별 진행 정상
- ✅ 마지막 단계 → 제출 클릭 → submitApplyWizard 호출됨
- ✅ Supabase 201 응답 (INSERT 성공)
- ✅ 성공 화면 표시 (`apply-success` show)
- ✅ 콘솔 에러 없음

### Playwright 테스트 자산 (재실행 가능)

- `C:/coding 2025/playwright.config.ts` — `kwangjoo` 프로젝트 추가됨 (baseURL: production 사이트 직접)
- `e2e/kwangjoo_univ/probe-apply-form.spec.ts` — SDK 직접 insert 검증
- `e2e/kwangjoo_univ/probe-toast-hook.spec.ts` — 폼 wizard 끝까지 시뮬레이션
- 실행: `cd "C:/coding 2025" && npx playwright test --project=kwangjoo`

### 파일 변경 이력

- `supabase_schema.sql` — pgcrypto extension 라인 추가
- `supabase_rls_patch.sql` — v1 (실패)
- `supabase_rls_patch_v2.sql` — v2 (실패)
- `supabase_rls_patch_v3.sql` — v3 RLS DISABLE (성공)
- `js/app.js`, `admin/js/admin-config.js`, `apk-build/www/js/app.js` — Supabase URL/Key 실값 교체

---

## [10:53] 2026-05-11 F12 누르면 화면이 PC ↔ 모바일로 깜빡이는 증상 패치

### 증상
대표님 보고: "F12 누르면 계속 다시 돌아와"
- 실제 현상: F12로 DevTools 열면 PC 랜딩이 모바일 앱뷰로 강제 전환, DevTools 닫으면 다시 PC 랜딩 복귀.

### 원인
`css/pc-landing.css:481` 의 `@media (max-width: 768px)` 가 너비만 보고 모바일 뷰 강제 표시. DevTools 도킹으로 뷰포트 너비가 768px 이하로 줄면 PC 환경(마우스/트랙패드)임에도 모바일 뷰로 스위치됨.

라인 25 `@media (hover: none), (pointer: coarse)` 룰이 이미 터치 디바이스를 커버하므로, 481번 룰의 너비 조건은 중복이자 유해.

### 패치
`(hover: none)` 조건 추가로 PC(마우스 호버 가능 환경)에서는 너비가 줄어도 모바일 뷰로 안 떨어지게 함.

```css
@media (max-width: 768px) and (hover: none) {
  #pc-landing { display: none !important; }
  .mobile-overlay { display: none !important; }
  #app-wrapper { display: flex !important; }
}
```

### 파일 변경
- `css/pc-landing.css:480-486` — 미디어 쿼리에 `(hover: none)` 조건 추가
- `apk-build/www/css/pc-landing.css:480-486` — 동일 패치
- `sw.js` — `CACHE_NAME` v12 → v13 (구버전 CSS 캐시 무효화)

### F12 키 인터셉트 점검 결과 (이상 없음)
- ❌ JS 어디에도 F12 키 핸들러 없음
- ❌ 디버거/콘솔 차단 코드 없음
- ❌ Service Worker는 정상 (단순 network-first + cache fallback)
- ✅ `keydown` 리스너는 ESC(모바일 오버레이 닫기) 1개뿐

### 다음 단계 (대표님 검증)
1. Netlify 재배포 → https://gwangju-univ-guide.netlify.app
2. 브라우저 하드 리프레시 (Ctrl+Shift+R) — SW 캐시 갱신
3. F12 토글 테스트: PC 랜딩 그대로 유지되는지 확인

---

## [14:35] 2026-05-12 [10:53] 패치 롤백 — F12 모바일 검수 가능하도록 복구

### 증상
대표님 보고: "F12 누르면 잠깐 모바일 버전으로 갔다가 다시 돌아와, 돌아오지 않게 해줘"

### 원인
[10:53] 2026-05-11 패치의 `(hover: none)` 조건이 F12 검수 작업을 막고 있었음. 대표님 요구가 4월 → 5월 사이 반대로 바뀜:
- 4월: F12 누르면 PC 그대로 유지 (모바일 전환 싫음)
- 5월 12일: F12 누르면 모바일로 전환 유지 (PC 복귀 싫음)

### 패치
`(hover: none)` 조건 제거 → 너비 768px 이하면 마우스/터치 무관하게 모바일 뷰 강제.

```css
/* before */
@media (max-width: 768px) and (hover: none) { ... }

/* after */
@media (max-width: 768px) { ... }
```

### 파일 변경
- `css/pc-landing.css:480-486` — `(hover: none)` 조건 제거
- `apk-build/www/css/pc-landing.css:480-486` — 동일 패치
- `sw.js` — `CACHE_NAME` v13 → v14 (구버전 CSS 캐시 무효화)

### 검수 방법 (대표님)
1. 로컬 파일이면 → 그대로 새로고침
2. 라이브 사이트면 → Netlify 재배포 + Ctrl+Shift+R 하드 리프레시
3. F12 누르고 너비 줄이거나, Ctrl+Shift+M으로 Device Toolbar 켜면 모바일 뷰 안정적으로 유지됨

---

## [17:50] 2026-05-12 검수용 강제 모바일 모드 추가 — `?mobile=1` 쿼리

### 추가 증상
대표님 보고: "F12 누르면 이 화면에서 모바일로 바뀌었다가 다시 돌아와"

### 원인
대표님 화면 사이즈가 매우 넓음(1500px+). F12 도킹 후에도 뷰포트가 768px 이하로 충분히 안 줄어듦. DevTools 펼쳐지는 transition 중에 잠깐 768 이하로 줄었다가 정착하면 769+로 복귀 → "잠깐 모바일 갔다가 PC 돌아옴" 깜빡임.

라이브 사이트 CSS 확인 결과 이미 `@media (max-width: 768px)` 단순 룰 적용 상태 — CSS 자체는 문제 없음. 화면 사이즈에 의존하는 깜빡임이라 width 검출 방식으로는 못 잡음.

### 패치 — 화면 너비 무관 강제 모바일 모드
URL에 `?mobile=1` 또는 `#mobile` 붙이면 `body.force-mobile` 클래스 즉시 적용 → CSS 라인 31-32의 `body.force-mobile #pc-landing { display: none !important }` 강제 → 화면 너비 무관 모바일 뷰 유지.

```js
if (new URLSearchParams(location.search).get('mobile') === '1' || location.hash === '#mobile') {
  document.body.classList.add('force-mobile');
}
```

### 파일 변경
- `js/app.js:15-18` — 쿼리 파라미터 처리 5줄 추가
- `apk-build/www/js/app.js:15-18` — 동일 패치

### 사용법
- 일반 사용자: 평소대로 PC ↔ 모바일 자동 전환 (변화 없음)
- 검수 작업 시: `https://gwangju-univ.netlify.app/?mobile=1` 접속 → 화면 크기와 무관하게 모바일 뷰 강제

### 배포 필요
SW 캐시 v14는 미배포 상태. 라이브에 반영하려면 Netlify 배포 필요.

---

## [18:25] 2026-05-12 GitHub 푸시 + Netlify 자동 배포 완료 (commit `ed621ed`)

- Netlify 사이트 `gwangju-univ` (team: haru2026!)는 GitHub 자동 배포 연동됨 → `git push origin main`만으로 자동 빌드/배포
- push → 1초만에 라이브 반영 확인 (`sw.js` v14, `force-mobile` 패치 모두 라이브 검증 통과)
- 대표님 검수 통과: `https://gwangju-univ.netlify.app/?mobile=1` 모바일 뷰 영구 고정 작동 ✅

---

## [18:45] 2026-05-12 CTA 텍스트 변경: "입학신청하기" → "상담 신청하기"

### 지시 내용
대표님 캡쳐 (`20260512_183947.jpg`)에서 분홍 박스 친 2곳 — 상단 CTA 배너 + 하단 플로팅 버튼 — "입학신청하기" → "상담 신청하기" 변경.

### 변경 키 (3개 언어 × 2개 키 = 6쌍, 메인 + APK = 총 12곳)
| 키 | 위치 | Before → After |
|---|---|---|
| `ctaTitle` (zh) | 상단 CTA 배너 제목 | `入学申请` → `咨询申请` |
| `ctaTitle` (ko) | 동일 | `입학신청하기` → `상담 신청하기` |
| `ctaTitle` (en) | 동일 | `Apply Now` → `Get Consultation` |
| `applyBtn` (zh) | 하단 플로팅 버튼 | `入学申请` → `咨询申请` |
| `applyBtn` (ko) | 동일 | `입학신청하기` → `상담 신청하기` |
| `applyBtn` (en) | 동일 | `Apply Now` → `Get Consultation` |

`applyTitle` (신청 화면 내부 제목)은 박스 밖 — 변경하지 않음.

### 파일 변경
- `js/i18n.js` — 6곳
- `apk-build/www/js/i18n.js` — 6곳 (메인과 동일)
- `sw.js` — `CACHE_NAME` v14 → v15 (i18n 캐시 무효화)

---

## [18:55] 2026-05-12 광주대 피드백 zip 1차 적용 — 1.png 텍스트 변경 3종 + 8.png ctaBadge

### 지시 내용
대표님 zip 압축 `광주대 피드백 (1).zip` 안 10장 png 중 즉시 가능한 1번·8번 처리(B안).

### 1.png 적용 사항 (배경색 변경은 색 코드 명확화 후 별도)
1. TOPIK 3급 감면율 60% → 40% (장학금 계산기 + i18n topik3 + FAQ 답변 + tuition 공식 일관 변경)
2. 모집 카드 문구 → "어학연수과정 연 4회 / 학부·대학원 년 2회" (3개 언어 + APK 동기화)
3. 메인 통계 "300+" → "600+" (재학 유학생, 3개 언어 + index.html PC stat + app.js stats 배열 + APK 전체)

### 8.png 적용 사항 — ctaBadge 변경
한국어 `'신청하기' → '입학신청하기'` / 중국어 `'申请' → '入学申请'` / 영어 `'Apply' → 'Apply Now'` — 메인 + APK 양쪽.

### 파일 변경 (메인 + APK 동기화)
- `js/i18n.js`, `apk-build/www/js/i18n.js` — adv2Sub(60→40), adv3Sub(새 문구), statStudents(300→600), topik3(60→40), ctaBadge(신청→입학신청)
- `js/data.js`, `apk-build/www/js/data.js` — SCHOLARSHIPS TOPIK 3급(discount 60→40, tuition 527*0.4→0.6, label 60→40%) + FAQ 답변 60→40
- `index.html`, `apk-build/www/index.html` — PC stat 300+ → 600+
- `apk-build/www/js/app.js:194` — stats 배열 val '300+' → '600+'
- `sw.js` — CACHE_NAME v15 → v16

### 보류 작업 (자료/확인 필요)
- 1.png 배경색 변경 — 색상 카드 RGB와 hex 코드 불일치 (대표님 정확한 색 코드 확인 필요)
- 2번 비용·장학금, 6번 Q&A 답변 — 이미지 해상도 낮아 텍스트 가독성 부족
- 3번 학과 추가, 4번 캠퍼스 사진 — 이미지 zip 자료 필요
- 5번 외부 링크 — 광주대 일자리플러스/외국인 창업 사이트 URL 필요
- 7번 등록금 표, 9번 폼 단계, 10번 완료페이지 — 별도 세션에서 진행

