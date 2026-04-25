-- =====================================================
-- applications 테이블 누락 컬럼 추가 (신청 폼 동기화)
-- =====================================================

ALTER TABLE applications ADD COLUMN IF NOT EXISTS name_en TEXT;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS address TEXT;
