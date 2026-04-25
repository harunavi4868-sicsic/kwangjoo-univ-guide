-- =====================================================
-- 광주대학교 유학생 모집 웹서비스 — Supabase DB Schema
-- =====================================================

-- 0. 필수 Extension (student_questions 비밀번호 해시용 crypt 함수)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. 유학 신청 테이블
CREATE TABLE IF NOT EXISTS applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  nationality TEXT NOT NULL,
  email TEXT NOT NULL,
  phone_wechat TEXT,
  topik_level INTEGER DEFAULT 0 CHECK (topik_level >= 0 AND topik_level <= 6),
  desired_major TEXT,
  admission_type TEXT CHECK (admission_type IN ('新入学', '转学', '研究生', '신입', '편입', '대학원', 'Freshman', 'Transfer', 'Graduate')),
  admission_term TEXT,
  message TEXT,
  language TEXT DEFAULT 'zh' CHECK (language IN ('zh', 'ko', 'en')),
  status TEXT DEFAULT '접수' CHECK (status IN ('접수', '검토중', '완료', '반려')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 상담 문의 테이블
CREATE TABLE IF NOT EXISTS inquiries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  question TEXT NOT NULL,
  status TEXT DEFAULT '대기' CHECK (status IN ('대기', '답변완료')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 공지사항 테이블
CREATE TABLE IF NOT EXISTS notices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title_zh TEXT NOT NULL,
  title_ko TEXT,
  title_en TEXT,
  content_zh TEXT,
  content_ko TEXT,
  content_en TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- updated_at 자동 갱신 트리거
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER applications_updated_at
  BEFORE UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS (Row Level Security) 설정
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

-- anon 사용자는 INSERT만 가능 (신청 폼 제출용)
CREATE POLICY "anon_insert_applications"
  ON applications FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "anon_insert_inquiries"
  ON inquiries FOR INSERT
  TO anon
  WITH CHECK (true);

-- 공지사항은 누구나 읽기 가능
CREATE POLICY "anon_read_notices"
  ON notices FOR SELECT
  TO anon
  USING (is_active = true);

-- authenticated 사용자(관리자)는 모든 작업 가능
CREATE POLICY "admin_all_applications"
  ON applications FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "admin_all_inquiries"
  ON inquiries FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "admin_all_notices"
  ON notices FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 4. 재학생 질문 (비밀번호 기반 비공개)
CREATE TABLE IF NOT EXISTS student_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nickname TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT,
  answered_by TEXT,
  answered_at TIMESTAMPTZ,
  is_answered BOOLEAN DEFAULT FALSE,
  language TEXT DEFAULT 'zh',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE student_questions ENABLE ROW LEVEL SECURITY;

-- anon: INSERT만 가능 (질문 등록)
CREATE POLICY "anon_insert_questions"
  ON student_questions FOR INSERT
  TO anon
  WITH CHECK (true);

-- anon: 비밀번호 검증 후 SELECT는 RPC 함수로 처리
-- (직접 SELECT 불가 — 비밀번호 확인 후에만 조회)

-- 관리자: 전체 CRUD
CREATE POLICY "admin_all_questions"
  ON student_questions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 비밀번호 확인 후 질문+답변 조회 RPC
CREATE OR REPLACE FUNCTION get_my_question(q_id UUID, q_password TEXT)
RETURNS TABLE (
  id UUID, nickname TEXT, question TEXT, answer TEXT,
  answered_by TEXT, is_answered BOOLEAN, created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT sq.id, sq.nickname, sq.question, sq.answer,
         sq.answered_by, sq.is_answered, sq.created_at
  FROM student_questions sq
  WHERE sq.id = q_id
    AND sq.password_hash = crypt(q_password, sq.password_hash);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 인덱스
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_created ON applications(created_at DESC);
CREATE INDEX idx_notices_active ON notices(is_active, priority DESC);
CREATE INDEX idx_questions_created ON student_questions(created_at DESC);

-- =====================================================
-- 5. FAQ 테이블 (Admin v1.0 신규)
-- =====================================================
CREATE TABLE IF NOT EXISTS faqs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('admission', 'scholarship', 'life', 'career', 'etc')),
  question_zh TEXT NOT NULL,
  question_ko TEXT NOT NULL,
  question_en TEXT NOT NULL,
  answer_zh TEXT NOT NULL,
  answer_ko TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_read_faqs"
  ON faqs FOR SELECT
  TO anon
  USING (is_active = TRUE);

CREATE POLICY "admin_all_faqs"
  ON faqs FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE INDEX idx_faqs_category_order ON faqs(category, display_order) WHERE is_active = TRUE;

CREATE TRIGGER faqs_updated_at
  BEFORE UPDATE ON faqs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================
-- 6. applications 테이블 보강 (Admin v1.0)
-- =====================================================
ALTER TABLE applications ADD COLUMN IF NOT EXISTS admin_note TEXT;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS handled_by TEXT;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS handled_at TIMESTAMPTZ;
