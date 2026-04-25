-- =====================================================
-- admission_type CHECK 제약 제거
-- 폼 옵션과 enum 불일치 — 제약 풀어서 어떤 텍스트든 허용
-- =====================================================

ALTER TABLE applications DROP CONSTRAINT IF EXISTS applications_admission_type_check;
