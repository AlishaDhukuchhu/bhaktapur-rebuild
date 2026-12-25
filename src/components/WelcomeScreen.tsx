import React from 'react';
import { Play, BookOpen, Landmark, Trophy } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { MONUMENT_ORDER } from '../data/monuments';
import { t } from '../data/i18n';
import { TopControls } from './TopControls';

export const WelcomeScreen: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const setScreen = useGameStore((s) => s.setScreen);
  const progress = useGameStore((s) => s.progress);
  const totalScore = useGameStore((s) => s.totalScore);
  const hasSeenTutorial = useGameStore((s) => s.hasSeenTutorial);
  const text = t(language);

  const completedCount = MONUMENT_ORDER.filter((id) => progress[id].completed).length;
  const hasAnyProgress =
    completedCount > 0 || MONUMENT_ORDER.some((id) => progress[id].placedPartIds.length > 0);

  const handlePlay = () => {
    if (!hasSeenTutorial && !hasAnyProgress) {
      setScreen('tutorial');
    } else {
      setScreen('world');
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 25,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px',
        background:
          'linear-gradient(180deg, rgba(22,12,8,0.68) 0%, rgba(22,12,8,0.28) 45%, rgba(22,12,8,0.82) 100%)',
        pointerEvents: 'auto',
      }}
    >
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="badge-gold">
          <Landmark size={14} />
          <span>UNESCO World Heritage • Nepal</span>
        </div>
        <TopControls />
      </div>

      {/* Center Hero Card */}
      <div
        className="wood-panel animate-fade-in"
        style={{
          margin: 'auto',
          width: 'min(580px, 94vw)',
          borderRadius: '24px',
          padding: 'clamp(24px, 4vw, 40px)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 14px',
            borderRadius: '999px',
            background: 'rgba(184, 74, 45, 0.25)',
            border: '1px solid rgba(229, 179, 82, 0.45)',
            color: '#ffd166',
            fontSize: '0.8rem',
            fontWeight: 600,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            marginBottom: '14px',
          }}
        >
          <span>🛕</span>
          <span>{text.gameSubtitle}</span>
        </div>

        <h1
          className="font-display"
          style={{
            fontSize: 'clamp(2.3rem, 6vw, 3.6rem)',
            lineHeight: 1.08,
            color: '#fff3df',
            textShadow: '0 4px 20px rgba(0,0,0,0.6)',
            marginBottom: '12px',
          }}
        >
          {text.gameTitle}
        </h1>

        <p
          style={{
            color: '#dcc7b0',
            fontSize: '0.98rem',
            lineHeight: 1.6,
            marginBottom: '26px',
            maxWidth: '460px',
            marginInline: 'auto',
          }}
        >
          {text.tagline}
        </p>

        {/* Progress Summary Pill if returning */}
        {hasAnyProgress && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '14px',
              flexWrap: 'wrap',
              marginBottom: '22px',
            }}
          >
            <div className="badge-gold">
              <Landmark size={14} />
              <span>
                {completedCount}/{MONUMENT_ORDER.length} {text.completed}
              </span>
            </div>
            <div className="badge-gold">
              <Trophy size={14} />
              <span>
                {totalScore} {text.score}
              </span>
            </div>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
          <button
            className="btn-primary"
            onClick={handlePlay}
            style={{ width: '100%', maxWidth: '300px', padding: '14px 28px', fontSize: '1.04rem' }}
          >
            <Play size={19} fill="currentColor" />
            <span>{hasAnyProgress ? text.continueGame : text.play}</span>
          </button>

          <div
            style={{
              display: 'flex',
              gap: '10px',
              width: '100%',
              maxWidth: '300px',
              justifyContent: 'center',
            }}
          >
            <button
              className="btn-secondary"
              onClick={() => setScreen('tutorial')}
              style={{ flex: 1 }}
            >
              <BookOpen size={16} />
              <span>{text.howToPlay}</span>
            </button>
            <button
              className="btn-secondary"
              onClick={() => setScreen('gallery')}
              style={{ flex: 1 }}
            >
              <Landmark size={16} />
              <span>{text.heritageGallery}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Subtle Credit */}
      <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'rgba(247, 234, 217, 0.62)' }}>
        Nyatapola • Bhairavnath • 55-Window Palace • Dattatreya • Golden Gate • Pottery Square
      </div>
    </div>
  );
};
