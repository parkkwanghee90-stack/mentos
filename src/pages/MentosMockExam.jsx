import React, { useState } from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Maximize2, Minimize2, PenTool, CheckCircle, Database } from 'lucide-react';
import '@/pages/LessonTest.css';

// ----------------------------------------------------
// 대성콘스탄트 대응 30문항 통모의고사 더미 데이터베이스 (선택과목 분리)
// ----------------------------------------------------
const commonQuestions = [
  { id: 1, type: "2점", text: "$$3^{-1+\\sqrt{2}} \\times 3^{1-\\sqrt{2}}$$ 의 값은?", options: ["$1$", "$3$", "$9$", "$27$", "$81$"], answer: 0, tag: '지수' },
  { id: 2, type: "2점", text: "함수 $f(x)=x^3 + 3x$ 에 대하여 $f'(1)$ 의 값은?", options: ["2", "4", "6", "8", "10"], answer: 2, tag: '미분' },
  { id: 3, type: "3점", text: "등차수열 $\\{a_n\\}$ 에 대하여 $a_2 + a_4 = 10, a_6 = 11$ 일 때, $a_1$ 의 값은?", options: ["-1", "1", "3", "5", "7"], answer: 1, tag: '수열' },
  { id: 4, type: "3점", text: "함수 $f(x)=\\begin{cases} x^2+a & (x < 2) \\\\ 3x-1 & (x \\ge 2) \\end{cases}$ 가 $x=2$ 에서 연속일 때, 상수 $a$ 의 값은?", options: ["-1", "0", "1", "2", "3"], answer: 2, tag: '함수의 극한' },
  { id: 5, type: "3점", text: "$$\\int_0^1 (3x^2 - 4x + 2) dx$$ 의 값은?", options: ["-1", "0", "1", "2", "3"], answer: 2, tag: '적분' },
  { id: 6, type: "3점", text: "방정식 $3^{2x} - 4 \\cdot 3^{x} + 3 = 0$ 의 모든 실근의 합은?", options: ["0", "1", "2", "3", "4"], answer: 1, tag: '지수방정식' },
  { id: 7, type: "3점", text: "곡선 $y=x^3 - 3x^2 + 2x$ 와 $x$축으로 둘러싸인 부분의 넓이는?", options: ["$\\frac{1}{4}$", "$\\frac{1}{2}$", "$\\frac{3}{4}$", "$1$", "$\\frac{5}{4}$"], answer: 1, tag: '적분 활용' },
  { id: 8, type: "3점", text: "그림과 같이 반지름의 길이가 $4$ 이고 중심각의 크기가 $\\frac{\\pi}{3}$ 인 부채꼴 $\\rm OAB$ 가 있다. 선분 $\\rm OA$ 를 $1:3$ 으로 내분하는 점을 $\\rm P$, 선분 $\\rm OB$ 를 $3:1$ 로 내분하는 점을 $\\rm Q$ 라 할 때, 삼각형 $\\rm OPQ$ 의 넓이는?", figure: "geom_triangle_opq", options: ["$\\frac{3\\sqrt{3}}{4}$", "$\\sqrt{3}$", "$\\frac{5\\sqrt{3}}{4}$", "$\\frac{3\\sqrt{3}}{2}$", "$\\frac{7\\sqrt{3}}{4}$"], answer: 0, tag: '삼각함수 활용' },
  { id: 9, type: "4점", text: "수열 $\\{a_n\\}$ 이 다음 조건을 만족시킨다. \n\n (가) $a_1 = 2$ \n (나) 모든 자연수 $n$ 에 대하여 $a_{n+1} = \\begin{cases} a_n + 3 & (a_n < 10) \\\\ a_n - 5 & (a_n \\ge 10) \\end{cases}$ \n\n $\\sum_{k=1}^{15} a_k$ 의 값은?", options: ["45", "50", "55", "60", "65"], answer: 3, tag: '수열의 합' },
  { id: 10, type: "4점", text: "함수 $f(x) = |\\sin \\frac{\\pi x}{2}|$ 에 대하여 $\\int_0^3 f(x) dx$ 의 값은?", options: ["$\\frac{2}{\\pi}$", "$\\frac{3}{\\pi}$", "$\\frac{4}{\\pi}$", "$\\frac{5}{\\pi}$", "$\\frac{6}{\\pi}$"], answer: 4, tag: '삼각함수 적분' },
  { id: 11, type: "4점", text: "양수 $a$ 와 실수 $b$ 에 대하여 함수 $f(x)=a \\cos x + b$ 의 최댓값이 $5$, 최솟값이 $-1$ 일 때, $ab$ 의 값은?", options: ["2", "4", "6", "8", "10"], answer: 2, tag: '삼각함수그래프' },
  { id: 12, type: "4점", text: "최고차항의 계수가 $\\frac{1}{2}$ 인 삼차함수 $f(x)$ 와 실수 $t$ 에 대하여 방정식 $f(x)=t$ 의 서로 다른 실근의 개수를 $g(t)$ 라 하자. 함수 $g(t)$ 가 $t=\\alpha, t=\\beta \\;(\\alpha < \\beta)$ 에서 불연속이고, $\\int_\\alpha^\\beta g(t)dt = 12$ 이다. $f(0)=3, f'(0)<0$ 일 때, $f(4)$ 의 값은?", options: ["18", "20", "23", "25", "27"], answer: 2, tag: '미분 킬러로직' },
  { id: 13, type: "4점", text: "수열 $\\{a_n\\}$ 이 $a_1 = 1$, $a_2 = 3$ 이고 모든 자연수 $n$ 에 대하여 \n$$a_{n+2} = \\begin{cases} a_{n+1} + a_n & (n\\text{이 홀수}) \\\\ a_{n+1} - a_n & (n\\text{이 짝수})\\end{cases}$$\n를 만족시킬 때, $\\sum_{k=1}^{30} a_k$ 의 값은?", options: ["50", "55", "60", "65", "70"], answer: 1, tag: '수열의 귀납적' },
  { id: 14, type: "4점", text: "두 양수 $a, b$ 와 최고차항의 계수가 $1$ 인 삼차함수 $f(x)$ 에 대하여 함수 $g(x) = \\begin{cases} f(x)-a & (x < 0) \\\\ f(x-b) & (x \\ge 0) \\end{cases}$ 이 다음 조건을 만족시킨다. \n\n(가) 함수 $g(x)$ 는 실수 전체의 집합에서 미분가능하다.\n(나) $g(x)$ 는 $x=1$ 과 $x=3$ 에서만 극값을 갖는다.\n\n $\\int_0^3 g(x) dx$ 의 값은?", options: ["$\\frac{11}{4}$", "3", "$\\frac{13}{4}$", "$\\frac{7}{2}$", "$\\frac{15}{4}$"], answer: 3, tag: '미적분 킬러 ㄱㄴㄷ' },
  { id: 15, type: "4점", text: "모든 항이 정수인 수열 $\\{a_n\\}$ 이 모든 자연수 $n$ 에 대하여 다음 조건을 만족시킨다. \n\n(가) $a_{n+1} = \\begin{cases} -a_n - 2 & (a_n > 0) \\\\ 2a_n + 3 & (a_n \\le 0) \\end{cases}$ \n(나) $\\sum_{k=1}^{10} a_k = -15$ \n\n$a_1 > 0$ 이고 $a_{10} = a_1$ 일 때, $a_1 + a_2 + a_3$ 의 값은?", options: ["-4", "-2", "0", "2", "4"], answer: 2, tag: '수열 킬러 점화식', hint: {
      clue: "수열의 점화식은 정방향 규칙 전개가 핵심입니다. $a_1$ 부터 하나씩 추론해 보세요.",
      bg1: "$a_1 > 0$ 이므로 $a_2 = -a_1 - 2 < 0$ 이 됩니다.",
      bg2: "$a_2 \\le 0$ 이므로 $a_3 = 2a_2 + 3 = -2a_1 - 1$ 로 부호가 분기됩니다.",
      bg3: "양수/음수 케이스를 나눠 1주기($a_{10}$ 까지)의 합 $\\sum$ 기호를 전개합니다.",
      bg4: "👉 $a_1=2$ 가 도출되며 정답 배열이 완성됩니다!",
      survey: "수능 수열 킬러 특유의 노가다(나열 추론), 확실히 체득하셨나요?"
  }},
  { id: 16, type: "3점", text: "$\\log_2 16 + \\log_3 27$ 의 값을 구하시오.", options: [], answer: "7", tag: '로그' },
  { id: 17, type: "3점", text: "함수 $f(x)=x^4 - 2x^2 + 3$ 에 대하여 $f'(2)$ 의 값을 구하시오.", options: [], answer: "24", tag: '도함수' },
  { id: 18, type: "3점", text: "$\\sum_{k=1}^5 (2k - 1)$ 의 값을 구하시오.", options: [], answer: "25", tag: '시그마' },
  { id: 19, type: "3점", text: "곡선 $y=x^3 - 3x + 2$ 위의 점 $(2, 4)$ 에서의 접선의 기울기를 구하시오.", options: [], answer: "9", tag: '접선의방정식' },
  { id: 20, type: "4점", text: "다항함수 $f(x)$ 가 $f(x) = 3x^2 + \\int_0^1 2x f(t) dt$ 를 만족시킬 때, $f(2)$ 의 값을 구하시오.", options: [], answer: "8", tag: '정적분함수' },
  { id: 21, type: "4점", text: "두 자연수 $a, b$ 에 대하여 곡선 $y=a^{x-b}$ 와 직선 $y=x$ 가 서로 다른 두 점 $\\rm A, B$ 에서 만난다. 선분 $\\rm AB$ 의 길이가 $2\\sqrt{2}$ 가 되도록 하는 모든 순서쌍 $(a,b)$ 의 개수를 구하시오.", options: [], answer: "15", tag: '지수 로그의 관계' },
  { id: 22, type: "4점", text: "최고차항의 계수가 $1$ 인 사차함수 $f(x)$ 와 실수 $t$ 에 대하여 함수 $g(x)=|f(x)-t|$ 라 하자. \n\n$\\lim_{h \\to 0^+} \\frac{g(x+h)-g(x)}{h} = \\lim_{h \\to 0^-} \\frac{g(x+h)-g(x)}{h}$\n\n를 만족시키는 $x$ 의 개수를 $h(t)$ 라 할 때, 함수 $h(t)$ 는 다음 조건을 만족시킨다. \n\n(가) $\\lim_{t \\to 0^+} h(t) = 4$ \n(나) $h(t)$ 가 불연속이 되는 $t$ 의 값은 $-16$ 과 $0$ 뿐이다.\n\n$f(0)=0, f'(0)=0$ 일 때, $f(4)$ 의 값을 구하시오.", options: [], answer: "256", tag: '미분 초킬러', hint: {
      clue: "절댓값 미분가능성과 도함수의 좌우극한이 일치할 조건은 그래프의 극점(접선의 기울기=0)과 교점입니다.",
      bg1: "$f(x)$ 는 최고차항의 계수가 $1$ 인 사차함수이다.",
      bg2: "$g(x) = |f(x)-t|$ 가 미분불가능한 점의 개수 $h(t)$는 교점의 개수와 직결된다.",
      bg3: "즉, $y=t$ 와 $y=f(x)$ 의 그래프가 접할 때 불연속점 $t=-16, 0$ 이 생성된다.",
      bg4: "👉 곧 극솟값은 $-16$ 이고 극댓값은 $0$ 이다!",
      survey: "사차함수의 개형이 잡혔나요?\\n $f'(0)=0$ 을 통해 어떤 식별자를 도출할까요?"
  }},
];

// 미적분 선택과목
const calculusQuestions = [
  { id: 23, type: "2점", text: "$\\lim_{n \\to \\infty} \\frac{3n^2 + 2n}{n^2 - 1}$ 의 값은?", options: ["1", "2", "3", "4", "5"], answer: 2, tag: '수열의 극한' },
  { id: 24, type: "3점", text: "매개변수 $t$ 로 나타낸 곡선 $x=t^2+2t, y=e^t$ 에 대하여 $t=0$ 에서의 $\\frac{dy}{dx}$ 의 값은?", options: ["$\\frac{1}{4}$", "$\\frac{1}{2}$", "1", "2", "4"], answer: 1, tag: '매개변수미분' },
  { id: 25, type: "3점", text: "$\\int_0^{\\pi} x \\sin x \\, dx$ 의 값은?", options: ["$\\frac{\\pi}{2}$", "1", "$\\frac{3\\pi}{4}$", "$\\pi$", "$\\frac{3\\pi}{2}$"], answer: 3, tag: '부분적분' },
  { id: 26, type: "3점", text: "급수 $\\sum_{n=1}^\\infty \\left(\\frac{1}{3}\\right)^n$ 의 값은?", options: ["$\\frac{1}{4}$", "$\\frac{1}{3}$", "$\\frac{1}{2}$", "$\\frac{2}{3}$", "$\\frac{3}{4}$"], answer: 2, tag: '무한등비급수' },
  { id: 27, type: "3점", text: "함수 $f(x)=x e^{-x}$ 의 극댓값은?", options: ["$e^{-2}$", "$e^{-1}$", "$1$", "$e$", "$e^2$"], answer: 1, tag: '극대극소' },
  { id: 28, type: "4점", text: "자연수 $n$ 에 대하여 곡선 $y=\\ln x$ 와 $x$축, $x=e^n$ 으로 둘러싸인 부분의 넓이를 $S_n$ 이라 할 때, $\\lim_{n \\to \\infty} \\frac{S_n}{e^n}$ 의 값은?", options: ["$\\frac{1}{2}$", "1", "$\\frac{3}{2}$", "2", "$\\frac{5}{2}$"], answer: 1, tag: '정적분극한' },
  { id: 29, type: "4점", text: "그림과 같이 길이가 $2$ 인 선분 $\\rm AB$ 를 지름으로 하는 반원의 호 $\\rm AB$ 위에 점 $\\rm P$ 가 있다. 선분 $\\rm AB$ 의 중점을 $\\rm O$ 라 하고, $\\angle{\\rm POB} = \\theta \\;(0 < \\theta < \\frac{\\pi}{2})$ 라 하자. 점 $\\rm P$ 에서 선분 $\\rm AB$ 에 내린 수선의 발을 $\\rm H$ 라 하고, 선분 $\\rm PH$ 를 지름으로 하는 원이 선분 $\\rm PB$ 와 만나는 점 중 $\\rm P$ 가 아닌 점을 $\\rm Q$ 라 하자. 삼각형 $\\rm PHQ$ 의 넓이를 $S(\\theta)$, 부채꼴 $\\rm OPB$ 에 내접하는 원의 반지름을 $r(\\theta)$ 라 할 때, $\\lim_{\\theta \\to 0+} \\frac{S(\\theta)}{\\theta^3 \\times r(\\theta)} = \\frac{q}{p}$ 이다. $p+q$ 의 값을 구하시오. (단, $p, q$ 는 서로소인 자연수이다.)", options: [], answer: "15", tag: '삼각함수극한도형' },
  { id: 30, type: "4점", text: "실수 전체의 집합에서 미분가능한 함수 $f(x)$ 가 다음 조건을 만족시킨다. \n\n(가) 모든 실수 $x$ 에 대하여 $f(x+2) = f(x) + \\int_0^2 f(t)dt$ \n(나) $0 \\le x \\le 2$ 일 때, $f(x) = a x e^{-x} + b$ \n\n $f'(0)=1$ 일 때, $\\int_0^4 f(x) dx = \\frac{p e^2 + q}{e^2}$ 이다. $p^2+q^2$ 의 값을 구하시오. (단, $a, b, p, q$ 는 정수이다.)", options: [], answer: "45", tag: '미분 킬러로직' }
];

// 확률과 통계 선택과목
const statsQuestions = [
  { id: 23, type: "2점", text: "${}_5{\\rm C}_2 + {}_5{\\rm P}_2$ 의 값은?", options: ["20", "25", "30", "35", "40"], answer: 2, tag: '순열조합' },
  { id: 24, type: "3점", text: "서로 다른 3개의 주사위를 동시에 던질 때, 나오는 눈의 수의 합이 5가 될 확률은?", options: ["$\\frac{1}{72}$", "$\\frac{1}{36}$", "$\\frac{1}{24}$", "$\\frac{1}{18}$", "$\\frac{5}{72}$"], answer: 1, tag: '확률' },
  { id: 25, type: "3점", text: "두 사건 $A, B$ 가 서로 독립이고 $P(A) = 0.5, P(A \\cap B) = 0.2$ 일 때, $P(A \\cup B)$ 의 값은?", options: ["0.6", "0.7", "0.8", "0.9", "1.0"], answer: 1, tag: '독립사건' },
  { id: 26, type: "3점", text: "어느 고등학교 학생들의 몸무게는 평균이 $65\\rm{kg}$, 표준편차가 $5\\rm{kg}$ 인 정규분포를 따른다고 한다. 1명을 임의 추출할 때, $60\\rm{kg}$ 이상 $75\\rm{kg}$ 이하일 확률을 지정된 정규분포표 코드로 환산한 값은?", options: ["0.4772", "0.6826", "0.8185", "0.9544", "0.9772"], answer: 2, tag: '정규분포' },
  { id: 27, type: "3점", text: "방정식 $x+y+z=10$ 을 만족시키는 자연수 $x, y, z$ 의 모든 순서쌍의 개수는?", options: ["21", "28", "36", "45", "55"], answer: 2, tag: '중복조합' },
  { id: 28, type: "4점", text: "1부터 10까지의 자연수가 하나씩 적혀 있는 10장의 카드 중에서 임의로 3장의 카드를 동시에 선택할 때, 선택된 카드에 적힌 수 중 가장 큰 수가 8일 확률은?", options: ["$\\frac{7}{40}$", "$\\frac{1}{5}$", "$\\frac{9}{40}$", "$\\frac{1}{4}$", "$\\frac{11}{40}$"], answer: 0, tag: '경우의수 확률' },
  { id: 29, type: "4점", text: "다음 조건을 만족시키는 음이 아닌 정수 $a, b, c, d$ 의 모든 순서쌍 $(a,b,c,d)$ 의 개수를 구하시오. \n\n(가) $a+b+c+d=14$ \n(나) $a, b, c$ 중 적어도 2개는 서로 같다.\n(다) $c \\le d$", options: [], answer: "216", tag: '중복조합' },
  { id: 30, type: "4점", text: "주머니 A에는 1, 2, 3, 4, 5가 적힌 공이 하나씩 들어있고, 주머니 B에는 1, 2, 3이 적힌 공이 하나씩 들어있다. 주머니 A에서 임의로 세 개의 공을 꺼내어 확인한 세 수의 최솟값을 $m$, 주머니 B에서 임의로 두 개의 공을 꺼내어 확인한 두 수의 차를 $n$ 이라 하자. $m+n$ 이 짝수일 때, $m$ 이 홀수일 확률은 $\\frac{q}{p}$ 이다. $p+q$ 의 값을 구하시오. (단, $p, q$ 는 서로소인 자연수이다.)", options: [], answer: "141", tag: '독립시행 킬러' }
];

const getMockExamData = (volumeIndex, electiveMode) => {
  const volNumber = volumeIndex + 1;

  // 원장님 지시: 모든 회차(1~10회)에 껍데기 텍스트 없이 완벽한 깨끗한 형태 제공 (span 제거)
  const baseQuestions = [...commonQuestions, ...(electiveMode === 'calculus' ? calculusQuestions : statsQuestions)];

  return {
    title: `MENTOS PRESTIGE MOCK EXAM VOL.${volNumber}`,
    subtitle: `2026학년도 대학수학능력시험 대비 수학 영역 (선택: ${electiveMode === 'calculus' ? '미적분' : '확률과 통계'})`,
    questions: baseQuestions
  };
};

// ----------------------------------------------------
// 커스텀 리액트 SVG 기하학
// ----------------------------------------------------
const GeometryFigure = ({ type }) => {
  if (type === 'geom_triangle_opq') {
    return (
      <div style={{ padding: '2rem', display: 'flex', justifyContent: 'center' }}>
        <svg width="250" height="250" viewBox="0 0 250 250" style={{ background: '#f8fafc', borderRadius: '12px' }}>
          <path d="M 50 200 A 150 150 0 0 1 125 70" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="5" />
          <line x1="50" y1="200" x2="200" y2="200" stroke="#334155" strokeWidth="2" />
          <line x1="50" y1="200" x2="125" y2="70" stroke="#334155" strokeWidth="2" />
          <polygon points="50,200 87.5,200 106.25,102.5" fill="rgba(59,130,246,0.1)" stroke="#3b82f6" strokeWidth="2" />
          <text x="35" y="215" fill="#334155" fontWeight="bold">O</text>
          <text x="210" y="215" fill="#334155" fontWeight="bold">A</text>
          <text x="135" y="65" fill="#334155" fontWeight="bold">B</text>
          <text x="80" y="220" fill="#ef4444" fontWeight="bold">P</text>
          <text x="115" y="105" fill="#ef4444" fontWeight="bold">Q</text>
          <path d="M 80 200 A 30 30 0 0 0 65 175" fill="none" stroke="#64748b" />
          <text x="85" y="190" fill="#64748b" fontSize="12">π/3</text>
        </svg>
      </div>
    );
  }
  return null;
};

// ----------------------------------------------------
// KaTeX 텍스트 혼합 파서
// ----------------------------------------------------
const parseKaTeXText = (text) => {
  const parts = [];
  let currentIdx = 0;
  const regex = /(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$|\n)/g;
  let match;
  
  while ((match = regex.exec(text)) !== null) {
    if (match.index > currentIdx) {
      parts.push(<span key={`t-${currentIdx}`}>{text.substring(currentIdx, match.index)}</span>);
    }
    const mathStr = match[0];
    if (mathStr === '\n') {
      parts.push(<div style={{ height: '0.5rem' }} key={`br-${match.index}`} />);
    } else if (mathStr.startsWith('$$')) {
      const eq = mathStr.slice(2, -2);
      parts.push(<div key={`m-${match.index}`} style={{ margin: '0.5rem 0' }}><BlockMath math={eq} /></div>);
    } else {
      const eq = mathStr.slice(1, -1);
      parts.push(<InlineMath key={`m-${match.index}`} math={eq} />);
    }
    currentIdx = match.index + mathStr.length;
  }
  
  if (currentIdx < text.length) {
    parts.push(<span key={`t-${currentIdx}`}>{text.substring(currentIdx)}</span>);
  }
  return parts;
};

// ----------------------------------------------------
// 원장님 지시 기반의 수능레이아웃 페이징 엔진 개선판 (상하 좌우 초 광활한 간격)
// ----------------------------------------------------
const getPageLayouts = (questions) => {
  return [
    questions.slice(0, 4),   // P1: 1~4
    questions.slice(4, 8),   // P2: 5~8 (원장님 지시사항: 5~8번까지만 1페이지)
    questions.slice(8, 10),  // P3: 9~10 (2문제 널찍하게)
    questions.slice(10, 12), // P4: 11~12 (2문제)
    questions.slice(12, 14), // P5: 13~14 (2문제, 킬러 돌입 전)
    questions.slice(14, 15), // P6: 15 (객관식 초킬러, 혼자 1페이지 독식)
    questions.slice(15, 19), // P7: 16~19 (단답형 3점, 4문제)
    questions.slice(19, 20), // P8: 20 (단답형 4점, 혼자 1페이지 독식)
    questions.slice(20, 22), // P9: 21~22 (단답형 킬러 2개, 1페이지)
    questions.slice(22, 26), // P10: 23~26 (선택과목 4문제)
    questions.slice(26, 28), // P11: 27~28 (선택과목 2문제)
    questions.slice(28, 30), // P12: 29~30 (선택과목 킬러 2문제)
  ].filter(p => p.length > 0);
};

export default function MentosMockExam() {
  const navigate = useNavigate();
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [viewingHint, setViewingHint] = useState(null); // 문항 ID 저장
  const [electiveMode, setElectiveMode] = useState('calculus'); // 'calculus' | 'statistics'
  const [currentVolume, setCurrentVolume] = useState(0); // 0 ~ 9 (총 10회)

  // 선택 과목 및 회차 전환
  const data = getMockExamData(currentVolume, electiveMode);

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.2, 2.0));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.2, 0.8));

  const toggleAnswer = (qId, optionIdxOrVal) => {
    setSelectedAnswers(prev => {
      const newAnswers = { ...prev };
      if (newAnswers[qId] === optionIdxOrVal) {
        delete newAnswers[qId];
      } else {
        newAnswers[qId] = optionIdxOrVal;
      }
      return newAnswers;
    });
  };

  const submitExam = () => {
    let score = 0;
    const wrong = [];
    
    data.questions.forEach(q => {
      // 주관식 대비 문자열 기반 비교
      const selected = selectedAnswers[q.id];
      const isCorrect = String(selected).trim() === String(q.answer).trim();
      
      if (isCorrect) {
        score += parseInt(q.type) || 0; // "3점", "4점" 정수 파싱
      } else {
        wrong.push(q);
      }
    });

    setAnalysisData({ score, wrong });
    setShowAnalysis(true);
  };

  const pages = getPageLayouts(data.questions);

  // 킬러 문항 리스트
  const killerIds = [10, 11, 12, 13, 14, 15, 21, 22, 27, 28, 29, 30];

  return (
    <div className="full-center" style={{ background: '#e2e8f0', minHeight: '100vh', padding: '0', color: '#0f172a', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Banner (Fixed) */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', background: '#fff', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '900', letterSpacing: '-0.5px' }}>{data.title}</h1>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>{data.subtitle}</p>
          </div>
          
          {/* 선택과목 토글 탭 */}
          <div style={{ display: 'flex', background: '#f1f5f9', padding: '0.3rem', borderRadius: '8px' }}>
            <button 
              onClick={() => setElectiveMode('calculus')}
              style={{
                background: electiveMode === 'calculus' ? '#fff' : 'transparent',
                color: electiveMode === 'calculus' ? '#0f172a' : '#64748b',
                boxShadow: electiveMode === 'calculus' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              미적분
            </button>
            <button 
              onClick={() => setElectiveMode('statistics')}
              style={{
                background: electiveMode === 'statistics' ? '#fff' : 'transparent',
                color: electiveMode === 'statistics' ? '#0f172a' : '#64748b',
                boxShadow: electiveMode === 'statistics' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              확률과 통계
            </button>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          
          {/* 모의고사 10회차 선택 드롭다운 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', background: '#f8fafc', padding: '0.4rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
            <span style={{ fontWeight: 'bold', color: '#475569', fontSize: '0.9rem' }}>회차 선택</span>
            <select 
              value={currentVolume} 
              onChange={(e) => {
                setCurrentVolume(Number(e.target.value));
                setSelectedAnswers({}); // 회차 변경 시 OMR 초기화
              }}
              style={{ fontWeight: 'bold', fontSize: '1rem', padding: '0.3rem', border: '1px solid #94a3b8', borderRadius: '4px' }}
            >
              {Array.from({length: 10}, (_, i) => (
                <option key={i} value={i}>MENTOS 모의고사 {i + 1}회</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '8px', padding: '4px' }}>
            <button onClick={handleZoomOut} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.5rem', color: '#475569' }}><Minimize2 size={18} /></button>
            <span style={{ padding: '0.5rem', fontWeight: 'bold', color: '#334155', minWidth: '60px', textAlign: 'center' }}>{Math.round(zoomLevel * 100)}%</span>
            <button onClick={handleZoomIn} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.5rem', color: '#475569' }}><Maximize2 size={18} /></button>
          </div>
          <button className="btn-primary" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.8rem 1.5rem', borderRadius: '8px' }} onClick={submitExam}>
            <CheckCircle size={16} /> 최종 표기 제출
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', width: '100%', height: '100%', marginTop: '70px', padding: '2rem', gap: '2rem', alignItems: 'flex-start' }}>
        
        {/* Exam Papers Scroll Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3rem', alignItems: 'center' }}>
          {pages.map((pageQuestions, pageIndex) => (
            <div key={pageIndex} style={{ 
              background: '#fff', 
              boxShadow: '0 10px 40px rgba(0,0,0,0.1)', 
              width: '100%',
              maxWidth: '960px',
              padding: '3rem 4rem', 
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top center',
              transition: 'transform 0.2s ease-out',
              minHeight: '1360px', // A3 세로 비율 모방
              position: 'relative'
            }}>
              
              {/* Header */}
              {pageIndex === 0 && (
                <div style={{ borderBottom: '3px solid #0f172a', paddingBottom: '1rem', marginBottom: '3rem', textAlign: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: '900', fontFamily: '"Noto Serif KR", serif' }}>수학 영역</h2>
                  <div style={{ position: 'absolute', top: '3rem', right: '3rem', border: '2px solid #ef4444', color: '#ef4444', padding: '0.5rem 1rem', borderRadius: '50%', fontWeight: 'bold', transform: 'rotate(-15deg)', fontSize: '1.2rem', opacity: 0.8 }}>
                    멘토스 모의고사
                  </div>
                </div>
              )}
              {/* 선택과목 전환 페이지용 헤더 (9페이지 즉 인덱스 8이 23번 시작) */}
              {pageQuestions[0]?.id === 23 && (
                 <div style={{ borderBottom: '3px solid #0f172a', paddingBottom: '1rem', marginBottom: '3rem', textAlign: 'center' }}>
                 <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: '900', fontFamily: '"Noto Serif KR", serif' }}>
                   수학 영역 ({electiveMode === 'calculus' ? '미적분' : '확률과 통계'})
                 </h2>
               </div>
              )}
              {pageIndex > 0 && pageQuestions[0]?.id !== 23 && (
                <div style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '1rem', marginBottom: '3rem', textAlign: 'center', color: '#64748b', fontSize: '0.9rem', fontWeight: 'bold' }}>
                  수학 영역 ( {pageIndex + 1} / {pages.length} )
                </div>
              )}

              {/* 2단 다단 렌더링 엔진 (column-count 적용) */}
              <div style={{ columnCount: pageQuestions.length > 1 ? 2 : 1, columnGap: '8rem', height: '100%' }}>
                {pageQuestions.map((q) => (
                  <div key={q.id} style={{ breakInside: 'avoid', marginBottom: '8rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.8rem' }}>
                      <div style={{ fontSize: '1.6rem', fontWeight: '900', fontFamily: '"Noto Serif KR", serif', width: '30px' }}>
                        {q.id}.
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '1.1rem', lineHeight: '1.9', letterSpacing: '-0.3px', fontFamily: '"KoPub Batang", "Noto Serif KR", serif' }}>
                          {parseKaTeXText(q.text)}
                          <span style={{ float: 'right', fontSize: '0.9rem', fontWeight: 'bold', color: '#64748b', marginLeft: '0.5rem' }}>[{q.type}]</span>
                        </div>
                      </div>
                    </div>

                    {q.figure && <GeometryFigure type={q.figure} />}

                    {/* 객관식 - 3칸/2칸 그리드 정렬 (원장님 지시사항) */}
                    {q.options && q.options.length > 0 && (
                      <div style={{ marginTop: '1.5rem', paddingLeft: '2rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                          {q.options.slice(0, 3).map((opt, optIndex) => {
                            const isSelected = selectedAnswers[q.id] === optIndex;
                            return (
                              <div key={optIndex} onClick={() => toggleAnswer(q.id, optIndex)} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', cursor: 'pointer' }}>
                                <div style={{ 
                                  width: '20px', height: '20px', borderRadius: '50%', border: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  background: isSelected ? '#334155' : 'transparent', color: isSelected ? '#fff' : '#334155', fontWeight: 'bold', fontSize: '0.8rem', flexShrink: 0, marginTop: '4px'
                                }}>
                                  {['①', '②', '③'][optIndex]}
                                </div>
                                <span style={{ fontSize: '1.05rem', lineHeight: '1.5' }}>{parseKaTeXText(opt)}</span>
                              </div>
                            )
                          })}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                          {q.options.slice(3, 5).map((opt, optIndex) => {
                            const actualIdx = optIndex + 3;
                            const isSelected = selectedAnswers[q.id] === actualIdx;
                            return (
                              <div key={actualIdx} onClick={() => toggleAnswer(q.id, actualIdx)} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', cursor: 'pointer' }}>
                                <div style={{ 
                                  width: '20px', height: '20px', borderRadius: '50%', border: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  background: isSelected ? '#334155' : 'transparent', color: isSelected ? '#fff' : '#334155', fontWeight: 'bold', fontSize: '0.8rem', flexShrink: 0, marginTop: '4px'
                                }}>
                                  {['④', '⑤'][optIndex]}
                                </div>
                                <span style={{ fontSize: '1.05rem', lineHeight: '1.5' }}>{parseKaTeXText(opt)}</span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                    
                    {/* 주관식 단답형 입력 필드 */}
                    {(!q.options || q.options.length === 0) && (
                      <div style={{ marginTop: '2rem', paddingLeft: '2.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontWeight: 'bold', color: '#64748b' }}>정답 : </span>
                          <input 
                            type="text" 
                            placeholder="단답형 입력"
                            value={selectedAnswers[q.id] || ''}
                            onChange={(e) => toggleAnswer(q.id, e.target.value)}
                            style={{ 
                              padding: '0.8rem 1.5rem', fontSize: '1.2rem', 
                              border: '0', borderBottom: '2px solid #334155',
                              background: 'rgba(255,255,255,0.5)', width: '150px',
                              textAlign: 'center', fontWeight: 'bold'
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Right Fixed OMR Answer Sheet Panel */}
        <div style={{ 
          position: 'sticky', top: '90px', width: '380px', background: '#fff', borderRadius: '16px', 
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #cbd5e1' 
        }}>
          <div style={{ background: '#1e293b', padding: '1.5rem', color: '#fff', textAlign: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold', letterSpacing: '1px' }}>MENTOS OMR 판독기</h3>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>자동 채점 및 클리닉 연동</p>
          </div>
          
          <div style={{ padding: '1rem', overflowY: 'auto', maxHeight: 'calc(100vh - 280px)' }}>
            {data.questions.map((q) => (
              <div key={q.id} style={{ display: 'flex', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px dashed #e2e8f0' }}>
                <span style={{ width: '40px', fontWeight: '900', fontSize: '1.1rem', color: '#334155', textAlign: 'center' }}>
                  {String(q.id).padStart(2, '0')}
                </span>
                
                <div style={{ display: 'flex', gap: '0.4rem', flex: 1, justifyContent: 'center' }}>
                  {q.options && q.options.length > 0 ? (
                    // 객관식 OMR
                    [0, 1, 2, 3, 4].map((optIdx) => {
                      const isSelected = selectedAnswers[q.id] === optIdx;
                      return (
                        <div 
                          key={optIdx} 
                          onClick={() => toggleAnswer(q.id, optIdx)}
                          style={{
                            width: '28px', height: '14px', borderRadius: '2px', // 실제 OMR처럼 직사각형
                            border: '1px solid #94a3b8',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', background: isSelected ? '#1e293b' : '#fff', transition: 'all 0.1s'
                          }}
                        >
                          {!isSelected && <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 'bold' }}>{optIdx + 1}</span>}
                        </div>
                      );
                    })
                  ) : (
                     // 주관식 OMR 표기
                    <div style={{ width: '100%', padding: '0 1rem' }}>
                      <input 
                        type="text" 
                        placeholder="..." 
                        value={selectedAnswers[q.id] || ''}
                        onChange={(e) => toggleAnswer(q.id, e.target.value)}
                        style={{ width: '100%', height: '24px', border: '1px solid #cbd5e1', borderRadius: '4px', textAlign: 'center', fontSize: '0.9rem', background: '#f8fafc' }}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div style={{ padding: '1.5rem', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1rem', color: '#475569' }}>
               <span>작성 현황:</span>
               <strong style={{ color: '#3b82f6' }}>{Object.keys(selectedAnswers).length} / 30 문항</strong>
            </div>
            <button className="btn-primary" style={{ width: '100%', padding: '1rem', borderRadius: '12px', fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '1px', boxShadow: '0 10px 20px rgba(59,130,246,0.3)' }} onClick={submitExam}>
              최종 답안 제출
            </button>
          </div>
        </div>
      </div>

      {/* 채점 완료 및 클리닉 발동 모달 */}
      {showAnalysis && analysisData && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'fadeIn 0.3s' }}>
          <div style={{ background: '#fff', borderRadius: '24px', padding: '3rem', maxWidth: '650px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.5)', textAlign: 'center', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <CheckCircle size={40} color="#10b981" />
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#0f172a', margin: '0 0 0.5rem 0' }}>모의고사 분석 완료!</h2>
              <p style={{ color: '#64748b', fontSize: '1.2rem', fontWeight: 'bold' }}>획득 점수: <span style={{ color: '#0f172a', fontSize: '1.5rem' }}>{analysisData.score}</span> / 100점</p>
            </div>

            {/* 오답 리스트 및 킬러 문항 힌트 매칭 */}
            <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '2rem', textAlign: 'left', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#334155' }}>❌ 오답 문항 내역</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                    {analysisData.wrong.length > 0 ? analysisData.wrong.map(q => (
                      <span key={q.id} style={{ background: '#fff', padding: '0.3rem 0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569' }}>
                        {q.id}번
                      </span>
                    )) : <span style={{ color: '#10b981', fontWeight: 'bold' }}>100점 만점입니다! 틀린 문항이 없습니다.</span>}
                  </div>
                </div>
              </div>

              {/* 킬러 문항 해설 애니메이션 연결 */}
              {analysisData.wrong.filter(q => killerIds.includes(q.id)).length > 0 && (
                <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', border: '2px solid #3b82f6', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.05rem', margin: '0 0 1rem 0', color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <PenTool size={18} /> 고난도 킬러 문항 (풀이 애니메이션 지원)
                  </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                    {analysisData.wrong.filter(q => killerIds.includes(q.id)).map(q => (
                      <button 
                        key={q.id}
                        onClick={() => setViewingHint(q)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#eff6ff', color: '#2563eb', border: 'none', padding: '0.6rem 1rem', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(37,99,235,0.1)' }}
                      >
                        {q.id}번 {q.tag} 해설 보기 <ChevronRight size={16} />
                      </button>
                    ))}
                  </div>
                  <p style={{ margin: '0.8rem 0 0', fontSize: '0.8rem', color: '#64748b' }}>* {killerIds.join(', ')}번 문항 전용 PCBS AI 해설 연동</p>
                </div>
              )}
              
              <div style={{ borderTop: '2px dashed #cbd5e1', margin: '1.5rem 0' }}></div>
              
              <h3 style={{ fontSize: '1.1rem', color: '#3b82f6', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Database size={18} /> 처방 클리닉 시스템 발동
              </h3>
              <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>
                학생 등급(<strong style={{ color: '#ef4444' }}>{analysisData.score >= 90 ? '1등급' : analysisData.score >= 80 ? '2등급' : '3등급 이하'}</strong>) 기준으로<br/>
                <b>틀린 단원의 [2~4단계] 데이터베이스를 스캔하여 맞춤 문항을 배분</b>했습니다.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn-secondary" style={{ flex: 1, padding: '1.2rem', borderRadius: '12px', fontSize: '1.1rem', fontWeight: 'bold', background: '#f1f5f9', border: 'none', color: '#475569', cursor: 'pointer' }} onClick={() => setShowAnalysis(false)}>
                화면으로 돌아가기
              </button>
              <button className="btn-primary" style={{ flex: 1, padding: '1.2rem', borderRadius: '12px', fontSize: '1.1rem', fontWeight: 'bold' }} onClick={() => navigate('/dashboard')}>
                클리닉 문제 풀이
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 실시간 펜 애니메이션 힌트 UI 오버레이 */}
      {viewingHint && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#0f172a', zIndex: 9999, display: 'flex', flexDirection: 'column', color: '#f8fafc' }}>
          
          <div style={{ padding: '1.5rem 2.5rem', background: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: '#3b82f6', color: '#fff', padding: '0.4rem 1rem', borderRadius: '20px', fontWeight: 'bold', fontSize: '1rem' }}>PCBS 멘토스 튜터링</div>
              <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 'bold' }}>{viewingHint.id}번 문항 ({viewingHint.tag}) 힌트해설</h2>
            </div>
            <button onClick={() => setViewingHint(null)} style={{ background: 'transparent', color: '#94a3b8', border: 'none', fontSize: '1rem', cursor: 'pointer', padding: '0.5rem 1rem', borderRadius: '8px' }}>
              ✕ 닫기
            </button>
          </div>
          
          <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            {/* 좌측: 원본 문제 */}
            <div style={{ width: '45%', padding: '3rem', borderRight: '1px solid #334155', background: '#1e293b', overflowY: 'auto' }}>
              <h3 style={{ color: '#94a3b8', marginBottom: '2rem', fontSize: '1rem' }}>[문제 원본]</h3>
              <div style={{ fontSize: '1.3rem', lineHeight: '2.0', color: '#e2e8f0', fontFamily: '"KoPub Batang", "Noto Serif KR", serif' }}>
                {parseKaTeXText(viewingHint.text)}
              </div>
            </div>

            {/* 우측: 애니메이션 보드 */}
            <div style={{ flex: 1, padding: '4rem', background: '#0f172a', position: 'relative', overflowY: 'auto' }}>
              <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                
                {/* Step 1: 핵심 단서 (Clue) */}
                <div style={{ marginBottom: '3rem', animation: 'fadeInUp 0.8s ease-out' }}>
                  <div style={{ display: 'inline-block', border: '2px solid #ef4444', color: '#ef4444', padding: '0.5rem 1rem', borderRadius: '12px', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' }}>
                     Step 1. 핵심 단서 (Clue)
                  </div>
                  <div style={{ fontSize: '1.4rem', lineHeight: '1.8', color: '#e2e8f0' }}>
                     {parseKaTeXText(viewingHint.hint?.clue || `${viewingHint.tag} 파훼를 위한 첫 번째 단서는 출제자의 철저한 조건문 의도를 파악하는 것입니다.`)}
                  </div>
                </div>

                {/* Step 2: 실시간 애니메이션 시뮬레이션 */}
                <div style={{ marginBottom: '3rem', animation: 'fadeInUp 0.8s ease-out 1s both' }}>
                  <div style={{ display: 'inline-block', border: '2px solid #3b82f6', color: '#3b82f6', padding: '0.5rem 1rem', borderRadius: '12px', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' }}>
                     Step 2. 멘토스 AI 판서 (Background)
                  </div>
                  <div style={{ background: '#1e293b', padding: '2rem', borderRadius: '16px', border: '1px solid #334155' }}>
                    <p style={{ color: '#10b981', fontSize: '1.3rem', marginTop: 0, fontFamily: 'monospace' }}>로직을 전개합니다...</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '1.3rem', lineHeight: '2' }}>
                      <span style={{ animation: 'fadeIn 1s 1.5s both' }}>{parseKaTeXText(viewingHint.hint?.bg1 || "주어진 문제의 수식을 분해하여 1차 조건을 대입합니다.")}</span>
                      <span style={{ animation: 'fadeIn 1s 2.5s both' }}>{parseKaTeXText(viewingHint.hint?.bg2 || "숨겨진 기하학적, 혹은 대수적 규칙성을 발견해냅니다.")}</span>
                      <span style={{ animation: 'fadeIn 1s 3.5s both', color: '#fbbf24' }}>{parseKaTeXText(viewingHint.hint?.bg3 || "핵심 변수를 치환하거나 미분하여 단서를 가시화합니다.")}</span>
                      <span style={{ animation: 'fadeIn 1s 4.5s both', display: 'flex', gap: '1rem' }}>
                        {parseKaTeXText(viewingHint.hint?.bg4 || `👉 도출된 멘토스 로직의 정답은 [ ${viewingHint.answer} ] 로 치닫습니다!`)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Step 3: 질문 유도 (Survey) */}
                <div style={{ animation: 'fadeInUp 0.8s ease-out 5.5s both', marginTop: '4rem', textAlign: 'center' }}>
                  <div style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid #3b82f6', padding: '2rem', borderRadius: '16px', display: 'inline-block' }}>
                    <div style={{ fontSize: '1.3rem', color: '#e2e8f0', margin: '0 0 1rem 0', fontWeight: 'bold' }}>
                      {parseKaTeXText(viewingHint.hint?.survey || "자, 설계된 이 아름다운 논리를 확인하셨나요? 이제 빈 흰 용지 위에서 스스로 전개해볼 시간입니다!")}
                    </div>
                    <button style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '1rem 2rem', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer' }}>
                      스스로 풀어보기 (입력 활성화)
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
