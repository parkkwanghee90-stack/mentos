/**
 * MathProblemRenderer.jsx
 * 문제 텍스트를 본문 + 보기로 분리하여 완벽 렌더링
 * - 본문: ReactMarkdown + KaTeX ($$...$$ 및 $...$)
 * - 보기: InlineMath 직접 렌더링 (3개 + 2개 그리드)
 */
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

const OPTION_CHARS = ['①','②','③','④','⑤'];

// KaTeX 수식이 섞인 텍스트를 React 요소로 변환 (순수 파서)
function MathText({ text }) {
  if (!text) return null;
  const parts = [];
  let rest = text;
  let key = 0;

  // $$...$$  먼저 처리
  const blockReg = /\$\$([\s\S]+?)\$\$/g;
  let bMatch;
  let lastIdx = 0;
  blockReg.lastIndex = 0;
  while ((bMatch = blockReg.exec(text)) !== null) {
    if (bMatch.index > lastIdx) {
      parts.push(<InlineFrag key={key++} text={text.slice(lastIdx, bMatch.index)} />);
    }
    const bFull = bMatch[0];
    const bMath = bMatch[1];
    parts.push(
      <div key={key++} style={{ margin: '0.4rem 0', overflowX: 'auto' }}>
        <BlockMath math={bMath} errorColor="#ef4444"
          renderError={() => <span style={{ color:'#ef4444' }}>{bFull}</span>} />
      </div>
    );
    lastIdx = bMatch.index + bFull.length;
  }
  if (lastIdx < text.length) {
    parts.push(<InlineFrag key={key++} text={text.slice(lastIdx)} />);
  }
  return <>{parts}</>;
}

// 인라인 수식 $...$ 파서
function InlineFrag({ text }) {
  if (!text) return null;
  const parts = [];
  const reg = /\$((?:[^$\\]|\\[\s\S])+?)\$/g;
  let last = 0, m, k = 0;
  while ((m = reg.exec(text)) !== null) {
    if (m.index > last) parts.push(<span key={k++}>{text.slice(last, m.index)}</span>);
    const mFull = m[0];
    const mMath = m[1];
    parts.push(
      <InlineMath key={k++} math={mMath} errorColor="#ef4444"
        renderError={() => <span style={{ color:'#ef4444' }}>{mFull}</span>} />
    );
    last = m.index + mFull.length;
  }
  if (last < text.length) parts.push(<span key={k++}>{text.slice(last)}</span>);
  return <>{parts}</>;
}

// 보기 하나 렌더링
function OptionItem({ circle, value, index }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '0.5rem 0.8rem',
      background: 'rgba(59,130,246,0.06)',
      borderRadius: '8px',
      border: '1px solid rgba(59,130,246,0.15)',
      minWidth: 0,
    }}>
      <span style={{ fontWeight: 700, color: '#3b82f6', fontSize: '1rem', flexShrink: 0 }}>
        {circle}
      </span>
      <span style={{ fontSize: '1.05rem', color: '#1e293b', lineHeight: 1.5 }}>
        <MathText text={value} />
      </span>
    </div>
  );
}

// 문장 자동 줄바꿈
function addSmartLineBreaks(body) {
  return body
    .replace(/([이하]다\.)\s+(?=[가-힣A-Z$])/g, '$1\n')
    .replace(/(하자\.)\s+(?=[가-힣A-Z$])/g, '$1\n')
    .replace(/(있다\.)\s+(?=[가-힣A-Z$])/g, '$1\n')
    .replace(/(라 하자\.)\s+/g, '$1\n')
    .replace(/(\))\s+(이때|이 때|단,|여기서|다음)/g, '$1\n$2')
    .replace(/(이고,)\s+(?=[가-힣$])/g, '$1\n')
    .replace(/(이며,)\s+(?=[가-힣$])/g, '$1\n')
    .replace(/(이라 할 때,)\s+/g, '$1\n')
    .replace(/(라 하면)\s+(?=[가-힣$])/g, '$1\n');
}

export default function MathProblemRenderer({ text, title, sourceImage }) {
  const [showOriginal, setShowOriginal] = React.useState(false);
  if (!text) return null;

  // 보기 시작점 찾기
  const optStartIdx = text.search(/[①②③④⑤]/);

  let body = optStartIdx === -1 ? text : text.slice(0, optStartIdx);
  const optBlock = optStartIdx === -1 ? '' : text.slice(optStartIdx);

  // 본문 정규화
  body = addSmartLineBreaks(body.trim());
  const bodyLines = body.split(/\n|\\\\/).filter(l => l.trim() !== '');

  // 보기 추출
  const options = [];
  if (optBlock) {
    const reg = /(①|②|③|④|⑤)\s*([^\n①②③④⑤]*)/g;
    let m;
    while ((m = reg.exec(optBlock)) !== null) {
      options.push({ circle: m[1], value: m[2].trim() });
    }
  }

  const hasOptions = options.length === 5;
  const row1 = hasOptions ? options.slice(0, 3) : [];
  const row2 = hasOptions ? options.slice(3, 5) : [];

  return (
    <div className="white-bg-katex" style={{ width: '100%', color: '#0f172a' }}>
      {/* 본문: 줄별 단락 렌더링 */}
      <div style={{ fontSize: '1.15rem', lineHeight: 2.0, marginBottom: '1.2rem', wordBreak: 'keep-all' }}>
        {bodyLines.map((line, i) => (
          <div key={i} style={{ marginBottom: '0.15rem' }}>
            <MathText text={line} />
          </div>
        ))}
      </div>

      {/* 구분선 */}
      {hasOptions && (
        <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '0.8rem 0' }} />
      )}

      {/* 보기 3+2 그리드 */}
      {hasOptions && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            {row1.map((opt, i) => (
              <OptionItem key={i} circle={opt.circle} value={opt.value} index={i} />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            {row2.map((opt, i) => (
              <OptionItem key={i+3} circle={opt.circle} value={opt.value} index={i+3} />
            ))}
          </div>
        </div>
      )}
      {/* Toggle Original */}
      {sourceImage && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <button 
            onClick={() => setShowOriginal(!showOriginal)}
            style={{ 
              background: 'rgba(59, 130, 246, 0.06)', border: '1px solid rgba(59, 130, 246, 0.2)',
              color: '#3b82f6', padding: '0.6rem 1.2rem', borderRadius: '10px', 
              cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold',
              display: 'flex', alignItems: 'center', gap: '6px'
            }}
          >
            {showOriginal ? '📝 텍스트 문제 보기' : '🖼 원본 이미지 보기'}
          </button>
        </div>
      )}

      {showOriginal && sourceImage && (
        <div style={{ marginTop: '1.5rem', background: '#f8fafc', borderRadius: '12px', padding: '1rem', textAlign: 'center', border: '1px solid #e2e8f0' }}>
          <img 
            src={sourceImage} 
            alt="원본 문제"
            style={{ width: '100%', maxHeight: '500px', objectFit: 'contain', borderRadius: '8px' }}
            onError={e => { e.target.style.display = 'none'; }} 
          />
        </div>
      )}
    </div>
  );
}
