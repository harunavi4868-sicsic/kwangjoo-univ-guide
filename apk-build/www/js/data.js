// 학과 종합 소개 영상
const DEPT_OVERVIEW_VIDEO = 'https://www.youtube.com/watch?v=KpL7M9okowo';

// ==================== 학과 데이터 ====================
const DEPARTMENTS = {
  // 이중언어(중한) 트랙
  bilingual: [
    {
      id: 'visual-design',
      icon: '🎨',
      name: '시각영상디자인학과',
      nameZh: '视觉影像设计系',
      track: '중한 이중언어',
      category: '예술',
      desc: '브랜딩, 영상, 디지털 미디어를 배우는 디자인 전공',
      descZh: '品牌设计、影像媒体、数字媒体专业',
      badges: ['중한이중언어', '포트폴리오전형가능'],
      videos: [
        { title: '학과 소개', url: 'https://www.youtube.com/watch?v=zTj5DWdu2So' },
        { title: '나의 대학시절 최고의 선택', url: 'https://www.youtube.com/watch?v=1UF5uK6PhME' },
      ],
      homepageUrl: 'http://vd.gwangju.ac.kr/',
      features: ['그래픽 디자인', '영상 제작', '디지털 미디어', 'UI/UX 디자인'],
    },
    {
      id: 'computer-eng',
      icon: '💻',
      name: '컴퓨터공학과',
      nameZh: '计算机工程系',
      track: '중한 이중언어',
      category: 'IT',
      desc: '소프트웨어 개발, AI, 네트워크 전공. 취업 수요 최고',
      descZh: '软件开发、AI、网络专业。就业需求最高',
      badges: ['중한이중언어', 'AI취업연계'],
      videos: [
        { title: '컴퓨터공학과가 궁금하다면!', url: 'https://www.youtube.com/watch?v=zjt3QK_NuDw' },
        { title: '컴퓨터공학과 원픽!', url: 'https://www.youtube.com/watch?v=5SV5Vw384y8' },
      ],
      homepageUrl: 'http://cse.gwangju.ac.kr/',
      features: ['프로그래밍', '인공지능', '데이터베이스', '네트워크 보안'],
    },
    {
      id: 'beauty',
      icon: '💅',
      name: '뷰티미용학과',
      nameZh: '美容学系',
      track: '중한 이중언어',
      category: '예술',
      desc: '헤어, 피부, 메이크업 전문가 양성. K-뷰티 글로벌 수요',
      descZh: '韩国美容专业培养国际美容师',
      badges: ['중한이중언어', 'K-뷰티특화'],
      videos: [
        { title: '뷰티미용학과 소개', url: 'https://www.youtube.com/watch?v=QixWXH-nMJw' },
        { title: '뷰티미용학과가 궁금하다면!', url: 'https://www.youtube.com/watch?v=shNIZ-FpDwk' },
      ],
      homepageUrl: 'http://beauty.gwangju.ac.kr/',
      features: ['헤어 스타일링', '피부 관리', '메이크업', '네일아트'],
    },
    {
      id: 'aviation',
      icon: '✈️',
      name: '항공서비스학과',
      nameZh: '航空服务系',
      track: '중한 이중언어',
      category: '서비스',
      desc: '승무원 및 항공 서비스 전문가 양성. 취업률 높음',
      descZh: '培养空乘人员及航空服务专家',
      badges: ['중한이중언어', '취업률우수'],
      videos: [
        { title: '항공서비스학과 소개', url: 'https://www.youtube.com/watch?v=-V29bjMGAP4' },
        { title: '전공 소개 영상 ✈️', url: 'https://www.youtube.com/watch?v=-xAY85eh-bA' },
        { title: '항공서비스학과가 궁금하다면!', url: 'https://www.youtube.com/watch?v=s7GqRBObUR0' },
        { title: '항공서비스학과의 하루 Vlog', url: 'https://www.youtube.com/watch?v=5z8cq6LZ3cc' },
      ],
      homepageUrl: 'http://airline.gwangju.ac.kr/',
      features: ['항공 서비스', '외국어 커뮤니케이션', '기내 안전', '글로벌 에티켓'],
    },
    {
      id: 'business',
      icon: '📊',
      name: '경영학과',
      nameZh: '经营管理系',
      track: '중한 이중언어',
      category: '경영',
      desc: '경영전략, 마케팅, 창업 전공. 중국과 한국 비즈니스 연계',
      descZh: '经营战略、市场营销、创业专业',
      badges: ['중한이중언어', '창업연계'],
      videos: [
        { title: '경영학과 소개', url: 'https://www.youtube.com/watch?v=KKe46UYJIZg' },
        { title: '경영학과 안내', url: 'https://www.youtube.com/watch?v=ynQwdp1jx1Y' },
        { title: '경영학과 원픽!', url: 'https://www.youtube.com/watch?v=A9kfz3n_oaQ' },
      ],
      homepageUrl: 'http://biz.gwangju.ac.kr/',
      features: ['경영 전략', '마케팅', '국제 무역', '창업 경영'],
    },
    {
      id: 'mech-auto',
      icon: '🚗',
      name: '기계자동차학부',
      nameZh: '机械汽车学部',
      track: '중한 이중언어',
      category: '공학',
      desc: '자동차 엔지니어링, 전기차, 스마트 모빌리티 전공',
      descZh: '汽车工程、电动汽车、智能出行专业',
      badges: ['중한이중언어', '전기차특화'],
      videos: [
        { title: '기계자동차공학부 Shorts', url: 'https://www.youtube.com/watch?v=sumHFTTuMwQ' },
        { title: '기계자동차공학과 소개', url: 'https://www.youtube.com/watch?v=rxz5J7ToA90' },
      ],
      homepageUrl: 'https://mechmotive.gwangju.ac.kr/',
      features: ['자동차 설계', '전기차 기술', '스마트 모빌리티', 'CAD/CAM'],
    },
    {
      id: 'trade-logistics',
      icon: '🌐',
      name: '무역물류학과',
      nameZh: '贸易物流系',
      track: '중한 이중언어',
      category: '경영',
      desc: '한중 무역, 수출입, 글로벌 물류 전문가 양성',
      descZh: '中韩贸易、进出口、全球物流专家培养',
      badges: ['중한이중언어', '한중무역특화'],
      videos: [
        { title: '무역유통학과가 궁금하다면!', url: 'https://www.youtube.com/watch?v=fNhKPCVx06E' },
        { title: '무역유통학과 Shorts', url: 'https://www.youtube.com/watch?v=yiGfQZMIq4E' },
        { title: '무역유통학과 원픽!', url: 'https://www.youtube.com/watch?v=WiZQ_kI1g7w' },
      ],
      homepageUrl: 'http://ebiz.gwangju.ac.kr/',
      features: ['국제 무역', '수출입 실무', '물류 관리', '무역 영어/중국어'],
    },
    {
      id: 'youth-counsel',
      icon: '🧠',
      name: '청소년상담·평생교육학과',
      nameZh: '青少年咨询·终身教育系',
      track: '중한 이중언어',
      category: '복지',
      desc: '상담 심리, 청소년 지원, 평생교육 전문가 양성',
      descZh: '咨询心理、青少年支持、终身教育专家培养',
      badges: ['중한이중언어'],
      videos: [],
      homepageUrl: 'http://ycle.gwangju.ac.kr/',
      features: ['상담 심리', '청소년 케어', '평생교육 기획', '사회복지 연계'],
    },
  ],
  // 한국어 트랙
  korean: [
    {
      id: 'social-welfare',
      icon: '🤝',
      name: '사회복지학부',
      nameZh: '社会福利学部',
      track: '한국어(TOPIK 3급↑)',
      category: '복지',
      desc: '사회복지, 노인복지, 아동복지 전문가 양성',
      descZh: '社会福利、老年福利、儿童福利专家培养',
      badges: ['한국어트랙', 'TOPIK3급↑'],
      videos: [
        { title: '사회복지학부 소개', url: 'https://www.youtube.com/watch?v=JVgcNVtsJ_Y' },
      ],
      homepageUrl: 'http://welfare.gwangju.ac.kr/',
      features: ['사회복지 실천', '복지 행정', '상담 기법', '현장 실습'],
    },
    {
      id: 'food-nutrition',
      icon: '🍱',
      name: '식품영양학과',
      nameZh: '食品营养系',
      track: '한국어(TOPIK 3급↑)',
      category: '보건',
      desc: '영양사 자격증 취득 가능. 식품 위생 전문가 양성',
      descZh: '可获得营养师资格证。食品卫生专家培养',
      badges: ['한국어트랙', '영양사자격'],
      videos: [
        { title: '식품영양학과 소개', url: 'https://www.youtube.com/watch?v=u4HethMmA_c' },
        { title: '식품영양학과 Shorts', url: 'https://www.youtube.com/watch?v=j5E8msgK3aU' },
      ],
      homepageUrl: 'http://fn.gwangju.ac.kr/',
      features: ['영양 분석', '식품 위생', '조리 과학', '영양 상담'],
    },
    {
      id: 'sports-sci',
      icon: '⚽',
      name: '스포츠과학부',
      nameZh: '体育科学学部',
      track: '한국어(TOPIK 3급↑)',
      category: '체육',
      desc: '스포츠 지도자, 재활 트레이너 전문가 양성',
      descZh: '体育指导员、康复训练师专家培养',
      badges: ['한국어트랙'],
      videos: [],
      homepageUrl: 'http://sport.gwangju.ac.kr/',
      features: ['스포츠 이론', '운동 처방', '스포츠 재활', '경기 지도'],
    },
    {
      id: 'police-admin',
      icon: '👮',
      name: '경찰행정학과',
      nameZh: '警察行政系',
      track: '한국어(TOPIK 3급↑)',
      category: '법행정',
      desc: '경찰 공무원, 보안 전문가 양성 전문학과',
      descZh: '警察公务员、安全专家培养',
      badges: ['한국어트랙', '공무원연계'],
      videos: [],
      homepageUrl: 'http://police.gwangju.ac.kr/',
      features: ['형사 법규', '수사 실무', '경찰 행정', '범죄학'],
    },
    {
      id: 'architecture',
      icon: '🏗️',
      name: '건축학부',
      nameZh: '建筑学部',
      track: '한국어(TOPIK 3급↑)',
      category: '공학',
      desc: '건축학 5년제 + 건축공학 4년제. 설계 전문가 양성',
      descZh: '建筑学5年制+建筑工程4年制',
      badges: ['한국어트랙', '5년제건축학'],
      videos: [
        { title: '건축학부(건축학전공) 소개', url: 'https://www.youtube.com/watch?v=sXdAfTxrxBU' },
        { title: '건축학과가 궁금하다면!', url: 'https://www.youtube.com/watch?v=yA8xDpeFsNI' },
        { title: '건축공학전공 소개', url: 'https://www.youtube.com/watch?v=lcTIMtTAb9c' },
        { title: '건축공학과가 궁금하다면!', url: 'https://www.youtube.com/watch?v=42ZhYn1-ytk' },
      ],
      homepageUrl: 'https://arch.gwangju.ac.kr/',
      features: ['건축 설계', '구조 계획', 'BIM 기술', '도시 계획'],
    },
    {
      id: 'ai-software',
      icon: '🤖',
      name: 'AI소프트웨어디자인학과',
      nameZh: 'AI软件设计系',
      track: '한국어(TOPIK 3급↑)',
      category: 'IT',
      desc: '인공지능, 머신러닝, 앱 개발 전문학과. 미래 수요 최고',
      descZh: '人工智能、机器学习、App开发专业',
      badges: ['한국어트랙', 'AI특화', '취업우수'],
      videos: [
        { title: '전공 소개 영상 🧑‍💻', url: 'https://www.youtube.com/watch?v=rSp3J4ICWDY' },
        { title: 'AI소프트웨어학과 Vlog', url: 'https://www.youtube.com/watch?v=qHkrCy4S9rE' },
        { title: 'AI소프트웨어학과 홍보영상', url: 'https://www.youtube.com/watch?v=-5ka-fE-YEU' },
      ],
      homepageUrl: 'http://ai.gwangju.ac.kr/',
      features: ['인공지능', '머신러닝', '앱 개발', '데이터 사이언스'],
    },
    {
      id: 'hotel-cooking',
      icon: '🍳',
      name: '호텔조리·제과제빵학과',
      nameZh: '酒店烹饪·西点系',
      track: '한국어(TOPIK 3급↑)',
      category: '서비스',
      desc: '한식/양식/제과제빵 전문가. 호텔 취업 연계 활발',
      descZh: '韩式/西式烹饪、西点专家培养',
      badges: ['한국어트랙', '호텔취업연계'],
      videos: [
        { title: '호텔조리제과제빵학과 Shorts', url: 'https://www.youtube.com/watch?v=X3ymeCHwtOg' },
        { title: '호텔외식조리학과 Vlog', url: 'https://www.youtube.com/watch?v=o2npByDC5D4' },
      ],
      homepageUrl: 'http://jori.gwangju.ac.kr/',
      features: ['한식 조리', '양식 조리', '제과제빵', '식음료 경영'],
    },
    {
      id: 'korean-edu',
      icon: '📖',
      name: '한국어교육학과',
      nameZh: '韩语教育系',
      track: '한국어(TOPIK 3급↑)',
      category: '교육',
      desc: '한국어 교사 자격증 취득. 한국어 강사 수요 급증',
      descZh: '取得韩语教师资格证',
      badges: ['한국어트랙', '교사자격증'],
      videos: [],
      homepageUrl: 'http://korean.gwangju.ac.kr/',
      features: ['한국어 교수법', '언어학', '교육 실습', '다문화 교육'],
    },
  ]
};

// ==================== 시설 데이터 ====================
const FACILITIES = [
  { icon: '🛏️', name: '기숙사', nameZh: '宿舍' },
  { icon: '🍽️', name: '학식당', nameZh: '食堂' },
  { icon: '🏋️', name: '헬스장', nameZh: '健身房' },
  { icon: '📚', name: '도서관', nameZh: '图书馆' },
  { icon: '🏪', name: '편의점', nameZh: '便利店' },
  { icon: '📖', name: '독서실', nameZh: '自习室' },
  { icon: '💪', name: '스터디룸', nameZh: '讨论室' },
  { icon: '🏥', name: '건강센터', nameZh: '健康中心' },
  { icon: '🎭', name: '동아리방', nameZh: '社团室' },
];

// ==================== 장학금 데이터 ====================
const SCHOLARSHIPS = [
  { level: 'TOPIK 없음', levelZh: '无TOPIK', discount: 0, tuition: 527, label: '일반' },
  { level: 'TOPIK 1-2급', levelZh: 'TOPIK 1-2级', discount: 0, tuition: 527, label: '일반' },
  { level: 'TOPIK 3급', levelZh: 'TOPIK 3级', discount: 40, tuition: Math.round(527 * 0.6), label: '40% 감면' },
  { level: 'TOPIK 4급', levelZh: 'TOPIK 4级', discount: 100, tuition: 0, label: '100% 감면 🎉' },
  { level: 'TOPIK 5급', levelZh: 'TOPIK 5级', discount: 100, tuition: 0, label: '100% 감면 🎉' },
  { level: 'TOPIK 6급', levelZh: 'TOPIK 6级', discount: 100, tuition: 0, label: '100% 감면 🎉' },
];

// 학과 평균 등록금 (학기당, 만원)
const TUITION_BASE = 527; // 학기당 약 527만원 (평균)
const DORM_COST = 88.9; // 학기당 기숙사비 만원
const LIVING_COST_PER_MONTH = 50; // 생활비 평균 월 50만원

// ==================== FAQ 데이터 ====================
const FAQ_DATA = [
  {
    cat: '입학',
    q: 'TOPIK 없이도 입학이 가능한가요?',
    qZh: '没有TOPIK也能入学吗？',
    a: '네! 이중언어(중한) 트랙은 TOPIK 없이 입학 가능합니다. 한국어 트랙은 TOPIK 3급 이상이 필요하지만, 입학 후 TOPIK을 취득하면 소급 장학금도 받을 수 있어요.',
    aZh: '可以！中韩双语课程无需TOPIK即可入学。韩语课程需要TOPIK 3级以上，但入学后获得TOPIK也可以追溯奖学金。',
    studentAnswer: false,
    answerer: '국제협력처'
  },
  {
    cat: '입학',
    q: '전형 방법은? 면접이나 필기시험이 있나요?',
    qZh: '录取方式是什么？有面试或笔试吗？',
    a: '서류 100% 전형입니다. 면접도, 필기시험도 없어요. 입학신청서, 성적증명서, 여권, 재정입증서류(USD 12,000 이상)만 준비하시면 됩니다.',
    aZh: '仅看材料审核，不需要面试和笔试。只需准备入学申请书、成绩证明、护照、财力证明(12,000美元以上)。',
    studentAnswer: false,
    answerer: '국제협력처'
  },
  {
    cat: '장학금',
    q: 'TOPIK 장학금은 자동으로 적용되나요?',
    qZh: 'TOPIK奖学金是自动申请的吗？',
    a: '네, 자동 적용됩니다! 별도 심사 없이 유효기간 내 TOPIK 급수만 제출하면 됩니다. 신입생은 TOPIK 3급 40%, 4급·5급·6급 100% 전액 감면이에요!',
    aZh: '是的，自动申请！只需在有效期内提交TOPIK等级证明即可。新生TOPIK 3级减免40%，4级·5级·6级100%全额免费！',
    studentAnswer: true,
    answerer: '경영학과 3학년 천메이(중국)'
  },
  {
    cat: '기숙사',
    q: '기숙사는 외국인 학생도 입주할 수 있나요?',
    qZh: '外国留学生也可以住宿舍吗？',
    a: '신입 외국인 유학생은 기숙사 우선 배정됩니다! 학기당 약 89만원(4인실 기준)이며, 식당, 편의점, 헬스장, 독서실 등 모든 시설을 이용할 수 있어요.',
    aZh: '新入学外国留学生享有宿舍优先分配！每学期约89万韩元（4人间标准），可使用食堂、便利店、健身房、自习室等所有设施。',
    studentAnswer: false,
    answerer: '국제협력처'
  },
  {
    cat: '비용',
    q: '한 학기 총 비용이 얼마나 드나요?',
    qZh: '一个学期总费用大约是多少？',
    a: '신입생 기준 TOPIK 4급 이상이면 등록금 100% 면제! 기숙사비 89만원 + 생활비(약 150만원/학기) = 총 약 239만원이면 충분해요. 서울의 1/3 수준입니다!',
    aZh: 'TOPIK 4级以上学费100%免除！宿舍费89万+生活费约150万=共约239万韩元就够了。只需首尔的1/3！',
    studentAnswer: true,
    answerer: '항공서비스학과 2학년 김민지(중국)'
  },
  {
    cat: '비자',
    q: '졸업 후 한국에 계속 있을 수 있나요?',
    qZh: '毕业后可以继续留在韩国吗？',
    a: '졸업 후 D-10 구직비자로 최대 3년간 한국에서 취업활동이 가능합니다. 이공계 석·박사는 영주권 패스트트랙(3년)도 지원됩니다!',
    aZh: '毕业后可以用D-10求职签证在韩国就业活动最多3年。理工科硕博还可以申请永久居留快速通道（3年）！',
    studentAnswer: false,
    answerer: '국제협력처'
  },
  {
    cat: '생활',
    q: '광주는 어떤 도시인가요? 안전한가요?',
    qZh: '光州是什么样的城市？安全吗？',
    a: '광주는 한국 5대 도시 중 하나로, 물가가 서울보다 30~40% 저렴해요. 외국인 범죄율도 낮고, 학교 주변 교통도 편리합니다. 무료 셔틀버스도 운행해요!',
    aZh: '光州是韩国第五大城市，物价比首尔低30-40%。外国人犯罪率低，学校周边交通便利，还有免费校车！',
    studentAnswer: true,
    answerer: '컴퓨터공학과 2학년 왕루이(중국)'
  },
  {
    cat: '학과',
    q: '입학 후 학과 변경이 가능한가요?',
    qZh: '入学后可以换专业吗？',
    a: '1학년 수료 후 조건을 충족하면 전과 신청이 가능합니다. 자세한 조건은 교무처에 문의하거나 국제협력처를 통해 안내받을 수 있어요.',
    aZh: '完成1年级后满足条件可以申请转专业。详细条件可向教务处咨询或通过国际合作处获得指导。',
    studentAnswer: false,
    answerer: '국제협력처'
  },
  {
    cat: '장학금',
    q: '입학 후에 TOPIK을 취득해도 장학금을 받을 수 있나요?',
    qZh: '入学后获得TOPIK也能拿到奖学金吗？',
    a: '네! 소급 장학금도 받을 수 있어요. 입학 후 TOPIK을 취득하면 다음 학기부터 토픽 장학금을 받을 수 있어요.',
    aZh: '可以！追溯奖学金也可申请。入学后获得TOPIK等级，下一学期开始即可享受TOPIK奖学金。',
    studentAnswer: false,
    answerer: '국제협력처'
  },
];

// ==================== 취업/창업 공고 데이터 ====================
const JOB_POSTS = [
  {
    company: '광주 OO 테크',
    position: '소프트웨어 인턴',
    type: '인턴',
    deadline: '2026.05.31',
    tags: ['IT', '인턴', '외국인가능'],
    link: 'https://jobpluscenter.gwangju.ac.kr/'
  },
  {
    company: '광주 대학일자리플러스센터',
    position: '청년인턴 모집',
    type: '취업지원',
    deadline: '2026.04.30',
    tags: ['취업지원', '외국인가능'],
    link: 'https://jobpluscenter.gwangju.ac.kr/'
  },
  {
    company: '광주시 외국인 지원',
    position: '지역특화비자 취업연계',
    type: '비자지원',
    deadline: '상시',
    tags: ['비자', '취업', 'F-2'],
    link: 'https://jobpluscenter.gwangju.ac.kr/'
  },
];

// ==================== 학과별 등록금 데이터 (2026 신입학 기준 / 1학기) ====================
// tuition 단위: 만원 (3,173,000원 → 317.3만원)
// null = 추후 확인 (학과 표시는 하되 계산 불가)
const COLLEGES_TUITION = [
  {
    name: '보건복지대학',
    departments: [
      { name: '보건행정학과', tuition: 317.3 },
      { name: '사회복지학부', tuition: 317.3 },
      { name: '식품영양학과', tuition: 373.6 },
      { name: '응급구조학과', tuition: 373.6 },
      { name: '반려동물보건산업학과', tuition: 373.6 },
      { name: '간호학과', tuition: null },
      { name: '작업치료학과', tuition: null },
      { name: '언어치료학과', tuition: null },
    ]
  },
  {
    name: '문화산업대학',
    departments: [
      { name: '스포츠과학부', tuition: 373.6 },
      { name: '태권도학과', tuition: 373.6 },
      { name: '시각영상디자인학과', tuition: 373.6 },
      { name: '산업디자인학과', tuition: 373.6 },
      { name: '인테리어디자인학과', tuition: 373.6 },
      { name: '패션주얼리디자인학과', tuition: 373.6 },
      { name: '뷰티미용학과', tuition: 373.6 },
      { name: '사진영상미디어학과', tuition: 373.6 },
      { name: '호텔조리제과제빵학과', tuition: 373.6 },
      { name: '문예창작과', tuition: 317.3 },
      { name: '항공서비스학과', tuition: 317.3 },
      { name: '호텔관광경영학부', tuition: null },
    ]
  },
  {
    name: '인문사회과학대학',
    departments: [
      { name: '청소년상담·평생교육학과', tuition: 317.3 },
      { name: '심리학과', tuition: 317.3 },
      { name: '경찰행정학과', tuition: 317.3 },
      { name: '소방행정학과', tuition: 317.3 },
      { name: '문헌정보학과', tuition: 317.3 },
      { name: '경영학과', tuition: 317.3 },
      { name: '회계세무학과', tuition: 317.3 },
      { name: '무역유통학과', tuition: 317.3 },
      { name: '도시·부동산학과', tuition: 317.3 },
      { name: '유아교육과', tuition: null },
      { name: '아동학과', tuition: null },
      { name: '한국어교육과', tuition: null },
      { name: '사이버보안경찰학과', tuition: null },
      { name: '국방학과', tuition: null },
    ]
  },
  {
    name: '공과대학',
    departments: [
      { name: '건축학과(5년제)', tuition: 373.6 },
      { name: '건축공학과', tuition: 373.6 },
      { name: '컴퓨터공학과', tuition: 373.6 },
      { name: 'AI소프트웨어학과', tuition: 373.6 },
      { name: '전기공학과', tuition: 373.6 },
      { name: '토목공학과', tuition: 373.6 },
      { name: '기계자동차공학과', tuition: 373.6 },
    ]
  },
  {
    name: 'AI인재대학',
    departments: [
      { name: '글로벌콘텐츠학부', tuition: 317.3 },
      { name: '창의융합학부', tuition: null },
      { name: '글로컬미래설계학부', tuition: null },
      { name: '기초교양학부', tuition: null },
    ]
  },
];

// 석사 (등록금은 추후 별도 전달)
const GRADUATE_COLLEGES = [
  {
    name: '일반대학원',
    departments: [
      '경영학과','물류유통공영학과','부동산금융학과','호텔외식조리학과','경찰학과',
      '행정학과','유아교육학과','문헌정보학과','문예창작학과','컴퓨터공학과',
      '전기전자공학과','정보통신공학과','토목공학과','건축공학과','디자인학과',
      '사진학과','뷰티미용학과','식품영양학과','의상학과','도시재생·부동산학과',
      '문화콘텐츠학과','미래융합기술공학과','호텔관광경영학과','회계세무학과','방재안전학과'
    ].map(n => ({ name: n, tuition: null }))
  },
  {
    name: '사회복지전문대학원',
    departments: [{ name: '사회복지학과', tuition: null }]
  },
  {
    name: '보건상담정책대학원',
    departments: [
      'AI-X융합학과','보건의료관리학과','임상상담심리학과','정책학과','평생교육학과',
      '한국어교육과','간호학과','임상언어치료학과','작업치료학과','창업학과',
      '아동학과','스포츠지도학과','청소년교육·상담학과'
    ].map(n => ({ name: n, tuition: null }))
  },
];
// ==================== 학과 등록금 레코드 v2 (트랙·학년 포함) ====================
// 단위: 만원 (3,744,000원 → 374.4)
// 신입학(freshman): 트랙별 등록금
// 편입학(transfer): 트랙별 + 학년(3·4)별 가능 여부
const TUITION_RECORDS = [
  // ============ 신입학 · 학사 ============
  // 보건복지대학
  { admType:'신입학', degree:'학사', college:'보건복지대학', dept:'보건행정학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'보건복지대학', dept:'사회복지학부', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'보건복지대학', dept:'식품영양학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'보건복지대학', dept:'반려동물보건산업학과', track:'한국어', tuition:374.4 },
  // 문화산업대학
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'스포츠과학부', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'태권도학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'시각영상디자인학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'산업디자인학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'인테리어디자인학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'패션주얼리디자인학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'뷰티미용학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'사진영상미디어학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'호텔조리제과제빵학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'문예창작과', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'문화산업대학', dept:'항공서비스학과', track:'한국어', tuition:316.7 },
  // 인문사회과학대학
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'청소년상담·평생교육학과', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'심리학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'경찰행정학과', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'소방행정학과', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'문헌정보학과', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'경영학과', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'회계세무학과', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'무역유통학과', track:'한국어', tuition:316.7 },
  { admType:'신입학', degree:'학사', college:'인문사회과학대학', dept:'도시·부동산학과', track:'한국어', tuition:316.7 },
  // 공과대학
  { admType:'신입학', degree:'학사', college:'공과대학', dept:'건축학과(5년제)', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'공과대학', dept:'건축공학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'공과대학', dept:'컴퓨터공학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'공과대학', dept:'AI소프트웨어학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'공과대학', dept:'전기공학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'공과대학', dept:'토목공학과', track:'한국어', tuition:374.4 },
  { admType:'신입학', degree:'학사', college:'공과대학', dept:'기계자동차공학과', track:'한국어', tuition:374.4 },
  // AI인재대학
  { admType:'신입학', degree:'학사', college:'AI인재대학', dept:'글로벌콘텐츠학부', track:'한국어', tuition:316.7 },

  // ============ 편입학 · 학사 ============
  // 보건복지대학 (한국어 only)
  { admType:'편입학', degree:'학사', college:'보건복지대학', dept:'사회복지학부', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'보건복지대학', dept:'언어치료학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'보건복지대학', dept:'식품영양학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'보건복지대학', dept:'보건행정학부', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'보건복지대학', dept:'응급구조학과', track:'한국어', grades:[3,4], tuition:374.4 },
  // 문화산업대학
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'스포츠과학부', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'스포츠과학부', track:'중국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'시각영상디자인학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'시각영상디자인학과', track:'중국어', grades:[3], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'산업디자인학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'인테리어디자인학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'패션·주얼리디자인학부', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'뷰티미용학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'뷰티미용학과', track:'중국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'사진영상학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'문예창작과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'호텔관광경영학부', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'항공서비스학과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'항공서비스학과', track:'중국어', grades:[3], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'문화산업대학', dept:'호텔조리학과', track:'한국어', grades:[3,4], tuition:374.4 },
  // 인문사회과학대학
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'청소년상담·평생교육학과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'청소년상담·평생교육학과', track:'중국어', grades:[3], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'심리학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'경찰행정학과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'소방행정학과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'사이버보안경찰학과', track:'한국어', grades:[3,4], tuition:339.4 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'문헌정보학과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'경영학과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'경영학과', track:'중국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'회계세무학과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'무역유통학과', track:'한국어', grades:[3,4], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'무역유통학과', track:'중국어', grades:[3], tuition:316.7 },
  { admType:'편입학', degree:'학사', college:'인문사회과학대학', dept:'도시·부동산학과', track:'한국어', grades:[3,4], tuition:316.7 },
  // 공과대학
  { admType:'편입학', degree:'학사', college:'공과대학', dept:'건축학부(5년·건축공학)', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'공과대학', dept:'컴퓨터공학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'공과대학', dept:'컴퓨터공학과', track:'중국어', grades:[3], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'공과대학', dept:'AI소프트웨어학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'공과대학', dept:'전기공학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'공과대학', dept:'토목공학과', track:'한국어', grades:[3,4], tuition:374.4 },
  { admType:'편입학', degree:'학사', college:'공과대학', dept:'기계자동차공학부', track:'한국어', grades:[3,4], tuition:374.4 },

  // ============ 석사 (등록금 추후 전달 → null) ============
  // 일반대학원
  ...['경영학과','물류유통공영학과','부동산금융학과','호텔외식조리학과','경찰학과','행정학과','유아교육학과','문헌정보학과','문예창작학과','컴퓨터공학과','전기전자공학과','정보통신공학과','토목공학과','건축공학과','디자인학과','사진학과','뷰티미용학과','식품영양학과','의상학과','도시재생·부동산학과','문화콘텐츠학과','미래융합기술공학과','호텔관광경영학과','회계세무학과','방재안전학과'].map(d => ({admType:'신입학', degree:'석사', college:'일반대학원', dept:d, track:'한국어', tuition:null})),
  // 사회복지전문대학원
  {admType:'신입학', degree:'석사', college:'사회복지전문대학원', dept:'사회복지학과', track:'한국어', tuition:null},
  // 보건상담정책대학원
  ...['AI-X융합학과','보건의료관리학과','임상상담심리학과','정책학과','평생교육학과','한국어교육과','간호학과','임상언어치료학과','작업치료학과','창업학과','아동학과','스포츠지도학과','청소년교육·상담학과'].map(d => ({admType:'신입학', degree:'석사', college:'보건상담정책대학원', dept:d, track:'한국어', tuition:null})),
].flat();

// 필터 헬퍼: admType+degree+track 조합으로 가능한 (대학, 학과) 추출
function getTuitionColleges(admType, degree, track) {
  const filtered = TUITION_RECORDS.filter(r => r.admType === admType && r.degree === degree && r.track === track);
  const colleges = {};
  filtered.forEach(r => {
    if (!colleges[r.college]) colleges[r.college] = [];
    if (!colleges[r.college].find(d => d.name === r.dept)) {
      colleges[r.college].push({ name: r.dept, tuition: r.tuition, grades: r.grades || null });
    }
  });
  return Object.entries(colleges).map(([name, departments]) => ({ name, departments }));
}
// ==================== 광주대 학과 정보 (입학처 크롤링 2026-05-13) ====================
// 39개 학과 — 홈페이지 URL + YouTube 영상 (있는 학과만)
const DEPT_INFO = [
  // 보건복지대학
  { name: '보건행정학과', college: '보건복지대학', homepageUrl: 'https://medic.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=GJPvdL5Nt0Y'] },
  { name: '사회복지학부', college: '보건복지대학', homepageUrl: 'https://welfare.gwangju.ac.kr/', videos: [] },
  { name: '식품영양학과', college: '보건복지대학', homepageUrl: 'https://fn.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=byz7jhTsEVc','https://www.youtube.com/watch?v=g3OCx03S3mY'] },
  { name: '반려동물보건산업학과', college: '보건복지대학', homepageUrl: 'https://pethealth-industry.gwangju.ac.kr/', videos: [] },
  { name: '언어치료학과', college: '보건복지대학', homepageUrl: 'http://slp.gwangju.ac.kr/', videos: [] },
  { name: '응급구조학과', college: '보건복지대학', homepageUrl: 'https://emt.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=3xyVN2oMKx4'] },
  // 문화산업대학
  { name: '스포츠과학부', college: '문화산업대학', homepageUrl: 'https://sport.gwangju.ac.kr/', videos: [] },
  { name: '태권도학과', college: '문화산업대학', homepageUrl: 'https://gutkd.gwangju.ac.kr/', videos: [] },
  { name: '시각영상디자인학과', college: '문화산업대학', homepageUrl: 'http://vd.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=l7u6C0ZDl9I'] },
  { name: '산업디자인학과', college: '문화산업대학', homepageUrl: 'http://gdi.gwangju.ac.kr/', videos: [] },
  { name: '인테리어디자인학과', college: '문화산업대학', homepageUrl: 'http://gid.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=Zn6-p0yjPag'] },
  { name: '패션주얼리디자인학과', college: '문화산업대학', homepageUrl: 'https://fjd.gwangju.ac.kr/', videos: [] },
  { name: '뷰티미용학과', college: '문화산업대학', homepageUrl: 'http://beauty.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=xKNYrgRraFM','https://www.youtube.com/watch?v=WadbQLGn9c8'] },
  { name: '사진영상미디어학과', college: '문화산업대학', homepageUrl: 'http://www.gjuphoto.com/', videos: [] },
  { name: '문예창작과', college: '문화산업대학', homepageUrl: 'https://muncre.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=ofZANmlIIno'] },
  { name: '항공서비스학과', college: '문화산업대학', homepageUrl: 'https://airline.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=s7GqRBObUR0'] },
  { name: '호텔조리제과제빵학과', college: '문화산업대학', homepageUrl: 'https://jori.gwangju.ac.kr/', videos: [] },
  { name: '호텔관광경영학부', college: '문화산업대학', homepageUrl: 'https://htltour.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=M4x4WqxZBVs'] },
  { name: '사진영상학과', college: '문화산업대학', homepageUrl: 'http://www.gjuphoto.com/', videos: [] },
  // 인문사회과학대학
  { name: '청소년상담·평생교육학과', college: '인문사회과학대학', homepageUrl: 'https://ycle.gwangju.ac.kr/', videos: [] },
  { name: '심리학과', college: '인문사회과학대학', homepageUrl: 'https://psy.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=4M0rTmMJB2U'] },
  { name: '경찰행정학과', college: '인문사회과학대학', homepageUrl: 'https://police.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=b3tWnkUSpNo','https://www.youtube.com/watch?v=o3nVE245G3Q'] },
  { name: '소방행정학과', college: '인문사회과학대학', homepageUrl: 'https://fire.gwangju.ac.kr/', videos: [] },
  { name: '문헌정보학과', college: '인문사회과학대학', homepageUrl: 'https://dlis.gwangju.ac.kr/', videos: [] },
  { name: '경영학과', college: '인문사회과학대학', homepageUrl: 'http://biz.gwangju.ac.kr/', videos: [] },
  { name: '회계세무학과', college: '인문사회과학대학', homepageUrl: 'https://at.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=y2upI0xUe3c'] },
  { name: '무역유통학과', college: '인문사회과학대학', homepageUrl: 'https://ebiz.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=WiZQ_kI1g7w'] },
  { name: '도시·부동산학과', college: '인문사회과학대학', homepageUrl: 'https://re.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=qH2PxqJ3weA'] },
  { name: '사이버보안경찰학과', college: '인문사회과학대학', homepageUrl: 'https://cyfo.gwangju.ac.kr/', videos: [] },
  // 공과대학
  { name: '건축학과 (5년제)', college: '공과대학', homepageUrl: 'https://arc.gwangju.ac.kr/', videos: [] },
  { name: '건축공학과', college: '공과대학', homepageUrl: 'https://archieng.gwangju.ac.kr/', videos: [] },
  { name: '컴퓨터공학과', college: '공과대학', homepageUrl: 'http://cse.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=5SV5Vw384y8'] },
  { name: 'AI소프트웨어학과', college: '공과대학', homepageUrl: 'https://ai.gwangju.ac.kr/', videos: [] },
  { name: '전기공학과', college: '공과대학', homepageUrl: 'https://elec.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=szyDN6HiUvw'] },
  { name: '토목공학과', college: '공과대학', homepageUrl: 'https://civil.gwangju.ac.kr/', videos: [] },
  { name: '기계자동차공학과', college: '공과대학', homepageUrl: 'https://mechmotive.gwangju.ac.kr/', videos: ['https://www.youtube.com/watch?v=TlvrOABYxXk'] },
  // AI앙트십대학
  { name: '글로벌콘텐츠학부', college: 'AI앙트십대학', homepageUrl: 'https://gcc.gwangju.ac.kr/', videos: [] },
  { name: '창의융합학부', college: 'AI앙트십대학', homepageUrl: 'https://convergence.gwangju.ac.kr/', videos: [] },
  { name: '글로컬미래설계학부', college: 'AI앙트십대학', homepageUrl: 'https://gjfd.gwangju.ac.kr/', videos: [] },
  { name: '기초교양학부', college: 'AI앙트십대학', homepageUrl: 'https://bla.gwangju.ac.kr/', videos: [] },
];

// 단과대학 통합 홍보영상 — 학과별 영상 없을 때 fallback
const COLLEGE_VIDEOS = {
  '보건복지대학':    'https://www.youtube.com/watch?v=xWCan8FXcFo',
  '문화산업대학':    'https://www.youtube.com/watch?v=chviTvHvrr4',
  '인문사회과학대학': 'https://www.youtube.com/watch?v=4BMhvdQwbKI',
  '공과대학':       'https://www.youtube.com/watch?v=lumhatX1vkU',
  'AI앙트십대학':    'https://www.youtube.com/watch?v=Wm1z11E_V3Y',
};

// 단과대학 이모지
const COLLEGE_EMOJI = {
  '보건복지대학': '🏥',
  '문화산업대학': '🎨',
  '인문사회과학대학': '📚',
  '공과대학': '⚙️',
  'AI앙트십대학': '🚀',
};