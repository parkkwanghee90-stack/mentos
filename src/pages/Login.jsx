import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Shield, Lock, ArrowRight, Zap } from 'lucide-react';
// import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  // const { signIn } = useAuth();
  const signInWithEmail = async () => ({ error: null });
  const signUpWithEmail = async () => ({ error: null });
  const signInWithGoogle = async () => ({ error: null });

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    
    const roleHint = isAdmin ? 'admin' : 'student';
    const email = username.includes('@') ? username : `${username}@mentos.com`;

    if (isSignUp) {
      const { error } = await signUpWithEmail(email, password, roleHint);
      setIsLoading(false);
      if (error) {
        setErrorMsg(error.message || '회원가입에 실패했습니다.');
      } else {
        setSuccessMsg('회원가입 성공! 로그인 중입니다...');
        setTimeout(() => {
          const from = location.state?.from?.pathname || (isAdmin ? '/admin' : '/dashboard');
          navigate(from, { replace: true });
        }, 1000);
      }
    } else {
      const { error } = await signInWithEmail(email, password, roleHint);
      setIsLoading(false);

      if (error) {
        setErrorMsg(error.message || '로그인에 실패했습니다.');
      } else {
        const from = location.state?.from?.pathname || (isAdmin ? '/admin' : '/dashboard');
        navigate(from, { replace: true });
      }
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMsg('');
    const { error } = await signInWithGoogle();
    setIsLoading(false);
    
    if (error) {
      setErrorMsg(error.message || '구글 로그인에 실패했습니다.');
    } else {
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="login-container">
      {/* Background Orbs */}
      <div className="login-bg-orb orb-1"></div>
      <div className="login-bg-orb orb-2"></div>

      <div className="login-content animate-fade-in">
        <div className="login-header">
          <div className="login-logo-box">
            <Zap size={32} color={isAdmin ? "#ef4444" : "#10b981"} />
          </div>
          <h1 className="login-title">Mentos</h1>
          <p className="login-subtitle">초개인화 AI 학습 OS</p>
        </div>

        <form className="login-form glass-panel" onSubmit={handleLogin}>
          <div className="login-tabs">
            <button 
              type="button" 
              className={`login-tab ${!isAdmin ? 'active' : ''}`}
              onClick={() => setIsAdmin(false)}
            >
              학생
            </button>
            <button 
              type="button" 
              className={`login-tab ${isAdmin ? 'active-admin' : ''}`}
              onClick={() => setIsAdmin(true)}
            >
              관리자/원장
            </button>
          </div>

          <h2 className="form-title">
            {isAdmin 
              ? (isSignUp ? '관리자 회원가입' : '관리자 로그인') 
              : (isSignUp ? '학생 회원가입' : '학생 로그인')}
          </h2>
          
          {errorMsg && <div className="error-message" style={{color: '#ef4444', marginBottom: '1rem', fontSize: '0.875rem'}}>{errorMsg}</div>}
          {successMsg && <div className="success-message" style={{color: '#10b981', marginBottom: '1rem', fontSize: '0.875rem'}}>{successMsg}</div>}

          <div className="input-group">
            <div className="input-icon">
              {isAdmin ? <Shield size={20} color="#94a3b8" /> : <User size={20} color="#94a3b8" />}
            </div>
            <input 
              type="text" 
              placeholder="아이디(이메일)를 입력하세요" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <div className="input-icon">
              <Lock size={20} color="#94a3b8" />
            </div>
            <input 
              type="password" 
              placeholder="비밀번호를 입력하세요" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className={`btn-primary login-btn ${isAdmin ? 'admin-btn' : ''} ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? (isSignUp ? '가입 중...' : '로그인 중...') : (
              <>{isSignUp ? '회원가입 완료' : (isAdmin ? '관리자 모드 접속' : '이메일 로그인')} <ArrowRight size={20} /></>
            )}
          </button>

          {!isAdmin && !isSignUp && (
            <button 
              type="button" 
              className="btn-secondary login-btn"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              style={{ marginTop: '0.5rem', background: '#fff', color: '#1e293b', border: '1px solid #cbd5e1' }}
            >
              Google 계정으로 계속하기
            </button>
          )}

          <div className="login-footer-links">
            <button type="button" className="text-link">비밀번호 찾기</button>
            <span className="divider">|</span>
            <button type="button" className="text-link highlight" onClick={() => setIsSignUp(!isSignUp)}>
              {isSignUp ? '로그인하러 가기' : '회원가입'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
