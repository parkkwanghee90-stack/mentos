// src/data/englishSSOT.js
// SINGLE SOURCE OF TRUTH for English Curriculum Structure

export const ENGLISH_PHASES = {
  READING: {
    phases: ['QUESTION', 'INPUT', 'EXPLANATION'],
    ttsEnabled: {
      QUESTION: false,
      INPUT: false,
      EXPLANATION: true
    },
  },
  LISTENING: {
    phases: ['LISTEN_PROMPT', 'LISTEN_1', 'WAIT_INPUT', 'LISTEN_2', 'EXPLANATION', 'CHECK'],
    ttsEnabled: {
      LISTEN_PROMPT: false,
      LISTEN_1: false, // 듣기 음원 자체는 TTS 엔진이 아니라 별도 오디오 재생으로 간주
      WAIT_INPUT: false,
      LISTEN_2: false,
      EXPLANATION: true,
      CHECK: true
    }
  },
  VOCAB: {
    phases: ['EXPOSURE_1', 'MNEMONIC', 'EXPOSURE_2', 'EXAMPLE', 'TEST', 'RESULT'],
    timings: {
      EXPOSURE_1: 3, // 개당 3초
      MNEMONIC: 5,   // 개당 5초 (TTS 포함)
      EXPOSURE_2: 3, // 개당 3초
      EXAMPLE: 2,    // 개당 2초 (빠른 노출)
    },
    cardCount: 10,   // 세션당 10단어
    ttsEnabled: {
      EXPOSURE_1: false,
      MNEMONIC: true,
      EXPOSURE_2: false,
      EXAMPLE: false,
      TEST: false,
      RESULT: false
    }
  }
};

export const ENGLISH_GRADE_CONFIG = {
  middle1: {
    vocabLevel: '교육부 필수 기초',
    sentenceLength: 10,
    listeningSpeed: 0.8,
    explanationDepth: '기초 용어 중심',
  },
  middle2: {
    vocabLevel: '중등 일반',
    sentenceLength: 15,
    listeningSpeed: 0.9,
    explanationDepth: '기본 연결표현 중심',
  },
  middle3: {
    vocabLevel: '중등 심화/내신 고난도',
    sentenceLength: 20,
    listeningSpeed: 1.0,
    explanationDepth: '시험 핵심 포인트 중심',
  },
  high1: {
    vocabLevel: '고등 필수',
    sentenceLength: 25,
    listeningSpeed: 1.0,
    explanationDepth: '문장 성분 분석 중심',
  },
  high2: {
    vocabLevel: '수능/학평 기출',
    sentenceLength: 30,
    listeningSpeed: 1.1,
    explanationDepth: '글의 논리 구조 분석 중심',
  },
  high3: {
    vocabLevel: '수능 고난도/EBS',
    sentenceLength: 35,
    listeningSpeed: 1.1,
    explanationDepth: '오답 소거 및 시간 단축 중심',
    mode: 'EXAM',
  }
};

export const DIAGNOSIS_CONFIG = {
  maxQuestions: 5,
  silentQuestion: true,
  resultLocked: true, // TeacherSelect 강제 경유 여부
};
