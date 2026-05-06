import React, { useState, useEffect } from 'react';
import { X, BookOpen, ChevronRight, Sparkles } from 'lucide-react';
import PremiumLecturePlayer from './PremiumLecturePlayer';

export default function PremiumLectureModal({ onClose }) {
  const [categories, setCategories] = useState({});
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/concept_cards/premium_lectures.json')
      .then(res => res.json())
      .then(data => {
        setCategories(data);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#ffffff', borderRadius: '24px', width: '96%', maxWidth: '1400px', height: '90vh', display: 'flex', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
        {/* 좌측 사이드바: 단원 선택 */}
        <div style={{ width: '320px', background: '#f8fafc', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '2rem 1.5rem', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div className="flex items-center gap-2">
              <Sparkles size={20} />
              <span style={{ fontWeight: '900', fontSize: '1.2rem', tracking: '-0.025em' }}>AI PREMIUM</span>
            </div>
            <span style={{ fontSize: '0.85rem', opacity: 0.9, fontWeight: '500' }}>고퀄리티 개념 완성 특강</span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', minHeight: 0 }}>
            {loading ? (
              <div className="p-4 text-slate-400 text-sm">목록을 불러오는 중...</div>
            ) : (
              Object.entries(categories).map(([category, lectures]) => (
                <div key={category} style={{ marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '0.75rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1rem', paddingLeft: '0.5rem' }}>
                    {category}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {lectures.map(lec => (
                      <button
                        key={lec.id}
                        onClick={() => setSelectedLecture(lec.id)}
                        style={{
                          padding: '0.85rem 1rem',
                          textAlign: 'left',
                          borderRadius: '12px',
                          fontSize: '0.95rem',
                          fontWeight: '600',
                          transition: 'all 0.2s',
                          background: selectedLecture === lec.id ? '#eff6ff' : 'transparent',
                          color: selectedLecture === lec.id ? '#2563eb' : '#475569',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                        className="hover:bg-slate-100"
                      >
                        <div className="flex items-center gap-3">
                          <BookOpen size={16} style={{ opacity: 0.7 }} />
                          {lec.title}
                        </div>
                        {selectedLecture === lec.id && <ChevronRight size={16} />}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div style={{ padding: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
            <button 
              onClick={onClose}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#f1f5f9', color: '#64748b', fontWeight: '700', border: 'none', cursor: 'pointer' }}
              className="hover:bg-slate-200"
            >
              닫기
            </button>
          </div>
        </div>

        {/* 우측 메인: 강의 플레이어 */}
        <div style={{ flex: 1, position: 'relative', background: '#ffffff' }}>
          {selectedLecture ? (
            <PremiumLecturePlayer 
              lectureId={selectedLecture} 
              onClose={() => setSelectedLecture(null)} 
            />
          ) : (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '24px', background: '#f0f9ff', color: '#0ea5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                <BookOpen size={40} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.5rem' }}>학습할 단원을 선택해주세요</h2>
              <p style={{ color: '#64748b', maxWidth: '300px', lineHeight: '1.6' }}>좌측 메뉴에서 프리미엄 AI 강의를 시청할 단원을 골라보세요.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
