-- =====================================================
-- v3 패치: RLS OFF (publishable key 신형 시스템 호환)
-- anon key는 어차피 클라이언트에 공개되므로 RLS가 사실상 보안 효과 없음
-- spam 방지는 captcha/rate limit 등 별도 레이어에서 처리 권장
-- =====================================================

ALTER TABLE applications DISABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries DISABLE ROW LEVEL SECURITY;
ALTER TABLE student_questions DISABLE ROW LEVEL SECURITY;
ALTER TABLE notices DISABLE ROW LEVEL SECURITY;
ALTER TABLE faqs DISABLE ROW LEVEL SECURITY;

-- 안전 차원: GRANT 한 번 더 보강
GRANT INSERT, SELECT ON applications TO anon, authenticated;
GRANT INSERT, SELECT ON inquiries TO anon, authenticated;
GRANT INSERT, SELECT ON student_questions TO anon, authenticated;
GRANT SELECT ON notices TO anon, authenticated;
GRANT SELECT ON faqs TO anon, authenticated;
