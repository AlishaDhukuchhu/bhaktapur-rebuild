import React, { useState } from 'react';
import { Star, ArrowRight, Landmark, Trophy, Eye, Sparkles } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { ACHIEVEMENTS, MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { t } from '../data/i18n';
import { ReconstructionStage } from '../three/ReconstructionStage';

export const CompletionScreen: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const activeMonumentId = useGameStore((s) => s.activeMonumentId);
  const progress = useGameStore((s) => s.progress);
  const lastLevelScore = useGameStore((s) => s.lastLevelScore);
  const lastLevelStars = useGameStore((s) => s.lastLevelStars);
  const newlyUnlockedAchievements = useGameStore((s) => s.newlyUnlockedAchievements);
  const setScreen = useGameStore((s) => s.setScreen);
  const openMonument = useGameStore((s) => s.openMonument);

  const [compareView, setCompareView] = useState<'after' | 'before'>('after');

  const monument = MONUMENTS[activeMonumentId];
  const prog = progress[activeMonumentId];
  const text = t(language);

  const currentIdx = MONUMENT_ORDER.indexOf(activeMonumentId);
  const nextMonumentId =
    currentIdx >= 0 && currentIdx + 1 < MONUMENT_ORDER.length
      ? MONUMENT_ORDER[currentIdx + 1]
      : null;

  const allCompleted = MONUMENT_ORDER.every((id) => progress[id].completed);
  const stars = lastLevelStars || prog.stars || 3;
  const score = lastLevelScore || prog.bestScore;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 35,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        background: '#1a100c',
        overflowY: 'auto',
      }}
    >
      {/* Left: Interactive 3D Before / After Showcase */}
      <div style={{ position: 'relative', minHeight: '340px', height: '100%' }}>
        <ReconstructionStage
          monument={monument}
          placedPartIds={monument.parts.map((p) => p.id)}
          mode={compareView}
          autoRotate
        />

        <div
          style={{
            position: 'absolute',
            bottom: '18px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '6px',
            padding: '5px',
            borderRadius: '12px',
          }}
          className="glass-panel"
        >
          <button
            onClick={() => setCompareView('before')}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              border: 'none',
              background: compareView === 'before' ? '#b84a2d' : 'transparent',
              color: compareView === 'before' ? '#fff' : '#d9c2a7',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Eye size={14} />
            <span>{text.beforeView}</span>
          </button>
          <button
            onClick={() => setCompareView('after')}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              border: 'none',
              background: compareView === 'after' ? '#b84a2d' : 'transparent',
              color: compareView === 'after' ? '#fff' : '#d9c2a7',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Sparkles size={14} />
            <span>{text.afterView}</span>
          </button>
        </div>
      </div>

      {/* Right: Rewards & Authentic Historical Information */}
      <div
        className="newari-pattern"
        style={{
          padding: 'clamp(22px, 4vw, 38px)',
          overflowY: 'auto',
          borderLeft: '1px solid rgba(229, 179, 82, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        <div>
          <span className="badge-gold" style={{ marginBottom: '10px' }}>
            <Trophy size={14} />
            <span>{allCompleted ? text.allCompleteTitle : text.levelCompleteTitle}</span>
          </span>
          <h1 className="font-display" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', color: '#fff3df' }}>
            {monument.name[language]}
          </h1>
          <p style={{ color: '#d9c2a7', fontSize: '0.92rem', marginTop: '4px' }}>
            {allCompleted ? text.allCompleteDesc : monument.subtitle[language]}
          </p>
        </div>

        {/* Stars & Score Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px',
          }}
        >
          <div className="glass-panel" style={{ padding: '12px', borderRadius: '13px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginBottom: '4px' }}>
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  size={18}
                  color="#ffd166"
                  fill={n <= stars ? '#ffd166' : 'transparent'}
                />
              ))}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#bfa68d' }}>{text.starsEarned}</div>
          </div>

          <div className="glass-panel" style={{ padding: '12px', borderRadius: '13px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffd166' }}>+{score}</div>
            <div style={{ fontSize: '0.74rem', color: '#bfa68d' }}>{text.pointsEarned}</div>
          </div>

          <div className="glass-panel" style={{ padding: '12px', borderRadius: '13px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff3df' }}>{prog.mistakes}</div>
            <div style={{ fontSize: '0.74rem', color: '#bfa68d' }}>{text.mistakes}</div>
          </div>
        </div>

        {/* Newly Unlocked Achievements */}
        {newlyUnlockedAchievements.length > 0 && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '14px',
              background: 'rgba(229, 179, 82, 0.14)',
              border: '1px solid rgba(255, 209, 102, 0.45)',
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ffd166', marginBottom: '6px' }}>
              ✦ {text.achievements} {text.unlockedAchievements}!
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {newlyUnlockedAchievements.map((id) => {
                const ach = ACHIEVEMENTS.find((a) => a.id === id);
                if (!ach) return null;
                return (
                  <span key={id} className="badge-gold">
                    <span>{ach.icon}</span>
                    <span>{ach.title[language]}</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Historical & Architectural Info Card */}
        <div
          className="glass-panel"
          style={{ padding: '18px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffd166', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            {text.historicalInsight}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '8px',
              fontSize: '0.8rem',
            }}
          >
            <div>
              <span style={{ color: '#a89078' }}>{text.eraLabel}: </span>
              <strong style={{ color: '#fff3df' }}>{monument.era[language]}</strong>
            </div>
            <div>
              <span style={{ color: '#a89078' }}>{text.patronLabel}: </span>
              <strong style={{ color: '#fff3df' }}>{monument.patron[language]}</strong>
            </div>
            <div>
              <span style={{ color: '#a89078' }}>{text.styleLabel}: </span>
              <strong style={{ color: '#fff3df' }}>{monument.style[language]}</strong>
            </div>
          </div>

          <p style={{ fontSize: '0.88rem', color: '#e6d3bd', lineHeight: 1.65 }}>
            {monument.history[language]}
          </p>

          <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.83rem', color: '#d9c2a7' }}>
            {monument.architecturalHighlights[language].map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>

        {/* Navigation Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: 'auto' }}>
          {nextMonumentId && (
            <button
              className="btn-primary"
              onClick={() => openMonument(nextMonumentId)}
              style={{ flex: 1 }}
            >
              <span>
                {text.nextMonument}: {MONUMENTS[nextMonumentId].name[language]}
              </span>
              <ArrowRight size={17} />
            </button>
          )}
          <button className="btn-secondary" onClick={() => setScreen('world')}>
            {text.backToCity}
          </button>
          <button className="btn-secondary" onClick={() => setScreen('gallery')}>
            <Landmark size={15} />
            <span>{text.heritageGallery}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
