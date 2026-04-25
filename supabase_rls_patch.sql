-- =====================================================
-- RLS 정책 패치 (신형 publishable key 호환)
-- 기존 'TO anon' 정책 → 'TO public'으로 재정의
-- =====================================================

-- applications: INSERT (신청 폼)
DROP POLICY IF EXISTS "anon_insert_applications" ON applications;
CREATE POLICY "public_insert_applications"
  ON applications FOR INSERT
  TO public
  WITH CHECK (true);

-- inquiries: INSERT (상담 문의)
DROP POLICY IF EXISTS "anon_insert_inquiries" ON inquiries;
CREATE POLICY "public_insert_inquiries"
  ON inquiries FOR INSERT
  TO public
  WITH CHECK (true);

-- notices: SELECT (활성 공지 읽기)
DROP POLICY IF EXISTS "anon_read_notices" ON notices;
CREATE POLICY "public_read_notices"
  ON notices FOR SELECT
  TO public
  USING (is_active = true);

-- student_questions: INSERT (재학생 질문 등록)
DROP POLICY IF EXISTS "anon_insert_questions" ON student_questions;
CREATE POLICY "public_insert_questions"
  ON student_questions FOR INSERT
  TO public
  WITH CHECK (true);

-- faqs: SELECT (FAQ 읽기)
DROP POLICY IF EXISTS "anon_read_faqs" ON faqs;
CREATE POLICY "public_read_faqs"
  ON faqs FOR SELECT
  TO public
  USING (is_active = TRUE);
