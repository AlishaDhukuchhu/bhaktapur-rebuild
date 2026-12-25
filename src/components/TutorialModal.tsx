import React from 'react';
import { ArrowRight, X, Compass, Layers, Sparkles, BookOpen } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { t } from '../data/i18n';

export const TutorialModal: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const setScreen = useGameStore((s) => s.setScreen);
  const markTutorialSeen = useGameStore((s) => s.markTutorialSeen);
  const text = t(language);

  const icons = [Compass, Layers, Sparkles, BookOpen];

  const handleContinue = () => {
    markTutorialSeen();
    setScreen('world');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
        background: 'rgba(15, 9, 6, 0.78)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        className="glass-panel animate-fade-in"
        style={{
          width: 'min(680px, 95vw)',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: '22px',
          padding: 'clamp(20px, 3.5vw, 32px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <div>
            <span className="badge-gold" style={{ marginBottom: '6px' }}>
              {text.gameTitle}
            </span>
            <h2 className="font-display" style={{ fontSize: '1.65rem', color: '#fff3df' }}>
              {text.howToPlay}
            </h2>
          </div>
          <button className="btn-icon" onClick={handleContinue} aria-label={text.close}>
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '14px',
            marginBottom: '26px',
          }}
        >
          {text.tutorialSteps.map((step, idx) => {
            const Icon = icons[idx] || Compass;
            return (
              <div
                key={idx}
                style={{
                  background: 'rgba(54, 32, 22, 0.75)',
                  border: '1px solid rgba(229, 179, 82, 0.28)',
                  borderRadius: '14px',
                  padding: '16px',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: 'rgba(201, 85, 50, 0.28)',
                    border: '1px solid rgba(255, 209, 102, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffd166',
                    marginBottom: '10px',
                  }}
                >
                  <Icon size={18} />
                </div>
                <h3 style={{ fontSize: '0.98rem', color: '#ffd166', marginBottom: '6px' }}>
                  {step.title}
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#d9c2a7', lineHeight: 1.55 }}>
                  {step.body}
                </p>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button className="btn-secondary" onClick={() => setScreen('welcome')}>
            {text.backToMenu}
          </button>
          <button className="btn-primary" onClick={handleContinue}>
            <span>{text.gotIt}</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};
