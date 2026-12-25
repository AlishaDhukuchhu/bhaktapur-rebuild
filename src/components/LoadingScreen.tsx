import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { t } from '../data/i18n';

export const LoadingScreen: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const setScreen = useGameStore((s) => s.setScreen);
  const [percent, setPercent] = useState(0);
  const text = t(language);

  useEffect(() => {
    const start = performance.now();
    const duration = 1450;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(100, Math.round(((now - start) / duration) * 100));
      setPercent(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setScreen('welcome'), 220);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [setScreen]);

  return (
    <div
      className="newari-pattern"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 35%, #3a1f16 0%, #1a100c 72%)',
        padding: '24px',
        textAlign: 'center',
      }}
    >
      {/* Pagoda Emblem */}
      <div
        className="animate-pulse-glow"
        style={{
          width: '88px',
          height: '88px',
          borderRadius: '24px',
          background: 'linear-gradient(145deg, #c95532 0%, #732613 100%)',
          border: '2px solid rgba(255, 209, 102, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '42px',
          marginBottom: '24px',
        }}
      >
        🛕
      </div>

      <h1
        className="font-display"
        style={{
          fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
          color: '#ffd166',
          letterSpacing: '0.08em',
          marginBottom: '8px',
        }}
      >
        {text.gameTitle}
      </h1>
      <p style={{ color: '#e6d3bd', fontSize: '1.05rem', marginBottom: '28px' }}>
        {text.loadingTitle}
      </p>

      {/* Progress bar */}
      <div
        style={{
          width: 'min(340px, 82vw)',
          height: '8px',
          borderRadius: '999px',
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(229, 179, 82, 0.35)',
          overflow: 'hidden',
          marginBottom: '12px',
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #c95532, #ffd166)',
            transition: 'width 0.08s linear',
          }}
        />
      </div>

      <div style={{ fontSize: '0.84rem', color: '#bfa68d' }}>
        {text.loadingTip} ({percent}%)
      </div>
    </div>
  );
};
