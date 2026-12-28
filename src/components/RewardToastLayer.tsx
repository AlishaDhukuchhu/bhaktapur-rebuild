import React from 'react';
import { useGameStore } from '../store/gameStore';

export const RewardToastLayer: React.FC = () => {
  const toasts = useGameStore((s) => s.rewardToasts);
  const dismiss = useGameStore((s) => s.dismissRewardToast);

  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '76px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 80,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        pointerEvents: 'none',
      }}
    >
      {toasts.map((toast) => {
        const isLevelUp = toast.kind === 'levelup';
        return (
          <div
            key={toast.id}
            onClick={() => dismiss(toast.id)}
            className={isLevelUp ? 'level-banner-pop' : 'reward-toast-float'}
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: isLevelUp ? '12px 24px' : '7px 16px',
              borderRadius: '999px',
              background: isLevelUp
                ? 'linear-gradient(135deg, #c95532 0%, #8f3b18 100%)'
                : toast.kind === 'achievement' || toast.kind === 'stage'
                ? 'linear-gradient(135deg, #245a38 0%, #163a24 100%)'
                : 'rgba(42, 24, 14, 0.94)',
              border: isLevelUp ? '2px solid #ffd166' : '1.5px solid #d4a14a',
              color: '#fff8e7',
              boxShadow: '0 8px 24px rgba(0,0,0,0.48)',
              cursor: 'pointer',
              maxWidth: '90vw',
            }}
          >
            <span style={{ fontSize: isLevelUp ? '1.6rem' : '1.15rem' }}>{toast.icon}</span>
            <div>
              <div
                className={isLevelUp ? 'font-display' : undefined}
                style={{
                  fontWeight: 800,
                  fontSize: isLevelUp ? '1.08rem' : '0.84rem',
                  color: '#ffd166',
                }}
              >
                {toast.title}
              </div>
              {toast.subtitle && (
                <div style={{ fontSize: '0.72rem', color: '#f2e4cc' }}>{toast.subtitle}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
