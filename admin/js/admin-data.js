// =====================================================
// GU Admin — Data Adapter (Supabase ↔ LocalStorage)
// Supabase 설정이 있으면 Supabase, 없으면 LocalStorage
// =====================================================

const LS_KEYS = {
  notices: 'gu_admin_notices',
  applications: 'gu_admin_applications',
  student_questions: 'gu_admin_qna',
  faqs: 'gu_admin_faqs',
  inquiries: 'gu_admin_inquiries',
};

// ========== LocalStorage Adapter ==========
class LocalStorageAdapter {
  constructor() {
    this.type = 'LocalStorage';
    this._seedIfEmpty();
  }

  _read(table) {
    try {
      return JSON.parse(localStorage.getItem(LS_KEYS[table]) || '[]');
    } catch { return []; }
  }
  _write(table, rows) {
    localStorage.setItem(LS_KEYS[table], JSON.stringify(rows));
  }
  _uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  _seedIfEmpty() {
    if (this._read('notices').length === 0) {
      this._write('notices', [
        { id: this._uuid(), title_zh: '2026学年第2学期外国人特别录取一期招募', title_ko: '2026학년 2학기 외국인 특별전형 1차 모집', title_en: '2026 Fall Foreign Student Special Admission Round 1', content_zh: '申请期间: 2026.05.18 ~ 06.05', content_ko: '신청 기간: 2026.05.18 ~ 06.05', content_en: 'Application Period: 2026.05.18 ~ 06.05', is_active: true, priority: 10, created_at: new Date().toISOString() },
        { id: this._uuid(), title_zh: 'TOPIK 6级可获得100%学费奖学金', title_ko: 'TOPIK 6급 취득 시 등록금 100% 장학금', title_en: 'TOPIK Level 6 = 100% Tuition Scholarship', content_zh: '韩国语能力考试(TOPIK) 6级获得者最高100%学费减免', content_ko: '한국어능력시험(TOPIK) 6급 취득자 최대 100% 등록금 감면', content_en: 'TOPIK Level 6 holders get up to 100% tuition waiver', is_active: true, priority: 5, created_at: new Date(Date.now() - 86400000).toISOString() },
      ]);
    }
    if (this._read('applications').length === 0) {
      this._write('applications', [
        { id: this._uuid(), name: '王小明', nationality: '중국', email: 'wang@example.com', phone_wechat: 'wechat_wang123', topik_level: 4, desired_major: '경영학과', admission_type: '新入学', admission_term: '2026-2', message: '经营学专业咨询', language: 'zh', status: '접수', created_at: new Date(Date.now() - 3600000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString() },
        { id: this._uuid(), name: 'Nguyen Van A', nationality: '베트남', email: 'nguyen@example.com', phone_wechat: '+84-xxx', topik_level: 3, desired_major: 'AI소프트웨어학과', admission_type: 'Freshman', admission_term: '2026-2', message: 'AI course info', language: 'en', status: '검토중', created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date().toISOString() },
        { id: this._uuid(), name: '김철수', nationality: '몽골', email: 'kim@example.com', phone_wechat: '+976-xxx', topik_level: 5, desired_major: '호텔조리학과', admission_type: '편입', admission_term: '2026-2', message: '조리학과 편입 관련', language: 'ko', status: '완료', created_at: new Date(Date.now() - 172800000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },
      ]);
    }
    if (this._read('student_questions').length === 0) {
      this._write('student_questions', [
        { id: this._uuid(), nickname: '예비유학생', password_hash: 'mock', question: '기숙사 비용이 어떻게 되나요?', answer: null, is_answered: false, language: 'ko', created_at: new Date(Date.now() - 1800000).toISOString() },
        { id: this._uuid(), nickname: '小李', password_hash: 'mock', question: '中文课程有哪些?', answer: null, is_answered: false, language: 'zh', created_at: new Date(Date.now() - 3600000).toISOString() },
      ]);
    }
    if (this._read('faqs').length === 0) {
      this._write('faqs', [
        { id: this._uuid(), category: 'admission', question_zh: '如何申请入学?', question_ko: '입학 신청 방법은?', question_en: 'How to apply?', answer_zh: '通过本APP提交入学申请表,学校将在3日内联系您。', answer_ko: '본 앱에서 입학신청서 제출 후 3일 이내 학교에서 연락드립니다.', answer_en: 'Submit the application form via this app. The school will contact you within 3 days.', display_order: 1, is_active: true, created_at: new Date().toISOString() },
        { id: this._uuid(), category: 'scholarship', question_zh: 'TOPIK奖学金是多少?', question_ko: 'TOPIK 장학금은 얼마인가요?', question_en: 'How much is the TOPIK scholarship?', answer_zh: 'TOPIK 3级: 30%, 4级: 50%, 5级: 70%, 6级: 100% 学费减免。', answer_ko: 'TOPIK 3급 30%, 4급 50%, 5급 70%, 6급 100% 등록금 감면.', answer_en: 'TOPIK 3:30%, 4:50%, 5:70%, 6:100% tuition waiver.', display_order: 1, is_active: true, created_at: new Date().toISOString() },
      ]);
    }
    if (this._read('inquiries').length === 0) {
      this._write('inquiries', [
        { id: this._uuid(), name: '이민수', contact: 'minsoo@example.com', question: '전공 변경이 가능한가요?', status: '대기', created_at: new Date(Date.now() - 5400000).toISOString() },
      ]);
    }
  }

  async list(table, opts = {}) {
    let rows = this._read(table);
    if (opts.filter) {
      for (const [k, v] of Object.entries(opts.filter)) {
        if (v !== undefined && v !== '' && v !== null) rows = rows.filter(r => r[k] === v);
      }
    }
    if (opts.search) {
      const q = opts.search.toLowerCase();
      rows = rows.filter(r => JSON.stringify(r).toLowerCase().includes(q));
    }
    if (opts.orderBy) {
      const [col, dir] = opts.orderBy.split(':');
      rows.sort((a, b) => {
        const av = a[col], bv = b[col];
        if (av === bv) return 0;
        return (av > bv ? 1 : -1) * (dir === 'desc' ? -1 : 1);
      });
    }
    return rows;
  }
  async get(table, id) {
    return this._read(table).find(r => r.id === id) || null;
  }
  async insert(table, data) {
    const rows = this._read(table);
    const row = { id: this._uuid(), created_at: new Date().toISOString(), ...data };
    rows.unshift(row);
    this._write(table, rows);
    return row;
  }
  async update(table, id, data) {
    const rows = this._read(table);
    const idx = rows.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Not found');
    rows[idx] = { ...rows[idx], ...data, updated_at: new Date().toISOString() };
    this._write(table, rows);
    return rows[idx];
  }
  async remove(table, id) {
    const rows = this._read(table).filter(r => r.id !== id);
    this._write(table, rows);
    return true;
  }
  async count(table, filter = {}) {
    const rows = await this.list(table, { filter });
    return rows.length;
  }
}

// ========== Supabase Adapter ==========
class SupabaseAdapter {
  constructor(client) {
    this.type = 'Supabase';
    this.client = client;
  }

  async list(table, opts = {}) {
    let q = this.client.from(table).select('*');
    if (opts.filter) {
      for (const [k, v] of Object.entries(opts.filter)) {
        if (v !== undefined && v !== '' && v !== null) q = q.eq(k, v);
      }
    }
    if (opts.search && opts.searchCols) {
      const or = opts.searchCols.map(c => `${c}.ilike.%${opts.search}%`).join(',');
      q = q.or(or);
    }
    if (opts.orderBy) {
      const [col, dir] = opts.orderBy.split(':');
      q = q.order(col, { ascending: dir !== 'desc' });
    }
    const { data, error } = await q;
    if (error) throw error;
    return data || [];
  }
  async get(table, id) {
    const { data, error } = await this.client.from(table).select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  }
  async insert(table, data) {
    const { data: row, error } = await this.client.from(table).insert(data).select().single();
    if (error) throw error;
    return row;
  }
  async update(table, id, data) {
    const { data: row, error } = await this.client.from(table).update(data).eq('id', id).select().single();
    if (error) throw error;
    return row;
  }
  async remove(table, id) {
    const { error } = await this.client.from(table).delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  async count(table, filter = {}) {
    let q = this.client.from(table).select('*', { count: 'exact', head: true });
    for (const [k, v] of Object.entries(filter)) {
      if (v !== undefined && v !== '' && v !== null) q = q.eq(k, v);
    }
    const { count, error } = await q;
    if (error) throw error;
    return count || 0;
  }
}

// ========== Factory ==========
(function initDB() {
  const cfg = window.ADMIN_CONFIG || {};
  if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase) {
    const client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    window.DB = new SupabaseAdapter(client);
  } else {
    window.DB = new LocalStorageAdapter();
  }
})();
