import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Lock, ShieldAlert, CreditCard } from 'lucide-react';
import { getTrialState, checkTrialExpired } from '@/engine/gradeFlowSSOT';
import LoginGate from '@/components/auth/LoginGate';

/**
 * FreeTrialBanner: 무료 체험 타이머 + 종료 시 로그인/결제 게이트
 * MathClassroom 상단에 마운트합니다.
 * 
 * Props:
 * - freeTrialMinutes: 무료 체험 시간 (분)
 * - startedAt: 체험 시작 시각 (timestamp)
 * - gradeFlow: 학년 ('고1', '고2', '고3')
 * - onTrialEnd: 체험 종료 시 콜백
 */
export default function FreeTrialBanner({ freeTrialMinutes, startedAt, gradeFlow, onTrialEnd }) {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(null);
  const [showGate, setShowGate] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (!freeTrialMinutes || !startedAt) return;

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      const remaining = (freeTrialMinutes * 60) - elapsed;
      
      if (remaining <= 0) {
        setTimeLeft(0);
        setShowGate(true);
        clearInterval(interval);
        if (onTrialEnd) onTrialEnd();
      } else {
        setTimeLeft(Math.ceil(remaining));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [freeTrialMinutes, startedAt, onTrialEnd]);

  if (timeLeft === null) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isUrgent = timeLeft <= 120; // 2분 이하

  // ─── 결제 게이트 모달 ───
  if (showGate) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 100000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
        <div style={{ background: '#ffffff', width: '90%', maxWidth: '500px', borderRadius: '24px', padding: '2.5rem', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
          
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <Lock size={40} color="#f59e0b" />
          </div>
          
          <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b', marginBottom: '0.5rem' }}>무료 체험이 종료되었습니다</h2>
          <p style={{ color: '#64748b', marginBottom: '2rem', lineHeight: '1.6' }}>
            {gradeFlow === '고3' 
              ? '모의고사 진단 + 취약 분석 + 보강 5문제 체험이 완료되었습니다.'
              : `${freeTrialMinutes}분 무료 체험이 종료되었습니다.`}
            <br/>계속 학습하려면 로그인 후 결제해 주세요.
          </p>

          {/* 학습 요약 (Mock) */}
          <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '1rem', marginBottom: '2rem', textAlign: 'left' }}>
            <div style={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '0.5rem' }}>📊 학습 요약</div>
            <div style={{ fontSize: '0.9rem', color: '#475569', lineHeight: '1.6' }}>
              <div>• 풀이한 문제: <strong>{JSON.parse(localStorage.getItem('localGradingHistory') || '[]').length}문제</strong></div>
              <div>• 정답률: <strong>{(() => { const h = JSON.parse(localStorage.getItem('localGradingHistory') || '[]'); const c = h.filter(r => r.isCorrect).length; return h.length > 0 ? Math.round(c / h.length * 100) : 0; })()}%</strong></div>
              <div>• 취약 단원: <strong>{(() => { const wh = JSON.parse(localStorage.getItem('mentos_weakness_history') || '[]'); return wh.length > 0 ? (wh[wh.length-1].top3 || []).join(', ') : '분석 중'; })()}</strong></div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <button 
              onClick={() => setShowLoginModal(true)}
              style={{ width: '100%', padding: '1rem', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <CreditCard size={20} /> 로그인 / 결제하기
            </button>
            <button 
              onClick={() => navigate('/dashboard')}
              style={{ width: '100%', padding: '0.8rem', borderRadius: '14px', border: '1px solid #e2e8f0', background: 'white', color: '#64748b', fontWeight: 'bold', cursor: 'pointer' }}
            >
              대시보드로 이동
            </button>
            <button 
              onClick={() => navigate('/')}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.85rem', marginTop: '0.5rem' }}
            >
              처음으로 돌아가기
            </button>
          </div>
        </div>

        {showLoginModal && (
          <LoginGate required={true}>
            <div />
          </LoginGate>
        )}
      </div>
    );
  }

  // ─── 타이머 배너 ───
  return (
    <div style={{
      position: 'fixed', top: '60px', right: '20px',
      background: isUrgent ? 'rgba(239,68,68,0.95)' : 'rgba(59,130,246,0.9)',
      color: 'white', padding: '0.5rem 1.2rem', borderRadius: '30px',
      fontWeight: 'bold', zIndex: 9999,
      display: 'flex', alignItems: 'center', gap: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      fontSize: '0.9rem',
      animation: isUrgent ? 'pulse 1s infinite' : 'none'
    }}>
      <Clock size={16} />
      <span>무료 체험</span>
      <span style={{ fontFamily: 'monospace', fontSize: '1.1rem', letterSpacing: '1px' }}>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}
