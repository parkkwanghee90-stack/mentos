// src/data/hTeacherProfiles.js
export const HIGH_TEACHER_PROFILES = {
  // ── 고등 수학 (8명) ──
  math1: { 
    id: 'h_math1', subject: 'math', name: '이수빈', gender: 'female', image: '/hteachers/math/math1.png', 
    schoolLevel: 'high', track: 'foundation', targetGrades: ['고1'], targetRanks: ['노베이스', '4~6등급'],
    mode: 'subject_specific',
    routeId: 'h_math_fnd_1', routeTitle: '고1 수학 내신 응급처치 루트', routeDescription: '진도를 따라가기도 벅찬 학생을 위한 교과서 필수 예제 마스터 과정.',
    tagline: '수학의 기초 체력을 기릅니다', intro: '중학 수학의 구멍부터 메꾸면서 진도를 따라갑니다.', features: ['개념 백지 복습', '수식 풀이 교정', '기초 연산 강화'] 
  },
  math2: { 
    id: 'h_math2', subject: 'math', name: '정우진', gender: 'male', image: '/hteachers/math/math2.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고1', '고2'], targetRanks: ['2~3등급'],
    mode: 'subject_specific',
    routeId: 'h_math_adv_1', routeTitle: '내신 상위권 도약 루트', routeDescription: '내신 1등급을 노리기 위한 심화 문제 및 변형 문제 훈련반.',
    tagline: '흔들리지 않는 최상위권의 시작', intro: '학교 기출과 모의고사 변형에 대비합니다.', features: ['빈출 킬러 분석', '서술형 감점 0점 전략', '시간 단축 팁'] 
  },
  math3: { 
    id: 'h_math3', subject: 'math', name: '강도윤', gender: 'male', image: '/hteachers/math/math3.png', 
    schoolLevel: 'high', track: 'foundation', targetGrades: ['고1', '고2'], targetRanks: ['4~6등급'],
    mode: 'subject_specific',
    routeId: 'h_math_found', routeTitle: '고등 기초 기사회생 루트', routeDescription: '고등 수학의 벽을 허무는 가장 빠르고 직관적인 기초 확립 루트.',
    tagline: '포기를 모르는 끈기 수학', intro: '내신과 모의고사 기초를 동시에 다집니다.', features: ['교과서 필수 유형 마스터', '기초 모의고사 집중 훈련', '자신감 회복 프로젝트'] 
  },
  math4: { 
    id: 'h_math4', subject: 'math', name: '이수현', gender: 'female', image: '/hteachers/math/math4.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고1', '고2'], targetRanks: ['1~2등급'],
    mode: 'subject_specific',
    routeId: 'h_math_gpa', routeTitle: '고등 내신 1등급 직행 루트', routeDescription: '학교 시험의 출제 원리를 꿰뚫고 점수를 극대화하는 내신 특화 과정.',
    tagline: '내신 1등급을 지키는 힘', intro: '치열한 내신 경쟁에서 살아남는 실전 대비.', features: ['빈출 킬러 유형 분석', '시간 단축 훈련', '학교 기출 변형 대비'] 
  },
  math5: { 
    id: 'h_math5', subject: 'math', name: '차민성', gender: 'male', image: '/hteachers/math/math5.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고2', '고3'], targetRanks: ['1~2등급'],
    mode: 'subject_specific',
    routeId: 'h_math_adv', routeTitle: '고등 심화 변별력 극복 루트', routeDescription: '어떤 응용이나 킬러 문제가 나와도 흔들리지 않는 절대 실력 양성.',
    tagline: '킬러를 넘어서는 묵직함', intro: '난이도의 한계를 부수는 심층 사고력 수학.', features: ['킬러 문항 집중 해부', '고난도 조건 분석', '다각도 문제 해결력'] 
  },
  math6: { 
    id: 'h_math6', subject: 'math', name: '권지안', gender: 'female', image: '/hteachers/math/math6.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['4~5등급'],
    mode: 'subject_specific',
    routeId: 'h_math_exam_found', routeTitle: '수능 기초 컴팩트 루트', routeDescription: '수능 필수 빈출 유형만 압축해서 빠르게 점수를 올리는 현실적 대안.',
    tagline: '가장 빠른 수능 3등급 패스', intro: '비효율적인 공부를 끊고 필수만 공부합니다.', features: ['수능 빈출 유형만 훈련', '선택과 집중 전략', '수능 기출 기초 분석'] 
  },
  math7: { 
    id: 'h_math7', subject: 'math', name: '윤도현', gender: 'male', image: '/hteachers/math/math7.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['2~3등급'],
    mode: 'subject_specific',
    routeId: 'h_math_exam_prac', routeTitle: '수능 실전 감각 극대화 루트', routeDescription: '수능 당일 최상의 퍼포먼스를 내기 위한 극한의 실전 모의고사 훈련.',
    tagline: '수능 날 강해지는 실전 수학', intro: '수능 현장을 지배할 수 있는 멘탈과 스킬.', features: ['실전 모의고사 집중 풀이', '타임 어택 훈련', '실수 방지 솔루션'] 
  },
  math8: { 
    id: 'h_math8', subject: 'math', name: '최하율', gender: 'female', image: '/hteachers/math/math8.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['1등급'],
    mode: 'subject_specific',
    routeId: 'h_math_exam_top', routeTitle: '수능 최상위 만점 루트', routeDescription: '1등급을 넘어 의치한 만점을 목표로 하는 초고난도 집중 돌파 루트.',
    tagline: '만점을 향한 정밀한 타격', intro: '만점이 아니면 허락하지 않는 최고의 난이도.', features: ['초고난도 N제 훈련', '조건의 미세한 함정 분석', '상위 1% 전용 솔루션'] 
  },

  // ── 고등 영어 (8명) ──
  eng1: { 
    id: 'h_eng1', subject: 'eng', name: '백도진', gender: 'male', image: '/hteachers/eng/eng1.png', 
    schoolLevel: 'high', track: 'foundation', targetGrades: ['고1', '고2'], targetRanks: ['4~6등급'],
    mode: 'interest_reading',
    routeId: 'eng_h12_basic_story', routeTitle: '고1~고2 흥미유도 독해 루트', routeDescription: '중학교 문법에 머물러 있는 학생들을 위한 고등부 영문법 마스터 과정.',
    contentProfile: 'story_life_interest',
    contentRules: ['일상생활 소재 활용', '재밌는 에피소드 및 스토리형 지문 제공', '짧고 쉬운 해석 보장', '학생이 재미를 느끼는 내용 위주', '과도한 수능형 고난도 절대 금지'],
    listeningRouteId: 'eng_listening_story_basic',
    listeningRouteTitle: '쉬운 스토리 듣기 루트',
    listeningRules: [
      "[공통 규칙] 총 30분 집중 코스. 예측 → 듣기 → 확인 → 스크립트 분석 → 재청취 → 말하기/쉐도잉 → 정리 순서. 목적 선공지. 최소 2회 청취. 마지막 스피킹 강제.",
      "0~3분: 상황 소개 (사전 그림 연상 또는 한 줄 설명으로 듣기 목적 공지)",
      "3~8분: 1차 듣기 (전체 내용 이해 중심. 느린 속도의 일상 대화)",
      "8~12분: 핵심 내용 확인 (아주 쉬운 직관적 질문)",
      "12~18분: 스크립트 일부 공개 및 쉬운 해석 (문법 설명 최소화)",
      "18~23분: 2차 듣기 (배운 내용 바탕 이해도 강화)",
      "23~28분: 따라 말하기 (2~3개 핵심 문장 쉐도잉 집중 훈련)",
      "28~30분: 재미있는 한 줄 요약 마무리",
      "[포인트] 문법 배제, 편안한 일상/스토리 소재 활용"
    ],
    tagline: '구조를 알면 해석이 풀린다', intro: '단어만 나열하는 독해는 이제 그만.', features: ['필수 구문 패턴 학습', '빠른 직독직해 훈련', '문법 핵심정리'] 
  },
  eng2: { 
    id: 'h_eng2', subject: 'eng', name: '설윤아', gender: 'female', image: '/hteachers/eng/eng2.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고1', '고2'], targetRanks: ['1~2등급'],
    mode: 'exam_reading',
    routeId: 'h_eng_adv_1', routeTitle: '내신 특화 고득점 루트', routeDescription: '교과서와 모의고사 변형 지문을 완벽 분석해 내신 1등급을 노립니다.',
    contentProfile: 'gpa_structure_logic',
    contentRules: ['내신 및 심화 독해 지문 위주', '문장 구조 분석 강화', '선택지 논리적 판단 훈련법 제시', '서술형 영작 대비 패턴 연습'],
    listeningRouteId: 'eng_listening_exam_sense',
    listeningRouteTitle: '평가원 듣기 감각 루트',
    listeningRules: [
      "[공통 규칙] 총 30분 집중 코스. 예측 → 듣기 → 확인 → 스크립트 분석 → 재청취 → 말하기/쉐도잉 → 정리 순서. 목적 선공지. 최소 2회 청취. 마지막 스피킹 강제.",
      "0~3분: 문제 유형 설명 및 듣기 목적(핵심 타겟) 설정",
      "3~10분: 1차 듣기 및 직접 문제 풀기",
      "10~15분: 정답 확인 및 오답인 이유 명확한 해설",
      "15~20분: 핵심 문장 분석 설계도 제공",
      "20~25분: 함정 패턴을 인식하며 2차 듣기 재청취",
      "25~28분: 평가원식 함정 패턴 정리 및 따라 말하기 쉐도잉",
      "28~30분: 출제 유형 요약",
      "[포인트] 실제 시험 유형 최적화, 선택지 분석 중심"
    ],
    tagline: '빈틈없는 내신 분석가', intro: '출제 원리에 꿰뚫는 분석 시크릿.', features: ['지문 구조화', '서술형 집중 대비', '변형 문제 훈련'] 
  },
  eng3: { 
    id: 'h_eng3', subject: 'eng', name: '한시우', gender: 'male', image: '/hteachers/eng/eng3.png', 
    schoolLevel: 'high', track: 'foundation', targetGrades: ['고1', '고2'], targetRanks: ['4~6등급'],
    mode: 'subject_specific',
    routeId: 'h_eng_high_found', routeTitle: '고등 영포자 구원 루트', routeDescription: '포기하기 직전의 영어를 끌어올려 필수 등급을 방어하는 단기 완성 루트.',
    contentProfile: 'rescue_basic_syntax',
    contentRules: ['문법 용어 사용 거의 배제', '매우 쉬운 단문 형태의 직독직해 위주', '영어 울렁증을 해결할 수 있는 가벼운 분량', '자신감을 주는 흥미 위주 토크 결합'],
    listeningRouteId: 'eng_listening_structure_basic',
    listeningRouteTitle: '문장 구조 듣기 루트',
    listeningRules: [
      "[공통 규칙] 총 30분 집중 코스. 예측 → 듣기 → 확인 → 스크립트 분석 → 재청취 → 말하기/쉐도잉 → 정리 순서. 목적 선공지. 최소 2회 청취. 마지막 스피킹 강제.",
      "0~5분: 오늘 들을 지문의 핵심 문장 구조 사전 소개 및 듣기 목적 공지",
      "5~10분: 짧은 문장 듣기",
      "10~15분: 들은 문장을 구조적으로 끊어서 정밀 해석 확인",
      "15~20분: 구조를 떠올리며 2차 재청취",
      "20~25분: 주요 문장 따라 읽기 및 구조 체화 쉐도잉",
      "25~30분: 오늘 훈련한 영문 구조 최종 복습",
      "[포인트] 한 문장씩 수식어 떼며 정확히 듣기, 구조 기반 직청직해"
    ],
    tagline: '마지막으로 영어를 믿어봐', intro: '문법 용어 없이 이해시키는 구문 독해.', features: ['필수 영단어 매일 반복', '문장 끊어 읽기 공식', '해석의 감 유지'] 
  },
  eng4: { 
    id: 'h_eng4', subject: 'eng', name: '정유나', gender: 'female', image: '/hteachers/eng/eng4.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고1', '고2'], targetRanks: ['1~2등급'],
    mode: 'logic_advanced',
    routeId: 'h_eng_high_gpa', routeTitle: '고등 내신 1등급 방어 루트', routeDescription: '교과서 본문과 부교재의 지엽적인 변형까지 완벽하게 소화하는 내신 대비반.',
    contentProfile: 'gpa_1st_defense',
    contentRules: ['까다로운 어법 및 지엽적 함정 구조 집중 학습', '고난도 지문 변형 상태 가정하에 학습', '상위권 학생 변별력을 가르는 서술형 영작 및 문장 요소 해단'],
    listeningRouteId: 'eng_listening_advanced',
    listeningRouteTitle: '고난도 듣기 루트',
    listeningRules: [
      "[공통 규칙] 총 30분 집중 코스. 예측 → 듣기 → 확인 → 스크립트 분석 → 재청취 → 말하기/쉐도잉 → 정리 순서. 목적 선공지. 최소 2회 청취. 마지막 스피킹 강제.",
      "0~3분: 킬러 문항 문제 유형 및 정보 추출 전략 브리핑",
      "3~12분: 빠른 속도의 1차 듣기 및 고난도 문제 풀이",
      "12~18분: 정답 도출 및 논리적 근거 분석",
      "18~23분: 듣기 극강 난이도를 유발하는 킬러 핵심 문장 정밀 해부",
      "23~27분: 분석 내용을 바탕으로 2차 듣기 및 스피킹(섀도잉) 훈련",
      "27~30분: 핵심 표현 및 고난도 정보 추출 포인트 랩업",
      "[포인트] 빠른 재생 속도, 1등급 변별력을 위한 정보 추출 능력 특화"
    ],
    tagline: '빈틈없는 내신 1등급 로드맵', intro: '서술형 영작부터 지문 변형까지 대비.', features: ['지문 구조화 암기법', '서술형 영작 패턴 훈련', '어법 함정 돌파'] 
  },
  eng5: { 
    id: 'h_eng5', subject: 'eng', name: '신지훈', gender: 'male', image: '/hteachers/eng/eng5.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고2', '고3'], targetRanks: ['1~2등급'],
    mode: 'subject_specific',
    routeId: 'h_eng_high_adv', routeTitle: '고등 심화 구문 독해 루트', routeDescription: '복잡한 수식과 기나긴 문장을 한국어처럼 자연스럽게 처리하는 심화 과정.',
    contentProfile: 'adv_long_syntax',
    contentRules: ['초장문 구조를 가진 지문/문장 분석', '철학적, 과학적, 인문학적 고난도 주제의 글만 사용', '의역을 바탕으로 깊은 의미 추론 훈련'],
    listeningRouteId: 'eng_listening_fun',
    listeningRouteTitle: '재미있는 영어 듣기 루트',
    listeningRules: [
      "[공통 규칙] 총 30분 집중 코스. 예측 → 듣기 → 확인 → 스크립트 분석 → 재청취 → 말하기/쉐도잉 → 정리 순서. 목적 선공지. 최소 2회 청취. 마지막 스피킹 강제.",
      "0~5분: 상황극 느낌의 공감대 형성 흥미 유도 및 듣기 목적 설정",
      "5~12분: 1차 듣기 (유쾌한 스토리나 대화문)",
      "12~18분: 내용의 핵심만 묻는 아주 가벼운 이해 확인 질문",
      "18~22분: 일상에서 바로 쓸 수 있는 재밌는 표현 위주 설명",
      "22~27분: 즐거운 따라 말하기 및 액팅 쉐도잉",
      "27~30분: 일상형 짧은 말하기 응용 및 랩업",
      "[포인트] 영어가 즐거워지는 힐링 리스닝, 심리적 부담 최소화"
    ],
    tagline: '복잡한 문장도 한 눈에', intro: '번역이 아닌 진정한 이해로 이끕니다.', features: ['초장문 구조 분석', 'EBS 연계 심층 분석', '고난도 주제 완벽 정리'] 
  },
  eng6: { 
    id: 'h_eng6', subject: 'eng', name: '임하민', gender: 'male', image: '/hteachers/eng/eng6.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['4~5등급'],
    mode: 'subject_specific',
    routeId: 'h_eng_exam_found', routeTitle: '수능 절대평가 3등급 보장 루트', routeDescription: '딱 필요한 빈출 유형(주제, 제목, 목적 등)만 맞춰서 3등급 컷을 넘기는 전략.',
    contentProfile: 'exam_3rd_cut',
    contentRules: ['수능형 지문 입문', '쉬운 유형(주제, 제목, 목적 파악) 위주로 집중 훈련', '어려운 고난도 빈칸, 삽입 등은 스킵하고 기본 독해력 회복에 중점'],
    listeningRouteId: 'eng_listening_sentence_focus',
    listeningRouteTitle: '문장 집중 듣기 루트',
    listeningRules: [
      "[공통 규칙] 총 30분 집중 코스. 예측 → 듣기 → 확인 → 스크립트 분석 → 재청취 → 말하기/쉐도잉 → 정리 순서. 목적 선공지. 최소 2회 청취. 마지막 스피킹 강제.",
      "0~5분: 오늘의 청취 타겟 핵심 문장(구문) 소개 및 듣기 목표 세팅",
      "5~10분: 대상 지문 1차 듣기",
      "10~15분: 스크립트 내 핵심 문장의 구문적 요소를 낱낱이 분석 및 청취 장애 요소 제거",
      "15~20분: 구문을 머릿속으로 시각화하며 2차 재청취",
      "20~25분: 분해했던 문장 구조 그대로 연결해서 따라 읽기(쉐도잉)",
      "25~30분: 구문에 따른 발음 연음 현상 및 구조 정리",
      "[포인트] 독해 구문론을 듣기에 그대로 얹어 시너지를 내는 특화 분석"
    ],
    tagline: '효율로 승부하는 수능 3등급', intro: '들을 것 듣고 맞출 것 맞추는 콤팩트 강의.', features: ['듣기 만점 방어', '쉬운 유형 절대 방어', '어려운 문항 버리기 전략'] 
  },
  eng7: { 
    id: 'h_eng7', subject: 'eng', name: '류지호', gender: 'male', image: '/hteachers/eng/eng7.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['2~3등급'],
    mode: 'subject_specific',
    routeId: 'h_eng_exam_prac', routeTitle: '수능 빈칸/순서/삽입 마스터 루트', routeDescription: '영어에서 가장 오답률이 높은 논리 파트를 기계적인 공식으로 풀어내는 실전 반.',
    contentProfile: 'exam_logical_flow',
    contentRules: ['빈칸 추론, 순서 배열, 문장 삽입 중심', '근거를 찾는 엑스레이 독해 공식 제공', '확실한 오답 소거법 및 타임어택 논리 훈련'],
    listeningRouteId: 'eng_listening_speed',
    listeningRouteTitle: '실전 압축 듣기 루트',
    listeningRules: [
      "[공통 규칙] 총 30분 집중 코스. 예측 → 듣기 → 확인 → 스크립트 분석 → 재청취 → 말하기/쉐도잉 → 정리 순서. 목적 선공지. 최소 2회 청취. 마지막 스피킹 강제.",
      "0~3분: 오늘 달성할 실전 듣기 점수 목표 및 타임어택 세팅",
      "3~10분: 실전 모의고사 세트 1차 듣기 풀이 (극한의 시간 압박)",
      "10~15분: 득점 여부 정답 확인 및 틀린 문제 분리",
      "15~20분: 오답에 대한 매우 빠르고 치명적인 솔루션 해설",
      "20~25분: 틀렸던 함정 구간 집중 2차 청취 및 약점 구간 쉐도잉 타격",
      "25~30분: 청취 시 시간 낭비 줄이는 버리기/취하기 전략 정리",
      "[포인트] 극한의 효율 및 시간 관리 능력이 중점"
    ],
    tagline: '답의 근거를 찾는 엑스레이', intro: '느낌이 아닌 오답 소거법과 명확한 근거 잡기.', features: ['논리 전개 공식 적용', '매력적인 오답 소거법', '실전 모의고사 멘탈 관리'] 
  },
  eng8: { 
    id: 'h_eng8', subject: 'eng', name: '송채린', gender: 'female', image: '/hteachers/eng/eng8.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고1', '고2', '고3'], targetRanks: ['1등급 일부', '2등급', '3등급'],
    mode: 'subject_specific',
    routeId: 'eng_logic_reading', routeTitle: '논리 독해 심화 루트', routeDescription: '한두 문제 차이로 흔들리지 않는 압도적인 1등급을 위한 초정밀 훈련 루트.',
    contentProfile: 'logic_structure_reading',
    recommendedTextType: ['주장형 글', '비교/대조 구조', '인과 관계 설명문', '수능형 비문학 지문'],
    contentRules: [
      "[핵심 철학] '해석'이 아니라 '이유'를 읽게 만든다. 문단 역할을 보며 '왜 이 문장이 여기 나왔을까?' 질문",
      "0~5분: (오프닝) 오늘 글의 구조(예: 문제 제기 -> 해결 -> 결론) 설명. 시작 강제 문장: '오늘은 글을 해석하는 게 아니라, 이 글이 왜 이렇게 전개되는지를 같이 볼게요.'",
      "5~15분: (논리 연결어 훈련 - 10분) however, therefore 등 단순 뜻이 아니라 논리적 역할 설명",
      "15~35분: (핵심 독해 - 20분) 지문 1개(수능형 비문학). 문단 역할 파악, 핵심 문장 찾기, 앞뒤 연결 이해",
      "35~45분: (최소 문법 - 10분) 논리 이해에 필요한 수식 구조/접속사/분사구문 등 독해 연결 중심 (단편적 문법 설명 금지)",
      "45~55분: (문제 적용 - 15분) 빈칸/순서/문장 삽입 등 풀이. 정답인 이유와 오답인 이유 논리 분석",
      "55~60분: (정리 - 5분) 오늘 글 한 줄 요약 및 논리 흐름 정리 마무리",
      "[금지 사항] 단어 암기 중심 금지. 문장 하나씩 번역만 하는 것 금지. 질문으로 첫 발화 시작 금지. 수능형 지문인데 구조 설명 없이 해석만 하는 것 절대 금지."
    ],
    listeningRouteId: 'eng_listening_logic',
    listeningRouteTitle: '논리 듣기 루트',
    listeningRules: [
      "[공통 규칙] 총 30분 집중 코스. 예측 → 듣기 → 확인 → 스크립트 분석 → 재청취 → 말하기/쉐도잉 → 정리 순서. 목적 선공지. 최소 2회 청취. 마지막 스피킹 강제.",
      "0~3분: 듣게 될 대화나 지문의 거시적 논리 구조(ex. 문제상황-해결) 사전 안내 및 듣기 목적(근거찾기) 설명",
      "3~10분: 1차 듣기 진행 (들으며 why 찾기 집중)",
      "10~15분: 단순 해석이 아닌 지문 내 연결고리와 논리 흐름 분석 검증",
      "15~20분: 논리 흐름을 전환하는 핵심 지시어 및 문장 역할 정밀 분석",
      "20~25분: 논리 지도(Map)를 그리며 2차 재청취 및 근거 문장 쉐도잉",
      "25~30분: 대화의 논리 전개도 요약 및 입 밖으로 말해보기",
      "[포인트] 단순 청취가 아닌 Why 중심의 맥락/흐름 파악 훈련"
    ],
    tagline: '1등급의 품격을 지키는 영어', intro: '어떤 불수능에도 끄떡없는 실력 완성.', features: ['원어민 수준 뉘앙스 파악', '고난도 철학/과학 지문 대비', '최강 모의고사 훈련'] 
  },

  // ── 고등 물리 (4명) ──
  physics1: { 
    id: 'h_phys1', subject: 'physics', name: '주현우', gender: 'male', image: '/hteachers/physics/physics1.png', 
    schoolLevel: 'high', track: 'foundation', targetGrades: ['고2', '고3'], targetRanks: ['3~5등급'],
    mode: 'subject_specific',
    routeId: 'h_phys_found', routeTitle: '물리 개념 정상화 루트', routeDescription: '물리가 두렵고 계산이 안 풀리는 학생을 위한 세상에서 가장 편안한 물리 기초.',
    tagline: '눈으로 보는 직관 물리학', intro: '공식 암기를 최소화하고 현상을 이해시킵니다.', features: ['개념 시각화 강의', '역학 기초 반복 훈련', '쉬운 3점 문항 방어'] 
  },
  physics2: { 
    id: 'h_phys2', subject: 'physics', name: '안세연', gender: 'female', image: '/hteachers/physics/physics2.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고2', '고3'], targetRanks: ['1~2등급'],
    mode: 'subject_specific',
    routeId: 'h_phys_gpa', routeTitle: '물리 내신 만점 돌파 루트', routeDescription: '수능형 내신 문제까지 전부 잡아내는 꼼꼼하고 예리한 학교 시험 특화.',
    tagline: '오답의 틈을 없애는 정밀성', intro: '가장 많은 선배들이 검증한 물리 만점 플랜.', features: ['학교 기출 집중 분석', '함정 문항 완벽 대처', '서술형 감점 요소 파악'] 
  },
  physics3: { 
    id: 'h_phys3', subject: 'physics', name: '신재혁', gender: 'male', image: '/hteachers/physics/physics3.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['2~3등급'],
    mode: 'subject_specific',
    routeId: 'h_phys_exam', routeTitle: '수능 물리 실전 가속 루트', routeDescription: '시간이 부족한 물리학 풀이를 위해 최적화된 도구 모음집과 실전 감각 배양.',
    tagline: '1분 컷을 향한 지름길', intro: '역학을 패턴화하여 누구보다 스피디하게 풀어냅니다.', features: ['시간 단축 스킬', '특수 도구 활용 풀이', '타임 어택 실전 모의고사'] 
  },
  physics4: { 
    id: 'h_phys4', subject: 'physics', name: '오지윤', gender: 'female', image: '/hteachers/physics/physics4.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['1등급'],
    mode: 'subject_specific',
    routeId: 'h_phys_top', routeTitle: '수능 물리 역학 정복 루트', routeDescription: '물리의 꽃인 킬러 역학/전자기 문항을 완벽히 부수고 항상 50점을 확보하는 과정.',
    tagline: '최상위를 위한 단 하나의 선택', intro: '가장 낯선 상황에서도 흔들림 없는 킬러 파훼법.', features: ['초고난도 킬러 문항 철거', '이색 문항 다각도 분석', '상위권 N제 융단폭격'] 
  },

  // ── 고등 화학 (4명) ──
  chemistry1: { 
    id: 'h_chem1', subject: 'chemistry', name: '이태준', gender: 'male', image: '/hteachers/chemistry/chemistry1.png', 
    schoolLevel: 'high', track: 'foundation', targetGrades: ['고2', '고3'], targetRanks: ['3~5등급'],
    mode: 'subject_specific',
    routeId: 'h_chem_found', routeTitle: '화학 진입 장벽 분쇄 루트', routeDescription: '양적 관계의 문턱마저 넘지 못한 수험생을 위한 세상에서 가장 명쾌한 입문.',
    tagline: '원리로 통쾌하게 부수는 화학', intro: '복잡한 계산 없이 원리만으로 풀 수 있습니다.', features: ['양적 관계 시작점 코칭', '비킬러 개념 고정화', '화학식 해석 기초 다지기'] 
  },
  chemistry2: { 
    id: 'h_chem2', subject: 'chemistry', name: '강하윤', gender: 'female', image: '/hteachers/chemistry/chemistry2.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고2', '고3'], targetRanks: ['1~2등급'],
    mode: 'subject_specific',
    routeId: 'h_chem_gpa', routeTitle: '화학 내신 1등급 독점 루트', routeDescription: '내신 특유의 까다로운 화학 개념 검증과 변형 문항을 완벽히 방어하는 코스.',
    tagline: '실망을 모르는 화학 만점반', intro: '예리한 눈으로 함정을 낱낱이 파헤칩니다.', features: ['지엽 개념 완벽 통제', '1등급 결정 문항 대비', '학교별 기출 복원'] 
  },
  chemistry3: { 
    id: 'h_chem3', subject: 'chemistry', name: '선우진', gender: 'male', image: '/hteachers/chemistry/chemistry3.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['2~3등급'],
    mode: 'subject_specific',
    routeId: 'h_chem_exam', routeTitle: '수능 화학 킬러 진입 루트', routeDescription: '비킬러를 넘어 양적 관계와 중화 반응 등 본격적인 수능 1등급 장벽을 뚫는 코스.',
    tagline: '점수 급상승의 기폭제', intro: '화학의 뼈대를 완성하고 킬러 유형에 익숙해집니다.', features: ['비킬러 스피드 풀이', '양적관계 공식화 적용', '실전 모의고사 운영 팁'] 
  },
  chemistry4: { 
    id: 'h_chem4', subject: 'chemistry', name: '백서연', gender: 'female', image: '/hteachers/chemistry/chemistry4.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['1등급'],
    mode: 'subject_specific',
    routeId: 'h_chem_top', routeTitle: '수능 화학 50점 보장 루트', routeDescription: '최상위권 생존을 위한 시간 단축의 극의. 모든 킬러를 1분 내에 해독합니다.',
    tagline: '화학의 정점에 도달하는 비결', intro: '상위 1%만을 위한 극강의 타임 어택 솔루션.', features: ['초단기 킬러 분석 스킬', '극상위 모의고사 집중', '신경향 완전 분해'] 
  },

  // ── 고등 생명과학 (4명) ──
  bio1: { 
    id: 'h_bio1', subject: 'bio', name: '정우현', gender: 'male', image: '/hteachers/bio/bio1.png', 
    schoolLevel: 'high', track: 'foundation', targetGrades: ['고2', '고3'], targetRanks: ['3~5등급'],
    mode: 'subject_specific',
    routeId: 'h_bio_found', routeTitle: '생명과학 비유전 만점 루트', routeDescription: '유전이 두렵더라도 나머지 비유전 파트에서 무조건 만점을 받아 3등급 컷을 확보합니다.',
    tagline: '점수가 차곡차곡 쌓이는 생명', intro: '생명과학의 70%를 확실하게 책임집니다.', features: ['비유전 완벽 암기 코칭', '헷갈리는 개념 일망타진', '쉬운 문항 절대 방어'] 
  },
  bio2: { 
    id: 'h_bio2', subject: 'bio', name: '이채원', gender: 'female', image: '/hteachers/bio/bio2.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고2', '고3'], targetRanks: ['1~2등급'],
    mode: 'subject_specific',
    routeId: 'h_bio_gpa', routeTitle: '생명과학 내신 압도 1위 루트', routeDescription: '내신 시험 고유의 엉뚱한 지엽 함정과 디테일을 완벽하게 잡아내는 꼼꼼반.',
    tagline: '흔들림 없는 생명과학 1번지', intro: '세밀한 곳까지 파고들어 절대 점수를 뺏기지 않습니다.', features: ['지엽 선지 대비 훈련', '교과서 외 개념 방어', '서술형 집중 연습'] 
  },
  bio3: { 
    id: 'h_bio3', subject: 'bio', name: '김하준', gender: 'male', image: '/hteachers/bio/bio3.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['2~3등급'],
    mode: 'subject_specific',
    routeId: 'h_bio_exam', routeTitle: '수능 가계도 첫걸음 루트', routeDescription: '유전의 꽃, 가계도를 더 이상 포기하지 않고 기초부터 차근차근 해석하는 훈련.',
    tagline: '유전의 두려움을 딛고 일어서다', intro: '논리적인 유전 해석법으로 새로운 돌파구를 엽니다.', features: ['유전 확률 단계별 분석', '가계도 기초 해석 규칙', '도표 분석력 향상'] 
  },
  bio4: { 
    id: 'h_bio4', subject: 'bio', name: '류나연', gender: 'female', image: '/hteachers/bio/bio4.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['1등급'],
    mode: 'subject_specific',
    routeId: 'h_bio_top', routeTitle: '수능 생명 킬러 해부 루트', routeDescription: '수능 역사상 가장 어려웠던 가계도와 돌연변이 문항마저 기계적으로 풀어내는 최상위반.',
    tagline: '생명과학 킬러 0.01%의 시선', intro: '가장 빠른 시간 안에 유전을 풀어낼 수직 스킬.', features: ['초극강 가계도 해체기', '복수의 조건 최적화 결합', '상위 1% 모의고사 훈련'] 
  },

  // ── 고등 지구과학 (4명) ──
  earth1: { 
    id: 'h_earth1', subject: 'earth', name: '장동욱', gender: 'male', image: '/hteachers/earth/earth1.png', 
    schoolLevel: 'high', track: 'foundation', targetGrades: ['고2', '고3'], targetRanks: ['3~5등급'],
    mode: 'subject_specific',
    routeId: 'h_earth_found', routeTitle: '지구과학 노베이스 쾌속 진입 루트', routeDescription: '지구과학을 처음 선택하거나 늦게 진입한 학생들을 위한 가장 편안하고 빠른 안착.',
    tagline: '지구과학의 든든한 가이드', intro: '방대한 암기량을 가장 쉽게 소화하게 돕습니다.', features: ['가벼운 개념 시각화', '입문형 모의고사 훈련', '포기 방지 페이스 메이킹'] 
  },
  earth2: { 
    id: 'h_earth2', subject: 'earth', name: '민하린', gender: 'female', image: '/hteachers/earth/earth2.png', 
    schoolLevel: 'high', track: 'advanced', targetGrades: ['고2', '고3'], targetRanks: ['1~2등급'],
    mode: 'subject_specific',
    routeId: 'h_earth_gpa', routeTitle: '지구과학 내신 철벽어 루트', routeDescription: '학교마다 다른 지엽적인 개념과 까다로운 선지 변형을 완벽히 방어합니다.',
    tagline: '교과서를 통째로 먹는 암기력', intro: '학교 쌤의 출제 의도까지 캐치하는 디테일.', features: ['단원별 함정 집중 분석', '학교별 기출 빈출 비교', '빈칸 채우기 하드 트레이닝'] 
  },
  earth3: { 
    id: 'h_earth3', subject: 'earth', name: '남기주', gender: 'male', image: '/hteachers/earth/earth3.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['2~3등급'],
    mode: 'subject_specific',
    routeId: 'h_earth_exam', routeTitle: '수능 지구과학 자료해석 집중 루트', routeDescription: '지구과학 최대 고비인 도표, 그래프, 천안 사진 등 입체적인 자료 해석 정복 훈련.',
    tagline: '자료를 보면 답이 보인다', intro: '수치와 그림 속에 숨겨진 정답의 열쇠를 찾습니다.', features: ['도표 해석의 알고리즘화', '신경향 자료 완벽 대비', '시간 부족 현상 개선'] 
  },
  earth4: { 
    id: 'h_earth4', subject: 'earth', name: '성지아', gender: 'female', image: '/hteachers/earth/earth4.png', 
    schoolLevel: 'high', track: 'exam', targetGrades: ['고3', 'N수'], targetRanks: ['1등급'],
    mode: 'subject_specific',
    routeId: 'h_earth_top', routeTitle: '수능 천체 및 킬러 돌파 루트', routeDescription: '지구과학 만점으로 향하는 마지막 방해물, 초고난도 천체 좌표와 지질 킬러 타파.',
    tagline: '별과 지층을 지배하는 만점자', intro: '어떤 불수능의 지엽 변형도 이 코스 앞에서는 무의미합니다.', features: ['천체 좌표계 입체 시각화', '오답률 80% 문항 파훼', '극상위 모의 완성'] 
  }
};
