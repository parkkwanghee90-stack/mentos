import React, { useState, useEffect } from 'react';
import { LogIn, User, ShieldAlert, X } from 'lucide-react';

/**
 * LoginGate: 로그인 필수 기능을 감싸는 게이트웨이 컴포넌트
 * - 비로그인 상태에서도 특정 기능(체험 수업 등)은 허용
 * - 기록 저장, 대시보드 등 개인화 기능 진입 시 로그인 유도
 */
export default function LoginGate({ children, required = false, fallback = null }) {
  const [user, setUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('mentos_mock_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleMockLogin = (role = 'student') => {
    const mockUser = {
      id: 'user_' + Date.now(),
      name: role === 'student' ? '테스트 학생' : '테스트 학부모',
      role: role,
      email: 'test@mentos.ai'
    };
    localStorage.setItem('mentos_mock_user', JSON.stringify(mockUser));
    setUser(mockUser);
    setShowModal(false);
    window.location.reload(); // 상태 반영을 위한 리로드
  };

  const handleLogout = () => {
    localStorage.removeItem('mentos_mock_user');
    setUser(null);
    window.location.reload();
  };

  // 로그인이 필요한 기능인데 로그인이 안 된 경우
  if (required && !user) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', background: '#1e293b', borderRadius: '16px', border: '1px solid #334155', color: 'white' }}>
        <ShieldAlert size={48} color="#f59e0b" style={{ marginBottom: '1rem' }} />
        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>로그인이 필요한 기능입니다</h3>
        <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>기록 저장, 대시보드 확인 및 숙제 관리를 위해 로그인이 필요합니다.</p>
        <button 
          onClick={() => setShowModal(true)}
          style={{ background: '#3b82f6', color: 'white', padding: '0.8rem 2rem', borderRadius: '12px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
        >
          로그인 하기
        </button>

        {showModal && <LoginModal onLogin={handleMockLogin} onClose={() => setShowModal(false)} />}
      </div>
    );
  }

  return (
    <>
      {children}
      {showModal && <LoginModal onLogin={handleMockLogin} onClose={() => setShowModal(false)} />}
    </>
  );
}

function LoginModal({ onLogin, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 200000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
      <div style={{ background: '#ffffff', width: '90%', maxWidth: '400px', borderRadius: '24px', padding: '2rem', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
          <X size={24} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '60px', height: '60px', background: '#eff6ff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <LogIn size={30} color="#3b82f6" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b', margin: 0 }}>Mentos AI 로그인</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.5rem' }}>맞춤형 AI 수업을 시작하세요</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button 
            onClick={() => onLogin('student')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '1rem', borderRadius: '16px', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#3b82f6'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
          >
            <div style={{ padding: '0.5rem', background: '#dbeafe', borderRadius: '10px' }}>
              <User size={20} color="#3b82f6" />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 'bold', color: '#1e293b' }}>학생으로 로그인</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>수업 참여 및 숙제 관리</div>
            </div>
          </button>

          <button 
            onClick={() => onLogin('parent')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '1rem', borderRadius: '16px', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#8b5cf6'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
          >
            <div style={{ padding: '0.5rem', background: '#f3e8ff', borderRadius: '10px' }}>
              <User size={20} color="#8b5cf6" />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 'bold', color: '#1e293b' }}>학부모로 로그인</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>학습 리포트 및 결제 관리</div>
            </div>
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.8rem', color: '#94a3b8' }}>
          소셜 계정 로그인은 준비 중입니다.
        </p>
      </div>
    </div>
  );
}
