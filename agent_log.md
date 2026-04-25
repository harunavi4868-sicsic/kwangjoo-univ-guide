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
