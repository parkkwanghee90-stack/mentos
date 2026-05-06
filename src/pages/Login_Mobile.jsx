import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Lock, ArrowRight, Zap } from 'lucide-react';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // MVP: Fake login delay
    setTimeout(() => {
      setIsLoading(false);
      // 로그인 성공 시 권한에 따라 이동
      if (isAdmin) {
        navigate('/admin'); // 관리자 대시보드
      } else {
        navigate('/dashboard'); // 학생 대시보드
      }
    }, 1000);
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

          <h2 className="form-title">{isAdmin ? '관리자 로그인' : '학생 로그인'}</h2>
          
          <div className="input-group">
            <div className="input-icon">
              {isAdmin ? <Shield size={20} color="#94a3b8" /> : <User size={20} color="#94a3b8" />}
            </div>
            <input 
              type="text" 
              placeholder="아이디를 입력하세요" 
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
            {isLoading ? '로그인 중...' : (
              <>{isAdmin ? '관리자 모드 접속' : '로그인'} <ArrowRight size={20} /></>
            )}
          </button>

          <div className="login-footer-links">
            <button type="button" className="text-link">비밀번호 찾기</button>
            <span className="divider">|</span>
            <button type="button" className="text-link highlight">회원가입</button>
          </div>
        </form>
      </div>
    </div>
  );
}
