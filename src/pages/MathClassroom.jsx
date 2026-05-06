import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Camera, Send, ChevronRight, CheckCircle, Smartphone, Mic, Volume2, Upload, Paperclip, Clock, BookOpen, X, ChevronDown, UploadCloud } from 'lucide-react';
import { getTeacherById } from '@/data/teacherProfiles';
import { useMathLessonSession } from '@/hooks/useMathLessonSession';
import { getPendingMathHomework, getMathAssistantFeedbackForNextClass } from '@/engine/math/assistantReviewEngine';
import { queueParentPush } from '@/services/pushService';
import { HomeworkEngine } from '@/engine/homeworkEngine';
import { tutorChat } from '@/services/openaiChatApi';
import { saveResult } from '@/services/lessonResultStore';
import { finalizeMathSession } from '@/engine/math/finalizeSession';
import { buildMathSystemPrompt, PCBS_INITIAL_STATE, PCBS_SSOT } from '@/data/mathPCBS_SSOT';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import '@/pages/Classroom.css';

// KaTeX visibility fix: force black only for white-background containers.
const katexStyle = `
  .white-bg-katex .katex { color: #000000 !important; }
  .white-bg-katex .katex-display { color: #000000 !important; }
`;
import SineRuleAnimation from '@/components/SineRuleAnimation';
import CosineRuleAnimation from '@/components/CosineRuleAnimation';
import TriangleAreaAnimation from '@/components/TriangleAreaAnimation';
import PremiumLectureModal from '@/components/lectures/PremiumLectureModal';
import DynamicProblemAnimation from '@/components/DynamicProblemAnimation';
import HintPlayerRouter from '@/components/hints/HintPlayerRouter';
import ProblemCard from '@/components/ProblemCard';
import PremiumLecturePlayer from '@/components/lectures/PremiumLecturePlayer';
import mathTextsData from '@/data/math_problem_texts.json';
import MathProblemRenderer from '@/components/MathProblemRenderer';

const formatQuestionText = (text) => {
  if (!text) return '';
  
  // Case 1: Options already on separate lines (from vision extraction)
  // e.g. "문제\n\n① a\n② b\n③ c\n④ d\n⑤ e"
  const hasNewlineOptions = /\n[\n ]*[①②③④⑤]/.test(text);
  if (hasNewlineOptions) {
    // Already has proper line breaks - just ensure options are grouped 3+2
    const [body, ...rest] = text.split(/\n[\n ]*(?=①)/);
    const optionBlock = rest.join('');
    if (!optionBlock) return text;
    
    // Extract each option
    const regex = /(①|②|③|④|⑤)([^\n①②③④⑤]*)/g;
    let match;
    const options = [];
    while ((match = regex.exec(optionBlock)) !== null) {
      options.push(`${match[1]}${match[2].trim()}`);
    }
    if (options.length === 5) {
      return `${body.trim()}\n\n${options[0]} $\\qquad$ ${options[1]} $\\qquad$ ${options[2]}\n\n${options[3]} $\\qquad$ ${options[4]}`;
    }
    return text;
  }
  
  // Case 2: Options inline with no line breaks
  const idx = text.indexOf('①');
  if (idx === -1) return text;
  
  const body = text.substring(0, idx).trim();
  const optionsStr = text.substring(idx);
  
  const regex2 = /(①|②|③|④|⑤)\s*(.*?)(?=(?:①|②|③|④|⑤|$))/g;
  let match2;
  const options = [];
  while ((match2 = regex2.exec(optionsStr)) !== null) {
    options.push(`${match2[1]} ${match2[2].trim()}`);
  }
  
  if (options.length === 5) {
    return `${body}\n\n${options[0]} $\\qquad$ ${options[1]} $\\qquad$ ${options[2]}\n\n${options[3]} $\\qquad$ ${options[4]}`;
  }
  return `${body}\n\n${optionsStr}`;
};

const Error = ({ text }) => <div style={{ color: 'red', padding: '2rem', background: '#09090b', height: '100vh' }}>🚨 {text}</div>;
const Loading = () => <div style={{ color: 'white', padding: '2rem', background: '#09090b', height: '100vh' }}>Loading V2 Engine...</div>;

function useSTT(setInput) {
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'ko-KR';

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript) {
          setInput(prev => prev + finalTranscript);
        }
      };

      recognition.onerror = (e) => {
        console.error("STT Error:", e);
        setIsRecording(false);
      };
      
      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, [setInput]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  return { isRecording, toggleRecording };
}



function LessonRenderer({ session, setSession, ssot, timeLeft, selectedUnit, setSelectedUnit, testProblemIdx, setTestProblemIdx, selectedCourse }) {
  const currentPhaseFlow = session.flow[session.currentPhaseIndex];
  
  const [readingState, setReadingState] = useState({
    subPhase: 'intro', // intro -> passage_1 -> passage_2 -> passage_3 -> summary -> complete
    questionCount: 0
  });

  // ── PCBS 단계 상태 (P → C → B → SOLVE → S) ──
  const [pcbsPhase, setPcbsPhase] = useState('P');
  // 각 문제마다 PCBS 진행 턴 수 추적
  const [pcbsTurnCount, setPcbsTurnCount] = useState(0);
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const [uploadedProblem, setUploadedProblem] = useState(null);
  const { isRecording, toggleRecording } = useSTT(setInput);
  const navigate = useNavigate();
  const [showPremiumLecture, setShowPremiumLecture] = useState(false);
  const [premiumLectures, setPremiumLectures] = useState({}); // Object structure for categories
  const [selectedPremiumLecture, setSelectedPremiumLecture] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({}); // Track expanded dropdowns

  useEffect(() => {
    fetch('/concept_cards/premium_lectures.json')
      .then(res => res.json())
      .then(data => setPremiumLectures(data))
      .catch(e => console.error(e));
  }, []);

  // ── 개념카드 전역 상태 및 모달 제어 ──
  const [globalCards, setGlobalCards] = useState([]);
  const [showConceptModal, setShowConceptModal] = useState(false);
  const [selectedExpandedCard, setSelectedExpandedCard] = useState(null);
  const [expandedProblemImage, setExpandedProblemImage] = useState(null);
  const [precomputedAnims, setPrecomputedAnims] = useState({});
  const [chalkboardData, setChalkboardData] = useState(null);

  const [currentProblemRawData, setCurrentProblemRawData] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [gradingResult, setGradingResult] = useState(null);

  // ── 칠판형 문제 카드 데이터 로딩 ──
  function getHintFolder(unitName) {
    if (!unitName) return null;
    const clean = unitName.replace(/\s+/g, '');
    const stepMatch = clean.match(/(2|3|4)단계/);
    const stepStr = stepMatch ? stepMatch[0] : '2단계';
    if (clean.includes('삼각함수') && clean.includes('활용')) return stepStr === '4단계' ? '삼각함수활용 4단계(68)' : `삼각함수활용${stepStr}`;
    if (clean.includes('삼각함수') && clean.includes('그래프')) return stepStr === '4단계' ? '삼각함수그래프' : `삼각함수그래프${stepStr}`;
    if (clean.includes('삼각함수') && (clean.includes('정의') || clean.includes('성질'))) return stepStr !== '2단계' ? `삼각함수${stepStr}` : `삼각함수성질${stepStr}`;
    if (clean.includes('등차') || clean.includes('등비')) return stepStr === '4단계' ? '등차등비수열4단계' : `등차등비${stepStr}`;
    if (clean.includes('시그마')) { if (stepStr === '3단계') return '여러가지수열3단계'; if (stepStr === '4단계') return '수열의합4단계'; return `시그마용법${stepStr}`; }
    if (clean.includes('귀납적')) return stepStr === '2단계' ? '귀납적정의2단계' : `수학적귀납법${stepStr}`;
    if (clean.includes('지수함수')) return `지수함수${stepStr}`;
    if (clean.includes('로그함수')) return `로그함수${stepStr}`;
    return unitName;
  }

  useEffect(() => {
    if (!selectedUnit || !testProblemIdx) { setChalkboardData(null); return; }
    const folder = getHintFolder(selectedUnit);
    if (!folder) { setChalkboardData(null); return; }
    
    const pid = String(testProblemIdx).padStart(3, '0');
    const encodedFolder = encodeURIComponent(folder);
    
    // Hardcoded safety for the current 20 priority problems
    const isPriorityUnit = (selectedUnit.includes('삼각함수') && selectedUnit.includes('활용') && selectedUnit.includes('2단계')) ||
                           (selectedUnit.includes('원의방정식') && selectedUnit.includes('2단계'));

    fetch(`/math_hints/${encodedFolder}/${pid}.json?v=cb_${Date.now()}`)
      .then(r => { 
        if (!r.ok) throw new Error('Fetch failed'); 
        return r.json(); 
      })
      .then(d => {
        setChalkboardData(d.problem_render || null);
        setCurrentProblemRawData(d);
      })
      .catch(err => {
        console.error(`[Chalkboard] Load failed for ${folder}/${pid}:`, err);
        setChalkboardData(null);
        setCurrentProblemRawData(null);
      });
  }, [selectedUnit, testProblemIdx]);

  useEffect(() => {
    setUserAnswer('');
    setGradingResult(null);
  }, [testProblemIdx, selectedUnit]);

  useEffect(() => {
    Promise.all([
      fetch('/concept_cards/global_metadata.json').then(res => res.json()).catch(() => []),
      fetch('/concept_cards/dynamic_concepts.json').then(res => res.json()).catch(() => []),
      fetch('/concept_cards/precomputed_animations.json').then(res => res.json()).catch(() => ({}))
    ]).then(([globalData, dynamicData, animsData]) => {
      setPrecomputedAnims(animsData);
      const dynamicUnits = new Set(dynamicData.map(d => d.unit));
      const filteredGlobal = globalData.filter(d => {
        if (!d.linked_problem_folders) return true;
        // Exclude if ANY of its linked folders starts with a dynamic unit (e.g. "일차부등식/2" overlaps "일차부등식")
        return !d.linked_problem_folders.some(folder => {
          const baseUnit = folder.split('/')[0];
          return dynamicUnits.has(baseUnit) || dynamicUnits.has(folder);
        });
      });
      setGlobalCards([...filteredGlobal, ...dynamicData]);
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleProblemUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const fileUrl = URL.createObjectURL(e.target.files[0]);
      setUploadedProblem(fileUrl);
      setMessages(prev => [...prev, { role: 'system', content: '[업로드 확인] 문제가 업로드되었습니다. 제출 시 선생님이 이 문제에 대해 설명합니다.' }]);
    }
  };

  // Phase 바뀔 때 초기 메세지 처리 및 자동 로직 실행
  useEffect(() => {
    const phaseName = currentPhaseFlow?.phase;
    if (!phaseName) return;

    console.log(`[STEP 3] first content built for phase: ${phaseName}`);

    let initialMessages = [];
    const introConfig = ssot.introPhase;

    // ── Phase 시작 시 PCBS 초기화 ──
    if (phaseName === 'core' || phaseName === 'step' || phaseName === 'mock') {
      setPcbsPhase('P');
      setPcbsTurnCount(0);
      const phaseLabel = phaseName === 'core' ? '핵심 개념' : phaseName === 'step' ? '단계별 문제 풀이' : '미니 모의고사';
      initialMessages.push({
        role: 'assistant',
        content: `[${phaseLabel}] 새 문제를 시작합니다.\n\n이 문제에서 구하고자 하는 것이 무엇인지, 주어진 단서가 무엇인지, 어떤 배경 개념이 필요한지 한 번 생각해볼까?\n생각해본 바탕으로 스스로 풀이를 진행해보고, 모르겠다면 우측의 [Ai Vision Solution]을 시청해봐!`,
      });
    } else if (phaseName === 'homework') {
      initialMessages.push({ role: 'assistant', content: '[과제 안내]\n오늘 배운 단원의 복습 과제를 안내합니다.' });
    } else if (phaseName === 'finalize') {
      initialMessages.push({ role: 'assistant', content: '[시스템] 수업을 종료하고 결과 데이터를 집계 중입니다...' });
    }

    if (initialMessages.length > 0) {
      setMessages(initialMessages);
      console.log(`[STEP 4] messages injected: ${initialMessages.length} messages`);
    }

    // 자동 실행 페이즈 로직 (finalize)
    if (phaseName === 'finalize') {
      setLoading(true);
      setTimeout(() => {
        const pendingHw = getPendingMathHomework(session.userId, ssot.id);
        const result = finalizeMathSession(session);
        setMessages(prev => [
          ...prev, 
          { role: 'assistant', content: '[시스템] 숙제가 생성되고 학부모 전송용 메시지 준비가 완료되었습니다.' },
          { role: 'system', content: result.pushMsg }
        ]);
        
        setTimeout(() => alert("전 과목(SSOT) 공통 수업 종료: 대시보드로 이동합니다."), 1000);
        setTimeout(() => navigate('/dashboard'), 3000);
      }, 1500);
    }
  }, [currentPhaseFlow?.phase, session.vocabSubPhaseIndex]);

  const advance = () => {
    if (timeLeft > 0) {
      alert(`[절대 종료 금지] 수업 타이머가 0이 될 때까지는 조기 종료나 완전 스킵이 불가능합니다. (남은 시간: ${Math.floor(timeLeft/60)}분)`);
      if (currentPhaseFlow?.phase === 'finalize' || session.currentPhaseIndex === session.flow.length - 1) return;
    }
    setSession({ ...session, currentPhaseIndex: session.currentPhaseIndex + 1 });
  };

  // ── [슈퍼 관리자 검수용] 강제 스킵 ──
  const testAdvance = () => {
    setTestProblemIdx(prev => prev + 1);
  };

  // ── PCBS 단계 자동 전진 로직 ──
  // 학생이 답변을 보낼 때마다 호출. 충분한 답변이 있으면 다음 PCBS 단계로 넘어감.
  const advancePcbsPhase = (studentAnswer) => {
    const hasAnswer = studentAnswer && studentAnswer.trim().length >= 3;
    const newTurn = pcbsTurnCount + 1;
    setPcbsTurnCount(newTurn);

    // P → C → B → SOLVE → S 자동 전진
    // 학생이 실질적인 답을 했을 때만 전진
    if (hasAnswer) {
      if (pcbsPhase === 'P') {
        console.log('[PCBS] P 완료 → C 이동');
        setPcbsPhase('C');
      } else if (pcbsPhase === 'C') {
        console.log('[PCBS] C 완료 → B 이동');
        setPcbsPhase('B');
      } else if (pcbsPhase === 'B') {
        console.log('[PCBS] B 완료 → SOLVE 이동 (P+C+B 구조 완성)');
        setPcbsPhase('SOLVE');
      } else if (pcbsPhase === 'SOLVE') {
        // SOLVE 단계는 2턴 이상 지속 후 S로 전환
        if (newTurn >= 3) {
          console.log('[PCBS] SOLVE 완료 → S(Survey) 이동');
          setPcbsPhase('S');
        }
      }
      // S는 마지막 단계 — 유지
    }
  };

  const handeSubmit = async () => {
    if (!input.trim() && !isRecording) return;
    if (loading) return;

    if (isRecording) {
      toggleRecording();
    }
    // 강제 SSOT 체크: 정보가 완벽하지 않으면 호출 금지
    if (!ssot.name || !ssot.targetGrades || !ssot.targetRanks || (!ssot.contentProfile && !ssot.routeId)) {
      console.error("SSOT 무결성 위반: LLM 호출을 차단합니다.", ssot);
      alert("선생님 데이터(SSOT)가 불완전하여 수업을 진행할 수 없습니다.");
      return;
    }

    // 커리큘럼 데이터(lessonContent)가 없으면 호출 금지
    const lessonContent = session.curriculumData?.lessonContent;
    if (!lessonContent) {
      console.error("Curriculum 무결성 위반: 현재 회차의 lessonContent가 없습니다.", session.curriculumData);
      alert("현재 회차의 수업 콘텐츠가 준비되지 않아 수업을 진행할 수 없습니다.");
      return;
    }

    const isMathPhase = ['core', 'step', 'mock'].includes(currentPhaseFlow?.phase);
    if (isMathPhase) {
      advancePcbsPhase(input);
    }

    const userMessage = { 
      role: 'user', 
      content: uploadedProblem ? `[문제 이미지 첨부됨]\n${input}` : input 
    };
    setInput('');
    setUploadedProblem(null);
    setLoading(true);

    const subPhase = '';
    
    // 현재 단계에 맞는 학습 콘텐츠(지문/단어) 추출
    let curriculumText = "학습 콘텐츠가 로딩되지 않았습니다.";
    if (lessonContent) {
      const phaseKey = currentPhaseFlow.phase.toLowerCase();
      const phaseData = lessonContent[phaseKey];
      if (phaseData) {
        curriculumText = JSON.stringify(phaseData, null, 2);
      }
    }

    // ── SSOT: PCBS 기반 시스템 프롬프트 빌드 ──
    const isMathPcbsPhase = ['core', 'step', 'mock'].includes(currentPhaseFlow?.phase);
    const systemPrompt = isMathPcbsPhase
      ? buildMathSystemPrompt({
          ssot,
          session,
          pcbsPhase,
          curriculumText,
        })
      : `당신은 ${ssot.name} 선생님입니다. 현재 단계: ${currentPhaseFlow.phase.toUpperCase()} ${subPhase}\n현재 회차: ${session.round}회차\n수업 방식: ${ssot.contentProfile}\n\n[오늘의 학습 콘텐츠]\n${curriculumText}\n\n[수업 규칙]\n${ssot.contentRules ? ssot.contentRules.join('\n') : '규칙 없음'}`;

    const triggerAnimationHint = () => {
      let rankSuffix = '';
      if (ssot.targetRanks.some(r => r.includes('1') || r.includes('2') || r.includes('최상위'))) rankSuffix = '_rank1';
      else if (ssot.targetRanks.some(r => r.includes('4') || r.includes('5') || r.includes('하위'))) rankSuffix = '_rank4';

      const specificAnimKey = `${currentUnit}_${currentPhaseFlow?.phase}${rankSuffix}`;
      const genericAnimKey = `${currentUnit}_${currentPhaseFlow?.phase}`;
      const animKey = precomputedAnims[specificAnimKey] ? specificAnimKey : genericAnimKey;

      if (precomputedAnims[animKey]) {
        setMessages(prev => [...prev, { role: 'user', content: '[시스템 호출] Ai Vision Solution 요청' }]);
        setTimeout(() => {
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: '문제 풀이가 막히셨나요? 걱정하지 마세요! AI가 방금 회원님이 푸시는 문제에 맞춰 **라이브 다이내믹 Ai Vision Solution**을 준비해 두었습니다. 영상을 통해 돌파구를 찾아보세요!',
            dynamicData: precomputedAnims[animKey]
          }]);
        }, 500);
      } else {
        alert("해당 문제에 대한 맞춤형 애니메이션 힌트는 아직 전처리(Precompute)되지 않았습니다.");
      }
    };

    const payload = [
      { role: 'system', content: systemPrompt },
      ...messages.slice(-6), // 최근 문맥 유지
      userMessage
    ];
    
    // UI 업데이트
    setMessages(prev => [...prev, userMessage]);

    // 1. 사용자가 힌트를 요구하거나 "모르겠어요" 라고 할 때, 미리 준비둔 애니메이션 해설이 있다면 즉시 띄워줍니다!
    const isHintReq = input.includes('모르') || input.includes('어렵') || input.includes('힌트') || input.includes('안 풀');
    if (isHintReq) {
      const animKey = `${currentUnit}_${currentPhaseFlow?.phase}`;
      if (precomputedAnims[animKey]) {
        setTimeout(() => {
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: '문제 풀이가 막히셨나요? 전혀 걱정하지 마세요! AI가 이 실전 문제의 해설지 흐름을 **라이브 다이내믹 Ai Vision Solution**으로 준비해 두었습니다. 시각적 풀이 과정을 보며 힌트를 얻어보세요!',
            dynamicData: precomputedAnims[animKey]
          }]);
          setLoading(false);
        }, 1500);
        return; 
      } else if (currentUnit) {
        // 벡터 애니메이션이 없으면 칠판식 힌트 플레이어(hintPlayer)로 대체
        setTimeout(() => {
          const pid = String(testProblemIdx).padStart(3, '0');
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: `해당 문제에 대한 **대형 칠판 애니메이션 해설**을 준비했습니다. 단계별로 차근차근 확인하며 돌파구를 찾아보세요!`,
            hintPlayer: { unit: currentUnit, problemId: pid }
          }]);
          setLoading(false);
        }, 1500);
        return;
      }
    }

    // 2. 삼각함수의 활용 단원이면서, 학생이 C(단서)를 제출하여 B(개념) 단계로 넘어가게 될 때,
    // 랜덤으로 API 호출을 아끼고 시각적 증명 애니메이션을 대화창에 직접 꽂아줍니다!
    if (curriculumText.includes('삼각함수의 활용') && pcbsPhase === 'C') {
      const animations = ['sine_rule', 'cosine_rule', 'triangle_area'];
      const randomId = animations[Math.floor(Math.random() * animations.length)];
      
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: '해당 단계(Background)를 완벽히 풀기 위해서는 매우 중요한 실전 핵심 도형 개념이 필요합니다! 다음 **시각적 증명 애니메이션**을 보며 직관적으로 원리를 파악해 보세요.',
          animationId: randomId
        }]);
        setLoading(false);
      }, 1500); // 인간처럼 1.5초 딜레이
      return; 
    }

    try {
      const response = await tutorChat({ messages: payload });
      if (response.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: response.reply }]);
      }
    } catch (e) {
      console.error("Chat Error:", e);
      setMessages(prev => [...prev, { role: 'assistant', content: `[에러 발생] 통신 실패: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  // ── 현재 단원명(unit) 추출 로직 ──
  let currentUnit = null;
  let currentProblemImage = null;
  let currentProblemTitle = null;
  let currentProblemText = null;

  if (session.curriculumData?.lessonContent) {
    const phaseKey = currentPhaseFlow?.phase?.toLowerCase();
    const phaseData = session.curriculumData.lessonContent[phaseKey];
    if (phaseData) {
      if (phaseData.problem_image) {
         currentProblemImage = phaseData.problem_image;
      }
      if (phaseData.title) {
         currentProblemTitle = phaseData.title;
      }
      const strData = JSON.stringify(phaseData);
      const match = strData.match(/math_indexed\/([^/]+)/);
      if (match) currentUnit = match[1];
      
      // 만약 동적으로 overrides에서 넘겨받은 원본 유닛 이름이 있다면 그걸 우선 사용!
      if (phaseData.original_unit) {
         currentUnit = phaseData.original_unit;
      }
    }
  }

  // 사용자가 사이드바에서 특정 단원을 강제로 선택한 경우 이미지 파싱
  if (selectedUnit) {
     currentUnit = selectedUnit;
     const formattedIdx = String(testProblemIdx).padStart(3, '0');
     
     // 단계 추출 (예: '삼각함수활용4단계' -> '4단계'). 없으면 기본 '2단계'
     const stepMatch = currentUnit.match(/(2|3|4)단계/);
     const stepStr = stepMatch ? stepMatch[0] : '2단계';
     
     // === 미적분 (고3 전용) 이미지 라우팅 예외 처리 ===
     const calcMapping = {
        '[2단계] 수열의극한': '1)극한2',
        '[4단계] 수열의극한': '1)극한4단계',
        '[2단계] 급수': '2)급수2',
        '[4단계] 급수': '2)급수4단계',
        '[2단계] 지수로그함수의극한': '3)지수로그함수의극한',
        '[2단계] 삼각함수합성과미분': '4)삼각함수합성과미분',
        '[4단계] 지수로그삼각함수 미분': '3)지수로그삼각함수의 미분법 4단계',
        '[2단계] 여러가지미분법2': '5)여러가지미분법2',
        '[4단계] 여러가지 미분법': '4)여러가지 미분법 4단계',
        '[2단계] 도함수의활용1': '6)도함수의활용1',
        '[2단계] 도함수의활용2': '7)도함수의활용2',
        '[4단계] 도함수의 활용': '5)도함수의 활용 4단계',
        '[2단계] 여러가지 적분법': '7)여러가지적분',
        '[4단계] 여러가지 함수의 적분': '6)여러가지 함수의 적분4단계',
        '[2단계] 초월함수의 정적분': '8)정적분',
        '[4단계] 정적분의 활용': '7)정적분의 활용 4단계'
     };

     const mappedUnit = calcMapping[currentUnit] || currentUnit;

     if (['1)극한2', '2)급수2', '3)지수로그함수의극한', '4)삼각함수합성과미분', '5)여러가지미분법2', '6)도함수의활용1', '7)도함수의활용2', '7)여러가지적분', '8)정적분'].includes(mappedUnit)) {
        const calcSymlinks = {
           '1)극한2': 'calc1',
           '2)급수2': 'calc2',
           '3)지수로그함수의극한': 'calc3',
           '4)삼각함수합성과미분': 'calc4',
           '5)여러가지미분법2': 'calc5',
           '6)도함수의활용1': 'calc6',
           '7)도함수의활용2': 'calc7_1',
           '7)여러가지적분': 'calc7_2',
           '8)정적분': 'calc8'
        };
        const imgFolder = calcSymlinks[mappedUnit] || mappedUnit;
        currentProblemImage = `/math_crops/미적분/2단계/${imgFolder}/${formattedIdx}.webp`;
     }
     else if (['1)극한4단계', '2)급수4단계', '3)지수로그삼각함수의 미분법 4단계', '4)여러가지 미분법 4단계', '5)도함수의 활용 4단계', '6)여러가지 함수의 적분4단계', '7)정적분의 활용 4단계'].includes(mappedUnit)) {
        currentProblemImage = `/math_crops/미적분/4단계/${mappedUnit}/${formattedIdx}.webp`;
     }
     // === 확률과 통계 이미지 라우팅 예외 처리 ===
     else if (selectedCourse === '확률과통계' || mappedUnit.includes('확률') || mappedUnit.includes('통계')) {
        currentProblemImage = `/math_crops/확통수능/${mappedUnit}/${formattedIdx}.webp`;
     }
     // [대수 매핑]
     else if (mappedUnit.includes('등차') || mappedUnit.includes('등비')) {
        if (stepStr === '4단계') currentProblemImage = `/math_crops/(5)수학1 중간/4단계/등차등비수열4단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/등차등비${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('시그마')) {
        if (stepStr === '3단계') currentProblemImage = `/math_crops/(5)수학1 중간/3단계/여러가지수열3단계/${formattedIdx}.webp`;
        else if (stepStr === '4단계') currentProblemImage = `/math_crops/(5)수학1 중간/4단계/수열의합4단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/2단계/시그마용법2단계/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('귀납적')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(5)수학1 중간/2단계/귀납적정의2단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/수학적귀납법${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('삼각함수') && currentUnit.includes('활용')) {
        if (stepStr === '4단계') currentProblemImage = `/math_crops/(5)수학1 중간/4단계/삼각함수활용 4단계(68)/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/삼각함수활용${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('삼각함수') && currentUnit.includes('그래프')) {
        if (stepStr === '4단계') currentProblemImage = `/math_crops/(5)수학1 중간/4단계/삼각함수그래프/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/삼각함수그래프${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('삼각함수') && (currentUnit.includes('정의') || currentUnit.includes('성질'))) currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/삼각함수성질${stepStr}/${formattedIdx}.webp`;
     else if (currentUnit.includes('지수함수')) {
        if (stepStr === '4단계') currentProblemImage = `/math_crops/(5)수학1 중간/4단계/지수로그함수4단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/지수함수${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('로그함수')) {
        if (stepStr === '4단계') currentProblemImage = `/math_crops/(5)수학1 중간/4단계/지수로그함수4단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/로그함수${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('지수')) {
        if (stepStr === '4단계') currentProblemImage = `/math_crops/(5)수학1 중간/4단계/지수로그4단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/지수${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('로그')) {
        if (stepStr === '4단계') currentProblemImage = `/math_crops/(5)수학1 중간/4단계/지수로그4단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(5)수학1 중간/${stepStr}/로그${stepStr}/${formattedIdx}.webp`;
     }
     
     // [수학상 매핑]
     else if (currentUnit.includes('고차방정식')) currentProblemImage = `/math_crops/(2)수학(상)기말/고차방정식${stepStr}/${formattedIdx}.webp`;
     else if (currentUnit.includes('일차부등식')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(2)수학(상)기말/(1)일차부등식 개념2단계(26) 1+1(쌍둥이)/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(2)수학(상)기말/일차부등식${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('이차부등식')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(2)수학(상)기말/(2)이차부등식 개념2단계(42)p21 1+1(쌍둥이)/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(2)수학(상)기말/이차부등식${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('경우의 수') || currentUnit.includes('경우의수')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(2)수학(상)기말/(3)경우의수2단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(2)수학(상)기말/경우의수${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('행렬')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(2)수학(상)기말/(4)행렬2단계/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(2)수학(상)기말/행렬${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('점과좌표')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(2)수학(상)기말/(5)점과좌표 개념2단계(44)p17 1+1(쌍둥이)/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(2)수학(상)기말/점과좌표${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('직선의방정식') || currentUnit.includes('직선의 방정식')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(2)수학(상)기말/(6)직선의방정식 개념2단계(44)p19 1+1(쌍둥이)/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(2)수학(상)기말/직선의방정식${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('원의방정식') || currentUnit.includes('원의 방정식')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(2)수학(상)기말/(7)원의방정식 개념2단계(54)p24 1+1(쌍둥이)/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(2)수학(상)기말/원의방정식${stepStr}/${formattedIdx}.webp`;
     }
     else if (currentUnit.includes('도형의이동') || currentUnit.includes('도형의 이동')) {
        if (stepStr === '2단계') currentProblemImage = `/math_crops/(2)수학(상)기말/(8)도형의이동 개념2단계(46)p21 1+1(쌍둥이)/${formattedIdx}.webp`;
        else currentProblemImage = `/math_crops/(2)수학(상)기말/도형의이동${stepStr}/${formattedIdx}.webp`;
     }
     // [수학2 매핑]
     else if (selectedCourse === '수2') {
        currentProblemImage = `/math_crops/(7)수학2/${currentUnit}/${formattedIdx}.webp`;
     }
     else currentProblemImage = `/math_crops/${currentUnit}/${formattedIdx}.webp`;
     
     // 강제 캐시 우회 (크롭 변경사항 반영)
     currentProblemImage += `?v=20260429_v4`;
     currentProblemTitle = `${currentUnit} [${testProblemIdx}번]`;
     
     // JSON 파일에서 추출한 KaTeX 텍스트 매핑 시도
     if (session.curriculumData?.lessonContent?.core?.problems) {
         const probs = session.curriculumData.lessonContent.core.problems;
         if (probs.length >= testProblemIdx) {
             currentProblemText = probs[testProblemIdx - 1]?.questionText || null;
         }
     }
     
     // 동적으로 추출된 글로벌 문제 텍스트 딕셔너리 매핑 (우선)
     if (currentProblemImage) {
         let imgKey = currentProblemImage;
         if (imgKey.includes('?')) imgKey = imgKey.split('?')[0];
         const parts = imgKey.split('/');
         if (parts.length >= 2) {
             const key = parts[parts.length - 2] + '/' + parts[parts.length - 1];
             if (mathTextsData && mathTextsData[key]) {
                 currentProblemText = mathTextsData[key];
             }
         }
     }
  }

  // ── 개념카드 필터 로직 ──
  const getFilteredCards = () => {
    const isSenior = session?.grade?.some(g => g.includes('고3') || g.includes('N수'));
    if (isSenior) return globalCards;

    if (!currentUnit) return [];
    return globalCards.filter(card => {
      const overrideUnit = card.override?.unit;
      if (overrideUnit) return overrideUnit === currentUnit;
      
      return card.unit === currentUnit || 
             (card.linked_problem_folders && card.linked_problem_folders.some(f => f.startsWith(currentUnit + '/'))) ||
             (card.source_file && card.source_file.includes(currentUnit));
    });
  };

  const filteredCards = getFilteredCards();
  const isSenior = session?.grade?.some(g => g.includes('고3') || g.includes('N수'));

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#09090b', color: 'white' }}>
      <div style={{ padding: '1rem', background: '#18181b', borderBottom: '1px solid #27272a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <strong>단계: {currentPhaseFlow.title.toUpperCase()}</strong>
          <span style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>({currentPhaseFlow.duration} 분)</span>
          {/* PCBS 단계 배지 — 수학 핵심 Phase에서만 표시 */}
          {['core', 'step', 'mock'].includes(currentPhaseFlow.phase) && (() => {
            const badgeMap = {
              P:     { label: 'P — Problem',     bg: '#3b82f6', desc: '구하는 것이 무엇?' },
              C:     { label: 'C — Clue',         bg: '#8b5cf6', desc: '핵심 단서는?' },
              B:     { label: 'B — Background',   bg: '#f59e0b', desc: '필요한 개념은?' },
              SOLVE: { label: '🔧 풀이 진행',      bg: '#10b981', desc: 'P+C+B 구조 연결' },
              S:     { label: 'S — Survey',        bg: '#ef4444', desc: '왜 이렇게 풀었나?' },
            };
            const b = badgeMap[pcbsPhase];
            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: b.bg + '22', border: `1px solid ${b.bg}`, borderRadius: '20px', padding: '3px 12px' }}>
                <span style={{ color: b.bg, fontWeight: 'bold', fontSize: '0.8rem' }}>{b.label}</span>
                <span style={{ color: '#a1a1aa', fontSize: '0.75rem' }}>— {b.desc}</span>
              </div>
            );
          })()}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {/* Ai Vision Solution 버튼 추가 */}
            {(['core', 'step', 'mock'].includes(currentPhaseFlow?.phase) || selectedUnit) && (
              <button 
                onClick={() => {
                  const targetUnit = selectedUnit || currentUnit;
                  if (targetUnit) {
                    setMessages(prev => {
                      const cleaned = prev.map(m => m.dynamicData || m.hintPlayer ? { ...m, dynamicData: undefined, hintPlayer: undefined } : m);
                      return [...cleaned, { role: 'user', content: `[${targetUnit}] Ai Vision Solution을 보여주세요!` }];
                    });
                    setTimeout(() => {
                      const pid = String(testProblemIdx).padStart(3, '0');
                      setMessages(prev => {
                        const cleaned = prev.map(m => m.dynamicData || m.hintPlayer ? { ...m, dynamicData: undefined, hintPlayer: undefined } : m);
                        return [...cleaned, { 
                          role: 'assistant', 
                          content: `[${targetUnit}] 문제 풀이가 막히셨나요? 걱정하지 마세요! Ai Vision Solution을 실행합니다.`,
                          hintPlayer: { unit: targetUnit, problemId: pid }
                        }];
                      });
                    }, 500);
                  } else {
                    alert("선택된 단원이 없습니다. 좌측 메뉴에서 세부 단원/단계를 선택해주세요.");
                  }
                }}
                className="hover-scale"
                style={{ background: 'linear-gradient(to right, #8b5cf6, #3b82f6)', border: 'none', padding: '0.8rem 2rem', borderRadius: '12px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '900', fontSize: '1.2rem', letterSpacing: '1px', whiteSpace: 'nowrap', boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)' }}
              >
                ✨ AI Vision Solution
              </button>
            )}

            <button 
              className="btn-primary hover-scale" 
              onClick={() => setShowPremiumLecture(true)}
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', color: 'white', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              👑 프리미엄 AI 강의
            </button>

            <button className="btn-secondary" onClick={testAdvance} style={{ background: '#ef4444', color: 'white', fontWeight: 'bold' }}>
              슈퍼 패스 (검수용 Next) <ChevronRight size={14}/>
            </button>
        </div>
      </div>

      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        {/* ── 칠판형 문제 카드 (problem_render가 있으면 우선) ── */}
        {chalkboardData ? (
          <ProblemCard data={chalkboardData} sourceImage={currentProblemImage} title={currentProblemTitle} />
        ) : (currentProblemImage || currentProblemTitle) ? (
          <div style={{ padding: '1.5rem', background: 'white', borderRadius: '12px', marginBottom: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#1e3a8a', width: '100%', textAlign: 'center', fontWeight: 'bold' }}>
              [{currentProblemTitle || '오늘의 실전 문제'}]
            </h3>
            
            {/* KaTeX 수식 기반 문제 텍스트 렌더링 (우선순위) - MathProblemRenderer 전용 컴포넌트 */}
            {currentProblemText ? (
              <div style={{ width: '100%', padding: '0.5rem 1rem' }}>
                <MathProblemRenderer text={currentProblemText} title={currentProblemTitle} sourceImage={currentProblemImage} />
              </div>
            ) : currentProblemImage && (
              <img 
                 key={currentProblemImage}
                 src={currentProblemImage} 
                 alt="오늘의 문제" 
                 onClick={() => setExpandedProblemImage(currentProblemImage)}
                 className="hover-scale"
                 style={{ width: '100%', height: '300px', objectFit: 'contain', borderRadius: '8px', cursor: 'zoom-in', transition: 'transform 0.2s' }} 
                 onError={(e) => { 
                   e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='200'><rect width='600' height='200' fill='%23f8fafc' rx='8' stroke='%23cbd5e1' stroke-width='2' stroke-dasharray='4'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%2364748b' font-family='sans-serif' font-size='16'>⚠ 해당 단계의 문제 이미지가 서버에 아직 업로드되지 않았습니다. (데이터 구축 예정)</text></svg>";
                   e.target.style.cursor = 'default';
                   e.target.onclick = null;
                 }}
              />
            )}
          </div>
        ) : null}

        {uploadedProblem && (
          <div style={{ padding: '1rem', background: '#1e1b4b', border: '1px dashed #6366f1', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <img src={uploadedProblem} alt="Upload Preview" style={{ height: '80px', borderRadius: '4px' }} />
            <div>
              <p style={{ color: '#818cf8', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>📤 외부 문제 업로드 대기중</p>
              <p style={{ fontSize: '0.85rem', color: '#a5b4fc', margin: 0 }}>메시지를 전송하면 선생님이 해당 문제를 기준으로 해설을 시작합니다.</p>
            </div>
          </div>
        )}

        {messages
          .filter((m, i, arr) => {
            if (m.role === 'system') return true; // Keep system notifications (like initial hints or file uploads)
            // Count how many non-system messages appear AFTER this message
            const laterNonSystemCount = arr.slice(i + 1).filter(msg => msg.role !== 'system').length;
            // Only show the most recent 2 non-system messages (1 user, 1 assistant)
            return laterNonSystemCount < 2;
          })
          .map((m, idx) => {
          if (m.role === 'system') {
             return <div key={idx} style={{ textAlign: 'center', color: '#818cf8', fontSize: '0.85rem', margin: '1rem 0' }}>{m.content}</div>;
          }
          return (
            <div key={idx} style={{ textAlign: m.role === 'user' ? 'right' : 'left', marginBottom: '1.5rem', width: '100%' }}>
              <div style={{ 
                display: 'inline-block', 
                padding: '1rem 1.5rem', 
                borderRadius: '12px', 
                background: m.role === 'user' ? '#3b82f6' : '#27272a', 
                maxWidth: (m.animationId || m.dynamicData || m.hintPlayer) ? '100%' : '80%', 
                width: (m.animationId || m.dynamicData || m.hintPlayer) ? '100%' : 'auto',
                lineHeight: '1.5',
                whiteSpace: 'pre-wrap',
                textAlign: 'left',
                boxSizing: 'border-box'
              }}>
                <strong>{m.role === 'user' ? '나' : ssot.name}:</strong><br/>
                {m.content}
                {m.animationId === 'sine_rule' && <div style={{marginTop: '1.5rem', width: '100%'}}><SineRuleAnimation /></div>}
                {m.animationId === 'cosine_rule' && <div style={{marginTop: '1.5rem', width: '100%'}}><CosineRuleAnimation /></div>}
                {m.animationId === 'triangle_area' && <div style={{marginTop: '1.5rem', width: '100%'}}><TriangleAreaAnimation /></div>}
                {m.dynamicData && <div style={{marginTop: '1.5rem', width: '100%'}}><DynamicProblemAnimation data={m.dynamicData} /></div>}
                {m.hintPlayer && (() => {
                  let mappedU = m.hintPlayer.unit;
                  const calcMapping = {
                    '[2단계] 수열의극한': '1)극한2',
                    '[4단계] 수열의극한': '1)극한4단계',
                    '[2단계] 급수': '2)급수2',
                    '[4단계] 급수': '2)급수4단계',
                    '[2단계] 지수로그함수의극한': '3)지수로그함수의극한',
                    '[2단계] 삼각함수합성과미분': '4)삼각함수합성과미분',
                    '[4단계] 지수로그삼각함수 미분': '3)지수로그삼각함수의 미분법 4단계',
                    '[2단계] 여러가지미분법2': '5)여러가지미분법2',
                    '[4단계] 여러가지 미분법': '4)여러가지 미분법 4단계',
                    '[2단계] 도함수의활용1': '6)도함수의활용1',
                    '[2단계] 도함수의활용2': '7)도함수의활용2',
                    '[4단계] 도함수의 활용': '5)도함수의 활용 4단계',
                    '[2단계] 여러가지 적분법': '7)여러가지적분',
                    '[4단계] 여러가지 함수의 적분': '6)여러가지 함수의 적분4단계',
                    '[2단계] 초월함수의 정적분': '8)정적분',
                    '[4단계] 정적분의 활용': '7)정적분의 활용 4단계',
                    '[2단계] 삼각함수합성과 여러 가지 공식': '4)삼각함수합성과미분'
                  };
                  mappedU = calcMapping[mappedU] || mappedU;
                  
                  let msgProblemImage = null;
                  if (['1)극한2', '2)급수2', '3)지수로그함수의극한', '4)삼각함수합성과미분', '5)여러가지미분법2', '6)도함수의활용1', '7)도함수의활용2', '7)여러가지적분', '8)정적분'].includes(mappedU)) {
                     const calcSymlinksMsg = {
                        '1)극한2': 'calc1',
                        '2)급수2': 'calc2',
                        '3)지수로그함수의극한': 'calc3',
                        '4)삼각함수합성과미분': 'calc4',
                        '5)여러가지미분법2': 'calc5',
                        '6)도함수의활용1': 'calc6',
                        '7)도함수의활용2': 'calc7_1',
                        '7)여러가지적분': 'calc7_2',
                        '8)정적분': 'calc8'
                     };
                     const imgF = calcSymlinksMsg[mappedU] || mappedU;
                     msgProblemImage = `/math_crops/미적분/2단계/${imgF}/${m.hintPlayer.problemId}.webp`;
                  } else if (['1)극한4단계', '2)급수4단계', '3)지수로그삼각함수의 미분법 4단계', '4)여러가지 미분법 4단계', '5)도함수의 활용 4단계', '6)여러가지 함수의 적분4단계', '7)정적분의 활용 4단계'].includes(mappedU)) {
                     msgProblemImage = `/math_crops/미적분/4단계/${mappedU}/${m.hintPlayer.problemId}.webp`;
                  } else if (mappedU && (mappedU.includes('등차') || mappedU.includes('등비'))) {
                     msgProblemImage = `/math_crops/(5)수학1 중간/2단계/등차등비2단계/${m.hintPlayer.problemId}.webp`; // fallback
                  } else if (['1)순열', '2)중복조합', '3)이항정리', '4)확률의뜻', '5)덧셈정리_조건부화률_독립시행', '6)확률변수와이항분포', '7)연속확률분포와정규분포', '8)표본평균과모평균'].includes(mappedU)) {
                     msgProblemImage = `/math_crops/확통수능/${mappedU}/${m.hintPlayer.problemId}.webp`;
                  } else if (selectedCourse === '수2') {
                     msgProblemImage = `/math_crops/(7)수학2/${mappedU}/${m.hintPlayer.problemId}.webp`;
                  }

                  return (
                    <div style={{marginTop: '1.5rem', width: '100%'}}>
                      <HintPlayerRouter unit={m.hintPlayer.unit} problemId={m.hintPlayer.problemId} problemImage={msgProblemImage} showQA={false} />
                    </div>
                  );
                })()}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      
      {/* 로컬 채점 시스템 */}
      <div style={{ padding: '1.5rem', borderTop: '1px solid #3f3f46', background: '#1e1e24' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.8rem' }}>
          <strong style={{ color: '#fbbf24', fontSize: '1.1rem', whiteSpace: 'nowrap' }}>✅ 로컬 채점</strong>
          <input 
            type="text" 
            placeholder="정답을 입력하세요" 
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid #52525b', background: '#27272a', color: '#fff', flex: 1 }}
          />
          <button 
            onClick={() => {
              let rawAnswer = null;
              if (currentProblemRawData) {
                 const d = currentProblemRawData;
                 rawAnswer = d.answer || d.finalAnswer || d.solution?.finalAnswer || d.avs?.finalAnswer || d.problem_render?.answer;
              }
              if (!rawAnswer && session?.curriculumData?.lessonContent?.core?.problems) {
                   const probs = session.curriculumData.lessonContent.core.problems;
                   if (probs.length >= testProblemIdx) {
                       rawAnswer = probs[testProblemIdx - 1]?.answer || probs[testProblemIdx - 1]?.finalAnswer;
                   }
              }

              if (!rawAnswer) {
                alert("이 문제는 정답 데이터가 준비되지 않았습니다.");
                return;
              }

              const normalizeAnswer = (ans) => {
                if (!ans) return '';
                return String(ans)
                  .replace(/\s+/g, '')
                  .replace(/\[|\{/g, '(')
                  .replace(/\]|\}/g, ')')
                  .replace(/\\pi/gi, 'π')
                  .replace(/\\sqrt/gi, '√')
                  .replace(/\\frac\{\s*([^}]+)\s*\}\{\s*([^}]+)\s*\}/g, '$1/$2')
                  .replace(/\^/g, '')
                  .replace(/,/g, '')
                  .replace(/\\/g, '')
                  .toLowerCase();
              };

              const normUser = normalizeAnswer(userAnswer);
              const normCorrect = normalizeAnswer(rawAnswer);

              const isCorrect = normUser === normCorrect;
              setGradingResult(isCorrect ? 'correct' : 'incorrect');

              const resultToSave = {
                problemId: testProblemIdx,
                unit: selectedUnit || currentUnit,
                userAnswer: userAnswer,
                correctAnswer: rawAnswer,
                isCorrect: isCorrect,
                timestamp: Date.now()
              };
              
              const history = JSON.parse(localStorage.getItem('localGradingHistory') || '[]');
              history.push(resultToSave);
              localStorage.setItem('localGradingHistory', JSON.stringify(history));
            }}
            style={{ padding: '0.8rem 1.5rem', borderRadius: '8px', background: '#10b981', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
          >
            정답 제출
          </button>
          <button 
            onClick={() => {
              const targetUnit = selectedUnit || currentUnit;
              if (targetUnit) {
                setMessages(prev => {
                  const cleaned = prev.map(m => m.dynamicData || m.hintPlayer ? { ...m, dynamicData: undefined, hintPlayer: undefined } : m);
                  return [...cleaned, { role: 'user', content: `[${targetUnit}] Ai Vision Solution을 보여주세요!` }];
                });
                setTimeout(() => {
                  const pid = String(testProblemIdx).padStart(3, '0');
                  setMessages(prev => {
                    const cleaned = prev.map(m => m.dynamicData || m.hintPlayer ? { ...m, dynamicData: undefined, hintPlayer: undefined } : m);
                    return [...cleaned, { 
                      role: 'assistant', 
                      content: `[${targetUnit}] 문제 풀이가 막히셨나요? 걱정하지 마세요! Ai Vision Solution을 실행합니다.`,
                      hintPlayer: { unit: targetUnit, problemId: pid }
                    }];
                  });
                }, 500);
              } else {
                alert("선택된 단원이 없습니다.");
              }
            }}
            style={{ padding: '0.8rem 1.5rem', borderRadius: '8px', background: '#8b5cf6', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
          >
            Ai Vision Solution으로 풀이 확인
          </button>
          <button 
            onClick={testAdvance}
            style={{ padding: '0.8rem 1.5rem', borderRadius: '8px', background: '#3b82f6', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
          >
            다음 문제
          </button>
        </div>
        {gradingResult === 'correct' && (
          <div style={{ color: '#10b981', fontWeight: 'bold', marginTop: '0.5rem', marginLeft: '0.5rem' }}>
            🎉 정답입니다. Ai Vision Solution으로 풀이 과정을 확인해보세요.
          </div>
        )}
        {gradingResult === 'incorrect' && (
          <div style={{ color: '#ef4444', fontWeight: 'bold', marginTop: '0.5rem', marginLeft: '0.5rem' }}>
            ❌ 다시 풀어보세요. 필요하면 Ai Vision Solution을 확인하세요.
          </div>
        )}
      </div>

      {/* 하단 고정 입력 바 */}
      <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #27272a', background: '#18181b' }}>
        <div style={{ marginBottom: '0.8rem', color: '#a1a1aa', fontSize: '0.85rem', display: 'flex', alignItems: 'center' }}>
          <BookOpen size={16} style={{ marginRight: '6px', color: '#3b82f6' }}/>
          <strong>안내:</strong> 현재 단계({currentPhaseFlow.title})의 문제를 확인하고 풀이 과정이나 단서를 질문(입력)하세요.
        </div>
        
        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
           <label style={{ cursor: 'pointer', padding: '0.8rem', borderRadius: '12px', background: '#27272a', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: '0.2s', border: '1px solid transparent' }} title="문제 올리기">
             <Paperclip size={20} color="#a1a1aa" />
             <input type="file" hidden accept="image/*,.pdf" onChange={handleProblemUpload} />
           </label>
           
           <input 
              type="text" 
              placeholder="답변을 입력하세요..." 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handeSubmit()}
              style={{ flex: 1, padding: '1rem', borderRadius: '12px', border: '1px solid #3f3f46', background: '#27272a', color: '#fff' }} 
           />
           
           <button 
              title="음성 입력 마이크"
              style={{ padding: '0.8rem', borderRadius: '12px', background: isRecording ? '#ef4444' : '#27272a', border: isRecording ? 'none' : '1px solid #3f3f46', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: '0.2s' }}
              onClick={toggleRecording}
           >
             <Mic size={20} color={isRecording ? "white" : "#a1a1aa"} />
           </button>

            <button className="btn-primary" onClick={handeSubmit} disabled={loading} style={{ padding: '0 1.5rem', borderRadius: '12px', height: '100%', display: 'flex', alignItems: 'center' }}>
             {loading ? '...' : <><Send size={18} style={{marginRight: '6px'}}/> 전송</>}
           </button>
        </div>
      </div>

      {/* ── 개념카드 전용 오버레이 모달 ── */}
      {showConceptModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#18181b', borderRadius: '16px', width: '80%', maxWidth: '900px', height: '80vh', display: 'flex', flexDirection: 'column', border: '1px solid #3f3f46', overflow: 'hidden' }}>
            <div style={{ padding: '1.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #27272a', background: '#27272a' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={20} color="#3b82f6" /> 
                [{isSenior ? '통합 수학 전체' : currentUnit}] 개념카드
              </h3>
              <button 
                onClick={() => setShowConceptModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
            </div>
            
            <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
              {filteredCards.length > 0 ? (
                filteredCards.map((card, idx) => (
                  <div 
                    key={card.id || idx} 
                    style={{ background: '#09090b', borderRadius: '12px', border: '1px solid #3f3f46', overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: 'zoom-in', transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    onClick={() => setSelectedExpandedCard(card)}
                  >
                    <div style={{ padding: '0.8rem', background: '#27272a', borderBottom: '1px solid #3f3f46', fontWeight: 'bold', fontSize: '0.9rem', textAlign: 'center' }}>
                      [{card.unit || '공통'}] {card.title || card.card_title || '무제 개념'}
                    </div>
                    <div style={{ flex: 1, background: 'white', padding: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'black', fontSize: '0.9rem', overflow: 'hidden' }}>
                      {card.content ? (
                        <div style={{ width: '100%', pointerEvents: 'none' }}>
                          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{card.content}</ReactMarkdown>
                        </div>
                      ) : (
                      <img 
                        src={`/concept_cards/${card.image_path}`} 
                        alt={card.card_title} 
                        style={{ width: '100%', height: '300px', objectFit: 'contain' }} 
                        loading="lazy"
                      />
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: '#a1a1aa' }}>
                  현재 단원({currentUnit})에 매칭되는 개념카드가 없습니다.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── 개념카드 1장 전체화면 확대 모달 ── */}
      {selectedExpandedCard && (
        <div 
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.95)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setSelectedExpandedCard(null)}
        >
          <div 
             style={{ background: 'white', padding: '2rem', borderRadius: '12px', maxWidth: '900px', width: '90%', maxHeight: '90vh', overflowY: 'auto', color: 'black', position: 'relative', cursor: 'auto' }}
             onClick={(e) => e.stopPropagation()}
          >
            {selectedExpandedCard.content ? (
              <div style={{ fontSize: '1.2rem', lineHeight: '1.8' }}>
                <h2>{selectedExpandedCard.title || selectedExpandedCard.card_title}</h2>
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{selectedExpandedCard.content}</ReactMarkdown>
                {selectedExpandedCard.id === 'trig_app_01_proof' && <SineRuleAnimation />}
                {selectedExpandedCard.id === 'trig_app_02_proof' && <CosineRuleAnimation />}
                {selectedExpandedCard.id === 'trig_app_03_proof' && <TriangleAreaAnimation />}
              </div>
            ) : (
              <img 
                src={`/concept_cards/${selectedExpandedCard.image_path}`} 
                alt={selectedExpandedCard.card_title} 
                style={{ width: '100%', height: 'auto', objectFit: 'contain' }} 
              />
            )}
          </div>
          <button 
            style={{ position: 'absolute', top: '2rem', right: '2rem', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '50%', width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onClick={(e) => { e.stopPropagation(); setSelectedExpandedCard(null); }}
            title="닫기"
          >
            <X size={36} />
          </button>
        </div>
      )}

      {/* ── 문제지 확대보기 풀스크린 모달 ── */}
      {expandedProblemImage && (
        <div 
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.9)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out' }}
          onClick={() => setExpandedProblemImage(null)}
        >
          <div 
             style={{ background: 'white', padding: '1rem', borderRadius: '12px', maxWidth: '95vw', maxHeight: '95vh', overflowY: 'auto', position: 'relative', cursor: 'auto' }}
             onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={expandedProblemImage} 
              alt="확대된 문제" 
              style={{ width: '100%', height: 'auto', objectFit: 'contain' }} 
            />
          </div>
          <button 
            style={{ position: 'absolute', top: '2rem', right: '2rem', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '50%', width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onClick={() => setExpandedProblemImage(null)}
          >
            <X size={32} />
          </button>
        </div>
      )}

      {/* ── 프리미엄 AI 강의 모달 ── */}
      {showPremiumLecture && (
        <PremiumLectureModal onClose={() => setShowPremiumLecture(false)} />
      )}

    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: 'red', background: 'black', height: '100vh', whiteSpace: 'pre-wrap' }}>
          <h2>Crash Detected!</h2>
          <p>{this.state.error && this.state.error.toString()}</p>
          <p>{this.state.error?.stack}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function MathClassroomScreenContent() {
  const location = useLocation();
  const { teacherId } = useParams();
  const rawTeacher = location.state?.teacher || (teacherId ? getTeacherById(teacherId) : null) || { id: 'h_math6', name: '윤수아 선생님', courseName: '수학2 (미적분 기초)', targetGrades: ['고2'], targetRanks: ['3등급'] };
  const teacher = rawTeacher.id ? getTeacherById(rawTeacher.id) : rawTeacher;

  useEffect(() => {
    console.log('[MATH SCREEN LOADED]', teacher);
  }, [teacher]);

  const [timeLeft, setTimeLeft] = useState(60 * 60);

  useEffect(() => {
    console.log('[TIMER_START]');
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(t);
          console.log(`[TIMER_TICK] 00:00`);
          return 0;
        }
        const next = Math.max(0, prev - 1);
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Hook 내부는 SSOT 객체를 받음
  const { session, setSession } = useMathLessonSession(teacher, {
    unitOverride: location.state?.unitOverride,
    phaseIndexOverride: location.state?.phaseIndexOverride
  });
  const navigate = useNavigate();

  // 강좌 정보 및 등급별 UI State
  const [openSections, setOpenSections] = useState({});
  const [selectedUnit, setSelectedUnit] = useState(() => location.state?.unitOverride || null);
  const [testProblemIdx, setTestProblemIdx] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState(() => {
    if (location.state?.elective) return location.state.elective;
    const saved = localStorage.getItem(`last_course_${teacher?.id || 'default'}`);
    if (saved) return saved;

    const tId = teacher?.id || '';
    if (tId === 'h_math7' || tId === 'h_math8' || tId === 'h_math9') return '미적분';
    if (tId === 'h_math4' || tId === 'h_math5' || tId === 'h_math6' || tId === 'h_math_calc') return '수2';
    if (tId === 'h_math1' || tId === 'h_math2' || tId === 'h_math3') return '수1';
    
    if (teacher?.targetGrades?.some(g => g.includes('고3') || g.includes('N수'))) return '미적분';
    return '수2';
  });
  const toggleSection = (sec) => setOpenSections(prev => ({ ...prev, [sec]: !prev[sec] }));

  useEffect(() => {
    if (location.state?.unitOverride) {
      const u = location.state.unitOverride;
      // unit이 속한 section을 찾아서 열어준다
      const sb = getSidebarData();
      const sec = sb.sections.find(s => s.items.some(i => typeof i === 'string' && i.includes(u)));
      if (sec) {
        setOpenSections(prev => ({ ...prev, [sec.name]: true }));
        const item = sec.items.find(i => typeof i === 'string' && i.includes(u));
        if (item) {
           setSelectedUnit(item);
           // phaseIndexOverride 도 있다면 해당 탭을 열기 위해 추가 처리 가능 (현재는 setSelectedUnit으로 일단이동)
        }
      }
    }
  }, [location.state?.unitOverride, session?.curriculumData]);

  useEffect(() => {
    if (session?.grade?.some(g => g.includes('고3') || g.includes('N수')) || teacher?.targetGrades?.some(g => g.includes('고3') || g.includes('N수'))) {
      if (teacher?.routeId === 'h_math_calc') {
         setSelectedCourse('수2');
      } else {
         setSelectedCourse('미적분');
      }
    }
  }, [session?.grade, teacher?.targetGrades, teacher?.routeId]);

  const getSidebarData = () => {
    if (!session) return { title: '', sections: [] };
    const ranks = session.rank || [];
    const isTopRank = ranks.some(r => r.includes('1등급') || r.includes('2등급'));
    const isMidRank = ranks.some(r => r.includes('3등급') || r.includes('4등급') || r.includes('5등급'));

    let levels = ['2단계', '3단계', '4단계'];
    if (isTopRank && !ranks.includes('4등급') && !ranks.includes('5등급')) {
      levels = ['3단계', '4단계']; // 최상위권은 3단계부터
    } else {
      levels = ['2단계', '3단계', '4단계']; // 테스트를 위해 4단계도 보이도록 수정
    }

    const isGrade3 = session.grade?.some(g => g.includes('고3') || g.includes('N수')) || teacher?.targetGrades?.some(g => g.includes('고3') || g.includes('N수'));
    const isGrade2 = session.grade?.some(g => g.includes('고2')) || teacher?.courseName?.includes('대수') || teacher?.targetGrades?.some(g => g.includes('고2'));
    
    // Course-based curriculum mapping (Primary)
    if (selectedCourse === '미적분') {
      return {
        title: 'Premium 미적분 (고3 전용)',
        sections: [
          { name: '1. 수열의 극한', items: ['[2단계] 수열의극한', '[4단계] 수열의극한'] },
          { name: '2. 급수', items: ['[2단계] 급수', '[4단계] 급수'] },
          { name: '3. 지수/로그/삼각함수 극한과 미분', items: ['[2단계] 지수로그함수의극한', '[2단계] 삼각함수합성과 여러 가지 공식', '[4단계] 지수로그삼각함수 미분'] },
          { name: '4. 여러가지 미분법', items: ['[2단계] 여러가지미분법2', '[4단계] 여러가지 미분법'] },
          { name: '5. 도함수의 활용', items: ['[2단계] 도함수의활용1', '[2단계] 도함수의활용2', '[4단계] 도함수의 활용'] },
          { name: '6. 여러가지 함수의 적분', items: ['[2단계] 여러가지 적분법', '[4단계] 여러가지 함수의 적분'] },
          { name: '7. 초월함수의 정적분 및 활용', items: ['[2단계] 초월함수의 정적분', '[4단계] 정적분의 활용'] }
        ]
      };
    } 
    
    if (selectedCourse === '확률과통계') {
      return {
        title: '확률과 통계 (고3 수능 전용)',
        sections: [
          { name: '수능 대비 실전', items: [
             '1)순열', '2)중복조합', '3)이항정리', '4)확률의뜻', '5)덧셈정리_조건부화률_독립시행', '6)확률변수와이항분포', '7)연속확률분포와정규분포', '8)표본평균과모평균'
          ]}
        ]
      };
    }

    if (selectedCourse === '모의고사') {
      return {
        title: '멘토스 모의고사 (총 12회)',
        sections: [
          { name: '제 1~3회 (6월 모평)', items: ['제 1회 고3 6월 모의고사 (2025)', '제 2회 고3 6월 모의고사 (2024)', '제 3회 고3 6월 모의고사 (2023)'] },
          { name: '제 4~6회 (수능 기출)', items: ['제 4회 고3 수능 기출 (2025)', '제 5회 고3 수능 기출 (2024)', '제 6회 고3 수능 기출 (2023)'] },
          { name: '제 7~9회 (9월 모평)', items: ['제 7회 고3 9월 모의고사 (2025)', '제 8회 고3 9월 모의고사 (2024)', '제 9회 고3 9월 모의고사 (2023)'] },
          { name: '제 10~12회 (3월 학평)', items: ['제 10회 고3 3월 학평 (2026)', '제 11회 고3 3월 학평 (2025)', '제 12회 고3 3월 학평 (2024)'] }
        ]
      };
    }

    if (selectedCourse === '수2' || selectedCourse === '수학2') {
      return {
        title: '수학2 (미적분 기초)',
        sections: [
          { name: '1. 함수의 극한', items: ['함수의 극한 2단계', '함수의극한3단계', '함수의극한4단계'] },
          { name: '2. 함수의 연속', items: ['함수의 연속 2단계', '함수의연속3단계', '함수의연속4단계', '연속까자 모의고사'] },
          { name: '3. 미분계수', items: ['미분계수 2단계', '미분계수3단계', '미분계수4단계'] },
          { name: '4. 도함수의 활용', items: ['도함수의 활용1 2단계', '도함수의활용2 2단계', '미분의활용 2단계', '도함수의활용3단계', '도함수의 활용 4단계'] },
          { name: '5. 부정적분과 정적분', items: ['부정적분과 정적분 2단계', '부정적분과 정적분 3단계', '부정적분과 정적분 4단계'] },
          { name: '6. 정적분의 활용', items: ['정적분 2단계', '정적분의 활용 2단계', '정적분의 활용 3단계', '정적분의 활용 4단계'] }
        ]
      };
    }

    if (selectedCourse === '수1' || selectedCourse === '수학1' || selectedCourse === '대수') {
      return {
        title: '수학1 (대수) 전체',
        sections: [
          { name: '지수', items: levels.map(l => `지수${l}`) },
          { name: '로그', items: levels.map(l => `로그${l}`) },
          { name: '지수함수', items: levels.map(l => `지수함수${l}`) },
          { name: '로그함수', items: levels.map(l => `로그함수${l}`) },
          { name: '삼각함수성질', items: levels.filter(l => l !== '4단계').map(l => `삼각함수성질${l}`) },
          { name: '삼각함수그래프', items: levels.map(l => `삼각함수그래프${l}`) },
          { name: '삼각함수의 활용', items: levels.map(l => l === '4단계' ? '삼각함수활용 4단계(68)' : `삼각함수활용${l}`) },
          { name: '등차등비수열', items: levels.map(l => `등차등비${l}`) },
          { name: '시그마용법', items: levels.map(l => `시그마용법${l}`) },
          { name: '귀납적정의', items: levels.map(l => `귀납적정의${l}`) }
        ]
      };
    }

    // Default for Lower Grades or unselected
    return {
      title: teacher.courseName || '수학(상)(1학기 기말)',
      sections: [
        { name: '고차방정식', items: levels.map(l => `고차방정식${l}`) },
        { name: '일차부등식', items: levels.map(l => `일차부등식${l}`) },
        { name: '이차부등식', items: levels.map(l => `이차부등식${l}`) },
        { name: '경우의수', items: levels.map(l => `경우의수${l}`) },
        { name: '행렬', items: levels.map(l => `행렬${l}`) },
        { name: '점과좌표', items: levels.map(l => `점과좌표${l}`) },
        { name: '직선의방정식', items: levels.map(l => `직선의방정식${l}`) },
        { name: '원의방정식', items: levels.map(l => `원의방정식${l}`) },
        { name: '도형의이동', items: levels.map(l => `도형의이동${l}`) }
      ]
    };
  };
  const sidebarData = getSidebarData();

  useEffect(() => {
    if (selectedCourse) {
      localStorage.setItem(`last_course_${teacher?.id || 'default'}`, selectedCourse);
    }
  }, [selectedCourse, teacher?.id]);

  useEffect(() => {
    if (session) {
      console.log("[MathClassroomScreen] Pure SSOT Session Started");
    }
  }, [!!session]);

  if (!session) return <div style={{ color: 'white', padding: '2rem', background: '#09090b', height: '100vh' }}>Loading V2 Engine... (Session is null). Teacher: {JSON.stringify(teacher)}</div>;
  if (session.flow.length === 0) return <div style={{ color: 'white', padding: '2rem', background: '#09090b', height: '100vh' }}>Loading V2 Engine... (Flow is 0). Teacher ID: {teacher?.id}. ssot.id: {teacher?.id}</div>;

  // 1. flow의 첫 단계 상태가 homework_gate 이면 Gate UI 렌더
  const currentPhase = session.flow[session.currentPhaseIndex]?.phase;
  
  return (
    <div style={{ display: 'flex', height: '100vh', background: '#09090b', color: 'white', position: 'relative' }}>
      
      {/* Global Timer Overlay */}
      <div style={{ position: 'absolute', top: '15px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(239, 68, 68, 0.9)', color: 'white', padding: '0.5rem 1.5rem', borderRadius: '30px', fontWeight: 'bold', zIndex: 10, display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', fontFamily: 'monospace', fontSize: '1.2rem', letterSpacing: '1px' }}>
        <Clock size={20} />
        {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
      </div>

      {/* 사이드바 UI (옵션) */}
      <div style={{ width: '250px', borderRight: '1px solid #27272a', padding: '1.5rem' }}>
        <h2 style={{ color: '#10b981', marginBottom: '1rem' }}>{teacher.name}</h2>
        <p style={{ fontSize: '0.85rem', color: '#a1a1aa', marginBottom: '0.3rem' }}><strong>Target Grades:</strong> {session.grade?.join(', ')}</p>
        <p style={{ fontSize: '0.85rem', color: '#a1a1aa', marginBottom: '1rem' }}><strong>Target Ranks:</strong> {session.rank?.join(', ')}</p>
        
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
          <p style={{ color: '#f3f4f6', fontWeight: 'bold' }}>Session Info</p>
          <hr style={{ borderColor: '#3f3f46', margin: '0.5rem 0' }} />
          <p style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>Round: <strong style={{color:'#3b82f6'}}>{session.round}회차</strong></p>
        </div>

        <button 
          onClick={() => navigate('/homework', { state: { teacher } })} 
          style={{ width: '100%', padding: '0.8rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '2rem' }}
        >
          <CheckCircle size={18} /> 숙제함 가기
        </button>

        {/* 커리큘럼 아코디언 드롭다운 (학생/강사 네비게이션) */}
        <div>
          {(session.grade?.some(g => g.includes('고3') || g.includes('N수') || g.includes('고2')) || teacher?.targetGrades?.some(g => g.includes('고3') || g.includes('N수') || g.includes('고2')) || teacher?.courseName?.includes('대수') || teacher?.courseName?.includes('미적분')) && (
            <select 
              value={selectedCourse} 
              onChange={(e) => setSelectedCourse(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem', background: '#27272a', color: 'white', border: '1px solid #3f3f46', borderRadius: '4px' }}
            >
              <option value="수1">수학1 (대수)</option>
              <option value="수2">수학2 (미적분 기초)</option>
              <option value="미적분">미적분 (고3 전용)</option>
              <option value="확률과통계">확률과 통계 (고3 전용)</option>
              <option value="모의고사">고3 모의고사</option>
            </select>
          )}
          <h3 style={{ fontSize: '1rem', color: '#f8fafc', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #3f3f46' }}>
            {sidebarData.title}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {sidebarData.sections.map((sec, i) => (
              <div key={i}>
                <div 
                  onClick={() => {
                    if (sec.items.length === 0) setSelectedUnit(sec.name);
                    else toggleSection(sec.name);
                  }}
                  style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                    padding: '0.5rem 0.5rem', cursor: 'pointer', borderRadius: '4px',
                    background: selectedUnit === sec.name ? 'rgba(59, 130, 246, 0.2)' : (openSections[sec.name] ? 'rgba(59, 130, 246, 0.1)' : 'transparent'),
                    color: selectedUnit === sec.name ? '#60a5fa' : (openSections[sec.name] ? '#93c5fd' : '#d4d4d8'),
                    fontWeight: selectedUnit === sec.name ? 'bold' : 'normal'
                  }}
                >
                  <span style={{ fontSize: '0.9rem' }}>{sec.name}</span>
                  {sec.items.length > 0 && (
                    <ChevronDown size={14} style={{ transform: openSections[sec.name] ? 'rotate(0deg)' : 'rotate(-90deg)', transition: '0.2s' }} />
                  )}
                </div>
                
                {/* 하위 레벨(Levels) 렌더링 */}
                {sec.items.length > 0 && openSections[sec.name] && (
                  <div style={{ marginLeft: '1rem', borderLeft: '1px solid #3f3f46', paddingLeft: '0.5rem', marginTop: '0.2rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    {sec.items.map((subLevel, j) => (
                      <div 
                        key={j}
                        onClick={() => {
                          if (selectedCourse === '모의고사') {
                             navigate('/class/mock-exam', { state: { title: subLevel } });
                          } else {
                             setSelectedUnit(subLevel);
                             setTestProblemIdx(1); 
                          }
                        }}
                        style={{
                          fontSize: '0.85rem', padding: '0.4rem 0.5rem', cursor: 'pointer', borderRadius: '4px',
                          color: selectedUnit === subLevel ? '#3b82f6' : '#a1a1aa',
                          background: selectedUnit === subLevel ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                          fontWeight: selectedUnit === subLevel ? 'bold' : 'normal'
                        }}
                      >
                        - {subLevel}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <LessonRenderer session={session} setSession={setSession} ssot={teacher} timeLeft={timeLeft} selectedUnit={selectedUnit} setSelectedUnit={setSelectedUnit} testProblemIdx={testProblemIdx} setTestProblemIdx={setTestProblemIdx} selectedCourse={selectedCourse} />
      <style>{katexStyle}</style>
    </div>
  );
}

export default function MathClassroomScreen() {
  return (
    <ErrorBoundary>
      <MathClassroomScreenContent />
    </ErrorBoundary>
  );
}

// trigger reload
