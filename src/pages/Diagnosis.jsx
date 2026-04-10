import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, Send, Volume2, VolumeX, Mic, MicOff, RotateCcw } from 'lucide-react';
import { getCurrentUnit } from '../services/curriculumEngine';
import { getLevelKey } from '../data/scienceCurriculum';
import { tutorChat } from '../services/openaiChatApi';
import { buildDiagnosisPrompt } from '../prompts/promptLibrary';
import { getProblemPolicy } from '../data/problemPolicies';
import { speakText, stopSpeaking, replaySpeaking } from '../services/ttsService';
import { recordAndTranscribe, stopRecording } from '../services/micService';
import { useAppContext } from '../context/AppContext';
import { getGradeBand } from '../engine/sessionEngine';
import { detectMathMode } from '../services/examModeEngine';
import TeacherAvatar from '../components/TeacherAvatar';
import './Diagnosis.css';
import './Classroom.css';

// ── Constants ──────────────────────────────────────────────────────────────────
const MAX_QUESTIONS = 5;

const SUBJECT_OPTIONS = [
  { id: 'math',        label: '수학' },
  { id: 'english',     label: '영어' },
  { id: 'physics',     label: '물리' },
  { id: 'chemistry',   label: '화학' },
  { id: 'biology',     label: '생명과학' },
  { id: 'earthScience',label: '지구과학' },
];

export default function Diagnosis() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setDiagnosisResult } = useAppContext();

  const isMonthlyTest = location.state?.isMonthlyTest || false;

  // ── Step 1: selection UI / Step 2: chat ─────────────────────────────────────
  const [step, setStep] = useState(1);

  const [selectedGrade,      setSelectedGrade]      = useState('');
  const [selectedSubject,    setSelectedSubject]    = useState('');
  const [selfReportedLevel,  setSelfReportedLevel]  = useState('');
  const [high3MathTrack,     setHigh3MathTrack]     = useState('');

  // ── Diagnosis chat state ────────────────────────────────────────────────────
  const [diagnosticData,   setDiagnosticData]   = useState(null);
  const [chatMessages,     setChatMessages]     = useState([]);
  const [askedQuestions,   setAskedQuestions]   = useState([]);
  const [input,            setInput]            = useState('');
  const [loading,          setLoading]          = useState(false);
  const [inferredLevel,    setInferredLevel]    = useState('');
  const [teacherStatus,    setTeacherStatus]    = useState('idle');
  const [ttsEnabled,       setTtsEnabled]       = useState(true);
  const [micActive,        setMicActive]        = useState(false);
  const [micError,         setMicError]         = useState(null);

  // ── SSOT question counter (ref = no stale-closure risk) ────────────────────
  // Tracks how many questions have been ASKED (not answered).
  // Range: 0 … MAX_QUESTIONS.
  // When questionsAsked === MAX_QUESTIONS the next user answer triggers
  // final evaluation, not another question.
  const questionsAskedRef = useRef(0);

  // phase: 'asking' | 'evaluating' | 'done'
  const [phase, setPhase] = useState('asking');

  const chatEndRef   = useRef(null);
  const lastSpokenRef = useRef('');

  const defaultTutor = {
    name: '진단 AI 세린',
    style: '구조/이미지 설명 및 다정함',
    quote: '"구조부터 차근차근 같이 보자!"'
  };

  // ── Scroll to bottom on new message ────────────────────────────────────────
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, loading]);

  // ── Auto-play TTS on new assistant message ──────────────────────────────────
  useEffect(() => {
    if (chatMessages.length === 0) return;
    const last = chatMessages[chatMessages.length - 1];
    if (last.role !== 'assistant' || last.isError) return;
    if (last.content === lastSpokenRef.current) return;
    
    // SSOT Rule: Question/Problem phase = No TTS
    if (last.silent) {
      console.log("[SSOT] Silent mode enabled for this message.");
      return;
    }

    lastSpokenRef.current = last.content;
    if (ttsEnabled) {
      setTeacherStatus('speaking');
      speakText(last.content, { onEnd: () => setTeacherStatus('idle') });
    }
  }, [chatMessages, ttsEnabled]);

  // ── TTS helpers ─────────────────────────────────────────────────────────────
  const handleReplay = () => {
    const last = chatMessages.filter(m => m.role === 'assistant').at(-1);
    if (!last) return;
    stopSpeaking();
    setTeacherStatus('speaking');
    replaySpeaking(last.content, { onEnd: () => setTeacherStatus('idle') });
  };

  const handleToggleTts = () => {
    if (ttsEnabled) stopSpeaking();
    setTtsEnabled(prev => !prev);
    setTeacherStatus('idle');
  };

  // ── Mic ────────────────────────────────────────────────────────────────────
  const handleMic = useCallback(async () => {
    setMicError(null);
    if (micActive) { stopRecording(); setMicActive(false); return; }
    stopSpeaking();
    setTeacherStatus('idle');
    setMicActive(true);
    try {
      const text = await recordAndTranscribe({
        maxMs: 8000,
        onStop:  () => setMicActive(false),
        onError: (msg) => { setMicActive(false); setMicError(msg); },
      });
      if (text) setInput(text);
    } catch (e) {
      setMicActive(false);
      setMicError(e.message || '음성 인식 실패');
    }
  }, [micActive]);

  // ── Build policy string (shared helper) ────────────────────────────────────
  const buildPolicyStr = (grade, subject, level) => {
    let overrideMode = isMonthlyTest ? 'EXAM' : 'NORMAL';
    if (subject === 'math') {
      const modeData = detectMathMode(new Date(), grade);
      overrideMode = modeData.mathMode === 'exam' ? 'EXAM' : 'NORMAL';
    }
    
    const policy = getProblemPolicy(grade, subject, level, overrideMode);
    return `\n\n[출제 정책 SSOT (매우 중요)]\n- 허용 문제 유형: ${policy.allowedProblemTypes.join(', ')}\n- 금지 문제 유형: ${(policy.forbiddenProblemTypes || []).join(', ')}\n- 질문 길이: ${policy.questionLength || 'medium'}\n- 계산 수준: ${policy.calculationLevel || 'none'}\n- 해설/설명 비중: ${policy.explanationWeight * 100}%\n- 원본 복제 금지: 학년/등급/유형/난도에 맞춰 완전히 새로운 형태의 문제를 생성(rebuild)할 것.\n- 반드시 객관식/단답식 등 시험 문제 형식(지문, 보기)을 완벽하게 갖출 것.\n- "기본 개념을 말해봐", "왜 그렇게 생각해?" 등 포괄적인 질문 및 회피(fallback) 절대 금지.`;
  };

  // ── STEP 1 → 2: Start diagnosis, ask Q1 ────────────────────────────────────
  const startDiagnosis = async () => {
    const data = getCurrentUnit({ subject: selectedSubject, grade: selectedGrade });
    let resolvedUnit = data?.unit;

    if (!resolvedUnit || resolvedUnit === '기본 개념') {
      if (selectedSubject === 'english') {
        resolvedUnit = ['고3', 'high3'].includes(selectedGrade)
          ? '수능 영어 독해 및 실전 모의고사'
          : `${selectedGrade} 영어 교과서 핵심 독해/문법`;
      } else {
        resolvedUnit = `${selectedGrade} ${SUBJECT_OPTIONS.find(o => o.id === selectedSubject)?.label} 종합 파악`;
      }
    }

    if (resolvedUnit === '기본 개념') {
      alert('단원 정보를 해석할 수 없습니다.');
      return;
    }

    const finalData = { ...data, unit: resolvedUnit };
    setDiagnosticData(finalData);

    const levelKey    = getLevelKey(selfReportedLevel);
    const subjectLabel = SUBJECT_OPTIONS.find(o => o.id === selectedSubject)?.label || selectedSubject;
    const introText   = `지금부터 ${selectedGrade} ${subjectLabel} 실력을 진단해볼게. 수준에 맞춘 시험형 문제로 바로 시작할 거야!`;

    setStep(2);
    setLoading(true);
    setChatMessages([{ id: Date.now(), role: 'assistant', content: introText }]);

    let mathModeVal = undefined;
    if (selectedSubject === 'math') {
      const modeData = detectMathMode(new Date(), selectedGrade);
      mathModeVal = modeData.mathMode;
    }

    const systemContext = buildDiagnosisPrompt({
      teacher: defaultTutor,
      grade: selectedGrade,
      subject: selectedSubject,
      unit: resolvedUnit,
      currentMonth: new Date().getMonth() + 1,
      levelKey,
      mathMode: mathModeVal,
    });

    const policyStr = buildPolicyStr(selectedGrade, selectedSubject, selfReportedLevel);

    let extraRule = '';
    if (selectedSubject === 'english' && ['고3', 'high3'].includes(selectedGrade)) {
      extraRule = '\n[🔥 고3 영어 특칙] 수능 모의고사 스타일(문맥 추론, 빈칸, 순서, 단락 요약 등) 시험 문제를 첫 문제부터 똑바로 출력하라. 인사말 대화나 실생활 영어 회화, 단순 단답형 문법 문제는 SSOT 기준 위반이므로 절대 금지한다.';
    }

    let firstQ = `[첫 진단 문제 출제 지시]\n반드시('${resolvedUnit}')에 입각하여 실제 시험이나 내신에 출제될 법한 '구체적이고 명확한 문제(객관식/단답 요구사항 포함)' 1개를 출제하세요.${extraRule}\n(포괄적 개념 초점 질문 금지, "왜 그렇게 생각해?", "기본 개념 말해봐" 류의 질문 절대 금지)\n인사나 부가 설명 없이 바로 문제부터 출력하세요.${policyStr}`;

    if (selectedSubject === 'math') {
      const isHigh3 = selectedGrade === '고3' || selectedGrade === 'high3';
      
      if (isHigh3) {
        const sourceRule = 
          selfReportedLevel === '1등급' ? '- 출처: 모의고사 상위 문제, N제 고난도 PDF\n- 목표: 킬러 문제 해결 능력' :
          selfReportedLevel === '2등급' ? '- 출처: 모의고사 문제, EBS 고난도 문제\n- 목표: 안정적인 2등급 유지' :
          selfReportedLevel === '3등급' ? '- 출처: 쉬운 4점, 어려운 3점, EBS 수능특강/수능완성\n- 목표: 3등급 → 2등급 진입' :
          '- 출처: 교재 PDF 기반 (어삼시쉬 등)\n- 목표: 기본기 복구, 3점 문제 확보';

        firstQ = `[고3 수학 1번 문제 출제 지시: 수능형 트랙]\n- 해당 트랙은 ${high3MathTrack || '수능'} 기준입니다.\n- 문항 난이도: 수능 수학 1~10번 수준의 '쉬운 문제'\n${sourceRule}\n- 실제 1~10번 객관식/단답형 형식으로 1문제를 출제하세요. 인사말은 생략합니다.`;
      } else {
        const isSupoja = selfReportedLevel === '4~5등급' || selfReportedLevel === '모름';
        if (isSupoja) {
          firstQ = `[진단 1번 문제 출제 지시: 수포자 트랙]\n- 학생 학년(${selectedGrade})을 완전히 무시하세요.\n- 가장 기초적인 F등급(초등/중등 기초 연산 및 단순 퍼즐) 수준에서 시작합니다.\n- 수식 계산보다는 직관적인 수리 '퍼즐 / 사고력' 문제 1개를 출제하세요.\n- 인사말 없이 바로 문제만 출력하세요.`;
        } else {
          firstQ = `[진단 1번 문제 출제 지시: 일반 트랙]\n- 1번 문제는 몸풀기용으로 **"퍼즐 / 사고력 문제"**를 출제합니다.\n- 현재 범위(${resolvedUnit})의 원리를 관통하는 가벼운 논리 퀴즈나 수학적 사고 문제를 1개 출제하세요.\n- 기존의 전형적인 계산 문제는 금지합니다.\n- 인사말 없이 바로 문제만 출력하세요.`;
        }
      }
    }
    try {
      const res = await tutorChat({
        teacher: defaultTutor,
        subject: selectedSubject,
        level: selfReportedLevel,
        messages: [
          { role: 'system', content: systemContext },
          { role: 'user',   content: firstQ },
        ],
      });

      if (res.ok) {
        // SSOT Rule: Question is silent
        setChatMessages([{ id: Date.now(), role: 'assistant', content: `${introText}\n\n${res.reply}`, silent: true }]);
        setAskedQuestions([res.reply]);
        questionsAskedRef.current = 1; // Q1 has been asked
        setPhase('asking');
      } else {
        setChatMessages([{ id: Date.now(), role: 'assistant', content: '⚠️ 예상치 못한 서버 문제. 초기화 후 다시 시도해주세요.', isError: true }]);
      }
    } catch (err) {
      console.error('Diagnosis start error:', err);
      setChatMessages([{ id: Date.now(), role: 'assistant', content: '⚠️ 서버 통신 오류. 초기화 후 다시 시도해주세요.', isError: true }]);
    }

    setLoading(false);
  };

  // ── Final evaluation → navigate to /teacher (NOT /class) ───────────────────
  const runFinalEvaluation = async (messages) => {
    setTeacherStatus('thinking');
    setPhase('evaluating');

    const isBandSubject = ['math', '수학', 'physics', '물리', 'chemistry', '화학', 'biology', '생명과학', 'earthScience', '지구과학'].includes(selectedSubject);
    
    let evaluationRule = '';
    if (isBandSubject) {
      evaluationRule = `- 공통 판정 규칙: [0개 정답/백지 → F / 1개 부분정답 → D / 1개 정답 → C- / 2개 정답 → C+ / 3개 턱걸이 정답 → B- / 3개 완전 정답 → B+ / 4개 정답 → A- / 5개 모두 정답 → A+]
(반드시 F, D, C-, C+, B-, B+, A-, A+ 중 하나의 밴드로 판정할 것)
- 결과 맨 마지막에 아래 명시적 포맷을 반드시 포함하세요:
[최종등급] X`;
    } else {
      evaluationRule = `- 공통 판정 규칙: [0~1개 정답 → 5등급 / 2개 정답 → 4등급 / 3개 정답 → 3등급 / 4개 정답 → 2등급 / 5개 정답 → 1등급]
(반드시 1등급, 2등급, 3등급, 4등급, 5등급, 6등급 중 하나로 판정할 것)
- 결과 맨 마지막에 아래 명시적 포맷을 반드시 포함하세요:
[최종등급] X등급`;
    }

    const evaluationPrompt = `[최종 진단 판정 (중요)]
학생이 제출한 ${MAX_QUESTIONS}문항의 정답률과 해설 능력을 토대로 최종 클래스를 결정하세요.
${evaluationRule}`;

    let finalGrade = selfReportedLevel;

    try {
      const evalRes = await tutorChat({
        teacher: defaultTutor,
        subject: selectedSubject,
        level: selfReportedLevel,
        messages: [...messages, { role: 'user', content: evaluationPrompt }],
      });

      if (evalRes.ok) {
        // [최종등급] B+ 또는 [최종등급] 3등급 등 모두 캡처
        const match = evalRes.reply.match(/\[최종등급\]\s*([^ \n\[\]]+)/);
        if (match?.[1]) {
           finalGrade = match[1].trim();
           // 만약 B+등급 처럼 잘못 나온 경우 뒤에 등급 글자 제거 (밴드 과목일 경우)
           if (isBandSubject && finalGrade.includes('등급')) {
              finalGrade = finalGrade.replace('등급', '');
           }
        }
        setInferredLevel(finalGrade);
        setChatMessages(prev => [...prev, {
          id: Date.now(), role: 'assistant',
          content: `진단이 모두 완료되었습니다.\n분석 결과: 예상 클래스는 **${finalGrade}** 입니다!\n\n진단 내용을 기반으로 맞춤형 선생님 결과를 준비했습니다.\n하단의 '선생님 배정 받기'를 눌러주세요.`,
        }]);
      } else {
        setInferredLevel(selfReportedLevel);
        setChatMessages(prev => [...prev, {
          id: Date.now(), role: 'assistant',
          content: '수고하셨습니다! 결과를 분석했습니다. 선생님 배정 화면으로 이동합니다.',
        }]);
      }
    } catch (e) {
      setChatMessages(prev => [...prev, {
        id: Date.now(), role: 'assistant',
        content: '수고하셨습니다! 선생님 배정 결과를 받아보세요.',
      }]);
    }

    setPhase('done');
    setTeacherStatus('idle');
    setLoading(false);
  };

  // ── handleSend: strict 5-question gate ─────────────────────────────────────
  // questionsAskedRef tracks questions asked (1-based after each API call).
  // On the user's Nth answer:
  //   N < MAX_QUESTIONS → ask next question (questionsAskedRef becomes N+1)
  //   N === MAX_QUESTIONS → run final evaluation, stop loop
  const handleSend = async () => {
    if (!input.trim() || loading || phase !== 'asking') return;

    const userMsg    = { id: Date.now(), role: 'user', content: input };
    const newMessages = [...chatMessages, userMsg];
    setChatMessages(newMessages);
    setInput('');
    setLoading(true);
    setTeacherStatus('thinking');

    const answeredCount = questionsAskedRef.current; // answers given = questions asked so far

    // ── HARD STOP: 5th answer triggers evaluation, no more questions ──────────
    if (answeredCount >= MAX_QUESTIONS) {
      console.log(`[Diagnosis] ${MAX_QUESTIONS} answers received → running final evaluation`);
      await runFinalEvaluation(newMessages);
      return;
    }

    // ── Ask next question (answeredCount+1 th question) ────────────────────
    const levelKey   = getLevelKey(selfReportedLevel);
    const policyStr  = buildPolicyStr(selectedGrade, selectedSubject, selfReportedLevel);

    let extraRule = '';
    if (selectedSubject === 'english' && ['고3', 'high3'].includes(selectedGrade)) {
      extraRule = ' 수능 및 모의고사 스타일(빈칸, 순서, 어휘, 문맥 파악 등)만 허용합니다. 실생활 회화나 단순 어법 절대 금지.';
    }

    let mathModeVal = undefined;
    if (selectedSubject === 'math') {
      const modeData = detectMathMode(new Date(), selectedGrade);
      mathModeVal = modeData.mathMode;
    }

    const systemContext = buildDiagnosisPrompt({
      teacher: defaultTutor,
      grade: selectedGrade,
      subject: selectedSubject,
      unit: diagnosticData?.unit || '기본 종합',
      currentMonth: new Date().getMonth() + 1,
      levelKey,
      mathMode: mathModeVal,
    });

    let stepInstruction = `학생의 앞선 응답의 정답 여부를 짧게 1문장으로 알려주고, 이번에는 본 과목의 진단 출제 정책(SSOT)에 맞는 '완벽한 시험형(또는 내신형) 고난이도 복합 문제' 1개를 새롭게 출제하세요.${extraRule} (객관식 보기 혹은 명확한 단답 요구)${policyStr}`;

    if (selectedSubject === 'math') {
      const qIndex = answeredCount + 1; // 2, 3, 4, 5
      const isHigh3 = selectedGrade === '고3' || selectedGrade === 'high3';

      if (isHigh3) {
        const sourceRule = 
          selfReportedLevel === '1등급' ? '- 출처: 모의고사 상위 문제, N제 고난도 PDF\n- 목표: 킬러 문제 해결 능력' :
          selfReportedLevel === '2등급' ? '- 출처: 모의고사 문제, EBS 고난도 문제\n- 목표: 안정적인 2등급 유지' :
          selfReportedLevel === '3등급' ? '- 출처: 쉬운 4점, 어려운 3점, EBS 수능특강/수능완성\n- 목표: 3등급 → 2등급 진입' :
          '- 출처: 교재 PDF 기반 (어삼시쉬 등)\n- 목표: 기본기 복구, 3점 문제 확보';

        let diffRule = '';
        if (qIndex === 2) {
          diffRule = "수능 수학 공통과목 1~10번 수준의 '쉬운 3점 문제'";
        } else if (qIndex === 3) {
          diffRule = "수능 수학 공통과목 11~20번 수준의 '중간 난이도 4점 문제'";
        } else {
          // qIndex 4, 5
          const targetSubject = (high3MathTrack && high3MathTrack.includes('문과')) ? '확률과 통계' : '미적분';
          diffRule = `선택과목(${targetSubject}) 21~30번 수준의 '수능 고난도(킬러/준킬러) 문제'`;
        }

        stepInstruction = `학생의 이전 응답을 1문장으로 피드백하세요.\n[고3 수학 ${qIndex}번 문제 출제 지시: 수능형 트랙]\n- 본 문항은 ${diffRule}를 출제합니다.\n${sourceRule}\n- 계산, 수식, 응용을 묻는 정통 수능형 수학 문제 1개를 출력하세요.`;
      } else {
        const isSupoja = selfReportedLevel === '4~5등급' || selfReportedLevel === '모름';
        if (isSupoja) {
          stepInstruction = `학생의 앞선 풀이를 1문장으로 짧게 평가해주세요.\n[진단 ${qIndex}번 문제: 수포자 트랙]\n- 학생 학년(${selectedGrade}) 무시, F등급 난이도 유지.\n- 수식 계산이 없는 또 다른 재미있는 **'퍼즐 / 두뇌 훈련'** 문제 1개를 이어서 출제하세요.`;
        } else {
          if (qIndex === 2) {
            stepInstruction = `학생의 이전 응답 상태를 1문장으로 피드백하세요.\n[진단 2번 문제 출제 지시]\n- 2번 문제는 **"시각적/도형 기반 퍼즐(또는 관계 유추형)"** 문제입니다.\n- 수식이 메인이 아니라, 주어진 상황이나 도형/그림 모형에서 규칙을 찾아내는 문제를 1개 출제하세요.`;
          } else {
            // Q3, Q4, Q5
            let suneungRule = '';
            if (['고1', '고2', 'high1', 'high2'].includes(selectedGrade)) {
              suneungRule = '\n- 고등학생이므로 **수능형 기출/모의고사 스타일**에 맞추어 문제 지문과 보기 구성을 완벽히 조작하세요. 수준에 맞게 난이도만 조절하세요.';
            }
            stepInstruction = `학생의 이전 응답을 1문장으로 피드백하세요.\n[진단 ${qIndex}번 문제 출제 지시: 철저한 시험 범위 평가]\n- 이번에는 철저하게 해당 학년(${selectedGrade})의 지정된 범위(${diagnosticData?.unit || '기본'}) 내에서 실제 학교 시험(중간/기말)에 나올 법한 명확한 평가용 문제를 출제하세요.${suneungRule}\n- 계산, 수식, 응용을 묻는 정통 수학 문제 1개를 제공하세요.${policyStr}`;
          }
        }
      }
    }

    const promptDirectives = `\n[진단 지시사항]\n1. 이전 단계에서 학생의 답변이 정답인지 오답인지 가볍게 판단한 뒤, '${stepInstruction}'.\n2. "가속도의 정의가 뭐야?", "왜 그렇게 생각했어?", "아는 걸 설명해봐"와 같은 포괄성/주관식/유도 질문은 철저히 배제하세요. 오직 명확한 문제로 승부하세요.\n3. 중복 방지: 앞서 출제한 문제 목록을 확인하고, 다른 유형이나 키워드로 출제하세요.\n4. 모든 문항은 초기 선택한 ${selfReportedLevel} 수준을 감안하되 평가를 목적에 두고 난이도를 조율하세요.\n\n[이전 출제 문제 목록]\n${askedQuestions.map((q, i) => `문제 ${i + 1}: ${q}`).join('\n')}\n`;

    try {
      const res = await tutorChat({
        teacher: defaultTutor,
        subject: selectedSubject,
        level: selfReportedLevel,
        messages: [
          ...newMessages,
          { role: 'system', content: `${systemContext}\n\n${promptDirectives}` },
        ],
      });

      if (res.ok) {
        // SSOT Rule: Question is silent
        setChatMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: res.reply, silent: true }]);
        setAskedQuestions(prev => [...prev, res.reply]);
        questionsAskedRef.current += 1; // now one more question has been asked
        console.log(`[Diagnosis] Q${questionsAskedRef.current} asked (max ${MAX_QUESTIONS})`);
      } else {
        setChatMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: '⚠️ 에러가 발생했습니다. 방금 전 답변을 다시 전송해주세요.', isError: true }]);
      }
    } catch (err) {
      console.error('Diagnosis loop error:', err);
      setChatMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: '⚠️ 네트워크 지연이 발생했습니다. 방금 전 답변을 다시 전송해주세요.', isError: true }]);
    }

    setLoading(false);
  };

  // ── completeDiagnosis: navigate to /teacher, NOT /class ────────────────────
  const completeDiagnosis = () => {
    const unit = diagnosticData?.unit || '종합 범위';
    const result = {
      grade:       selectedGrade,
      subject:     selectedSubject,
      level:       inferredLevel || selfReportedLevel,
      currentUnit: unit,
    };
    setDiagnosisResult(result);

    const oldBand = getGradeBand(selfReportedLevel);
    const newBand = getGradeBand(result.level);

    if (isMonthlyTest) {
      if (oldBand === newBand) {
        alert(`테스트 결과: ${result.level}\n${newBand} 등급 구간이 유지되었습니다!\n기존 선생님과 계속 학습을 이어갑니다.`);
        // 시험을 봤으므로 기준일(테스트일) 초기화 (다음 달로 미루기)
        localStorage.setItem('mentos_registration_date', new Date().toISOString());
        navigate('/dashboard');
        return;
      } else {
        alert(`축하합니다! 테스트 결과: ${result.level}\n새로운 ${newBand} 등급 구간으로 이동합니다!\n새로운 목표에 맞는 선생님을 배정받으세요.`);
        localStorage.setItem('mentos_registration_date', new Date().toISOString());
        // 강제 선생님 배정 진행
      }
    }

    // ── SSOT flow: Diagnosis → TeacherSelect → Classroom ─────────────────────
    navigate('/teacher', {
      state: {
        subject:       result.subject,
        grade:         result.grade,
        level:         result.level,
        unit,
        fromDiagnosis: true,   // TeacherSelect uses this to lock subject tab
        isPromotion:   isMonthlyTest && oldBand !== newBand
      },
    });
  };

  // ── Question counter label ──────────────────────────────────────────────────
  const qLabel = phase === 'done'
    ? '진단 완료'
    : phase === 'evaluating'
    ? '채점 중...'
    : `문제 ${Math.min(questionsAskedRef.current, MAX_QUESTIONS)} / ${MAX_QUESTIONS}`;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="full-center diagnosis-container" style={{ minHeight: '100vh', height: 'auto', overflowY: 'auto', alignItems: 'flex-start', justifyContent: 'flex-start', paddingTop: '60px', paddingBottom: '60px' }}>

      {/* ── Step 1: Selection ── */}
      {step === 1 && (
        <div className="glass-panel diagnosis-card animate-fade-in" style={{ maxWidth: '600px', position: 'relative', zIndex: 10 }}>
          <h1 className="gradient-text title" style={{ marginBottom: '0.5rem', color: isMonthlyTest ? '#ef4444' : undefined }}>
            {isMonthlyTest ? '정기 월간 승급 테스트' : 'AI 학습 진단'}
          </h1>

          <div className="selection-group">
            <label>학교/학년</label>
            <div className="button-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {['중1','중2','중3','고1','고2','고3'].map(g => (
                <button key={g} className={`select-btn ${selectedGrade === g ? 'active' : ''}`} onClick={() => setSelectedGrade(g)}>{g}</button>
              ))}
            </div>
          </div>

          <div className="selection-group">
            <label>진단 과목</label>
            <div className="button-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {SUBJECT_OPTIONS.map(s => (
                <button key={s.id} className={`select-btn ${selectedSubject === s.id ? 'active' : ''}`} onClick={() => setSelectedSubject(s.id)}>{s.label}</button>
              ))}
            </div>
          </div>

          <div className="selection-group">
            <label>현재 체감 등급</label>
            <div className="button-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {['1등급','2등급','3등급','4~5등급','모름'].map(l => (
                <button key={l} className={`select-btn ${selfReportedLevel === l ? 'active' : ''}`} onClick={() => setSelfReportedLevel(l)}>{l}</button>
              ))}
            </div>
          </div>

          {(selectedGrade === '고3' || selectedGrade === 'high3') && selectedSubject === 'math' && (
            <div className="selection-group animate-fade-in">
              <label>고3 수학 선택과목 (트랙)</label>
              <div className="button-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                {['이과 (미적)', '문과 (확통)'].map(t => (
                  <button key={t} className={`select-btn ${high3MathTrack === t ? 'active' : ''}`} onClick={() => setHigh3MathTrack(t)}>{t}</button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn-primary start-btn"
            onClick={(e) => { e.preventDefault(); startDiagnosis(); }}
            disabled={
              !selectedGrade || !selectedSubject || !selfReportedLevel || 
              ((selectedGrade === '고3' || selectedGrade === 'high3') && selectedSubject === 'math' && !high3MathTrack)
            }
          >
            <span translate="no">{isMonthlyTest ? '월간 승급 테스트 시작하기' : '진단 시작하기'}</span> <ChevronRight size={20} />
          </button>
        </div>
      )}

      {/* ── Step 2: Diagnosis chat ── */}
      {step === 2 && (
        <div className="classroom-layout animate-fade-in" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', height: 'auto', minHeight: '600px', overflow: 'visible' }}>

          {/* Chat panel */}
          <div className="chat-section glass-panel" style={{ height: 'auto', overflow: 'visible' }}>
            <div className="chat-header">
              <h2>{selectedGrade} {SUBJECT_OPTIONS.find(o => o.id === selectedSubject)?.label} | {isMonthlyTest ? '월간 종합 승급 평가' : diagnosticData?.unit || '개념 진단'}</h2>
              <span className="status-badge" style={{ background: phase === 'done' ? '#10b981' : isMonthlyTest ? '#ef4444' : '#c084fc' }}>
                {qLabel}
              </span>
            </div>

            <div className="chat-messages" style={{ overflow: 'visible', flexGrow: 1 }}>
              {chatMessages.map(msg => (
                <div key={msg.id} className={`message-wrapper ${msg.role === 'user' ? 'student' : 'teacher'}`}>
                  {msg.role === 'assistant' && <div className="avatar min-avatar">진단</div>}
                  <div className={`message ${msg.role === 'user' ? 'student' : 'teacher'}`} style={{ whiteSpace: 'pre-wrap' }}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && <div className="typing-indicator"><span/><span/><span/></div>}
              <div ref={chatEndRef} />
            </div>

            {/* ── Input area ── */}
            <div className="input-area">
              {phase === 'done' ? (
                /* Done: show CTA to pick teacher */
                <button
                  className="btn-primary"
                  style={{ width: '100%', padding: '1rem' }}
                  onClick={completeDiagnosis}
                >
                  선생님 배정 받기 <ChevronRight size={20} />
                </button>
              ) : phase === 'evaluating' ? (
                /* Evaluating: block input */
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '0.8rem', fontSize: '0.875rem' }}>
                  🔍 채점 중입니다. 잠시만 기다려주세요...
                </div>
              ) : (
                /* Asking: text input waits for user */
                <div className="input-wrapper" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <button
                    className={`icon-btn ${micActive ? 'active' : ''}`}
                    onClick={handleMic}
                    title={micActive ? '녹음 중... 클릭하면 종료' : '음성으로 답하기'}
                    style={{ color: micActive ? '#ef4444' : undefined, flexShrink: 0, position: 'relative' }}
                  >
                    {micActive ? <MicOff size={18} /> : <Mic size={18} />}
                    {micActive && <span style={{ position: 'absolute', top: 1, right: 1, width: 6, height: 6, background: '#ef4444', borderRadius: '50%' }} />}
                  </button>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={micActive ? '🎤 듣고 있어요...' : `문제 ${Math.min(questionsAskedRef.current, MAX_QUESTIONS)}번 답변을 입력하세요`}
                    disabled={loading || phase !== 'asking'}
                    style={{ flex: 1 }}
                    autoFocus
                  />
                  <button
                    className="send-btn"
                    onClick={handleSend}
                    disabled={loading || micActive || phase !== 'asking' || !input.trim()}
                  >
                    <Send size={18} />
                  </button>
                </div>
              )}
              {micError && <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.3rem' }}>{micError}</div>}
            </div>
          </div>

          {/* Teacher panel */}
          <div className="teacher-panel glass-panel">
            <div className="teacher-visual">
              <TeacherAvatar teacher={defaultTutor} loading={teacherStatus === 'thinking' || loading} />
              <div className="teacher-info text-center" style={{ marginTop: '1rem' }}>
                <h3>{defaultTutor.name}</h3>
                <p className="teacher-role">{defaultTutor.style}</p>
              </div>
              <div className="live-status">
                <span className={`live-dot ${teacherStatus !== 'idle' ? 'pulse' : ''}`} />
                {teacherStatus === 'speaking' ? 'Speaking...' : teacherStatus === 'thinking' ? 'Thinking...' : 'Listening...'}
              </div>
            </div>

            {/* TTS controls */}
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }}>
              <button
                onClick={handleToggleTts}
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: ttsEnabled ? '#c084fc' : '#6b7280', borderRadius: '8px', padding: '0.5rem 0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}
              >
                {ttsEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                {ttsEnabled ? '음성 켜짐' : '음성 꺼짐'}
              </button>
              <button
                onClick={handleReplay}
                disabled={!ttsEnabled || chatMessages.filter(m => m.role === 'assistant').length === 0}
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#94a3b8', borderRadius: '8px', padding: '0.5rem 0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}
              >
                <RotateCcw size={14} /> 다시 듣기
              </button>
            </div>

            {/* Progress */}
            <div className="stats-panel" style={{ marginTop: '2rem' }}>
              <div className="stats-header">
                <h4 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>진단 진행률</h4>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(Math.min(questionsAskedRef.current, MAX_QUESTIONS) / MAX_QUESTIONS) * 100}%` }} />
                </div>
                <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {questionsAskedRef.current} / {MAX_QUESTIONS} 문제 완료
                </p>
                <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {inferredLevel ? `예상 클래스: ${inferredLevel}` : '답변을 분석하여 클래스를 판정합니다.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
