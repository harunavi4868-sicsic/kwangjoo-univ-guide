-- =====================================================
-- RLS + GRANT 강화 패치 v2 (publishable key 완전 호환)
-- =====================================================

-- 1) 스키마 사용 권한
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 2) 테이블 권한 명시 부여
GRANT INSERT ON applications TO anon, authenticated;
GRANT INSERT ON inquiries TO anon, authenticated;
GRANT INSERT ON student_questions TO anon, authenticated;
GRANT SELECT ON notices TO anon, authenticated;
GRANT SELECT ON faqs TO anon, authenticated;
GRANT ALL ON applications, inquiries, notices, student_questions, faqs TO authenticated;

-- 3) 시퀀스 권한 (uuid 기본값이라 필요 없을 수 있지만 안전 차원)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- 4) 기존 정책 모두 제거
DROP POLICY IF EXISTS "anon_insert_applications" ON applications;
DROP POLICY IF EXISTS "public_insert_applications" ON applications;
DROP POLICY IF EXISTS "anon_insert_inquiries" ON inquiries;
DROP POLICY IF EXISTS "public_insert_inquiries" ON inquiries;
DROP POLICY IF EXISTS "anon_read_notices" ON notices;
DROP POLICY IF EXISTS "public_read_notices" ON notices;
DROP POLICY IF EXISTS "anon_insert_questions" ON student_questions;
DROP POLICY IF EXISTS "public_insert_questions" ON student_questions;
DROP POLICY IF EXISTS "anon_read_faqs" ON faqs;
DROP POLICY IF EXISTS "public_read_faqs" ON faqs;

-- 5) anon, authenticated 둘 다 명시한 정책 재생성
CREATE POLICY "allow_insert_applications" ON applications
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "allow_insert_inquiries" ON inquiries
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "allow_read_notices" ON notices
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "allow_insert_questions" ON student_questions
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "allow_read_faqs" ON faqs
  FOR SELECT TO anon, authenticated USING (is_active = TRUE);
