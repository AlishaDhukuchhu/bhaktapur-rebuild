import React, { useState } from 'react';
import { Star, ArrowRight, Landmark, Trophy, Eye, Sparkles, Award } from 'lucide-react';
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
  const lastXpEarned = useGameStore((s) => s.lastXpEarned);
  const lastCoinsEarned = useGameStore((s) => s.lastCoinsEarned);
  const playerLevel = useGameStore((s) => s.playerLevel);
  const architecturalMasteryXp = useGameStore((s) => s.architecturalMasteryXp);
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
  const masteryTier = Math.min(10, Math.floor(architecturalMasteryXp / 180) + 1);

  return (
    <div
      className="split-screen-layout"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 35,
        background: '#1a100c',
      }}
    >
      {/* Left: Cinematic 3D Courtyard Before / After Showcase */}
      <div className="split-stage-pane">
        <ReconstructionStage
          monument={monument}
          placedPartIds={monument.parts.map((p) => p.id)}
          mode={compareView}
          renderMode="3d"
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

      {/* Right: Rewards, Artifact Unlocked & Historical Discovery */}
      <div
        className="newari-pattern split-info-pane"
        style={{
          padding: 'clamp(18px, 3vw, 32px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div>
          <span className="badge-gold" style={{ marginBottom: '8px' }}>
            <Trophy size={14} />
            <span>{allCompleted ? text.allCompleteTitle : text.levelCompleteTitle}</span>
          </span>
          <h1
            className="font-display"
            style={{ fontSize: 'clamp(1.45rem, 2.8vw, 2.05rem)', color: '#ffd166', lineHeight: 1.15 }}
          >
            {monument.name[language].toUpperCase()} {language === 'en' ? 'RESTORED' : 'पुनर्निर्मित'}
          </h1>
          <p style={{ color: '#d9c2a7', fontSize: '0.88rem', marginTop: '4px' }}>
            {allCompleted ? text.allCompleteDesc : monument.subtitle[language]}
          </p>
        </div>

        {/* Stars, XP, Coins & Mastery Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          <div className="glass-panel" style={{ padding: '10px 6px', borderRadius: '13px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', marginBottom: '3px' }}>
              {[1, 2, 3].map((n) => (
                <Star key={n} size={15} color="#ffd166" fill={n <= stars ? '#ffd166' : 'transparent'} />
              ))}
            </div>
            <div style={{ fontSize: '0.66rem', color: '#bfa68d' }}>{text.starsEarned}</div>
          </div>

          <div className="glass-panel" style={{ padding: '10px 6px', borderRadius: '13px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#7bf1a8' }}>
              +{lastXpEarned || 190}
            </div>
            <div style={{ fontSize: '0.66rem', color: '#bfa68d' }}>XP • Lv.{playerLevel}</div>
          </div>

          <div className="glass-panel" style={{ padding: '10px 6px', borderRadius: '13px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fde047' }}>
              +{lastCoinsEarned || 95} 🪙
            </div>
            <div style={{ fontSize: '0.66rem', color: '#bfa68d' }}>+{score} pts</div>
          </div>

          <div className="glass-panel" style={{ padding: '10px 6px', borderRadius: '13px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffd166' }}>
              <Award size={14} style={{ verticalAlign: 'middle' }} /> T{masteryTier}
            </div>
            <div style={{ fontSize: '0.66rem', color: '#bfa68d' }}>
              {language === 'en' ? 'Mastery' : 'दक्षता'}
            </div>
          </div>
        </div>

        {/* Collectible Heritage Artifact Unlocked */}
        <div
          className="parchment-card"
          style={{
            padding: '12px 15px',
            borderRadius: '15px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <span style={{ fontSize: '2.1rem' }}>{monument.artifact.icon}</span>
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#8f3b18', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ✦ {language === 'en' ? 'Heritage Artifact Unlocked' : 'अमूल्य सम्पदा प्राप्त भयो'}
            </div>
            <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#3b1e0e' }}>
              {monument.artifact.name[language]}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#5c3820' }}>
              {monument.artifact.description[language]}
            </div>
          </div>
        </div>

        {/* Newly Unlocked Achievements */}
        {newlyUnlockedAchievements.length > 0 && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '14px',
              background: 'rgba(229, 179, 82, 0.14)',
              border: '1px solid rgba(255, 209, 102, 0.45)',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#ffd166', marginBottom: '5px' }}>
              ✦ {text.achievements} {text.unlockedAchievements}!
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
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
          style={{ padding: '15px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '9px' }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ffd166', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            {text.historicalInsight}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
              gap: '6px',
              fontSize: '0.78rem',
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

          <p style={{ fontSize: '0.84rem', color: '#e6d3bd', lineHeight: 1.58 }}>
            {monument.history[language]}
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '9px', marginTop: 'auto' }}>
          {nextMonumentId && (
            <button className="btn-primary" onClick={() => openMonument(nextMonumentId)} style={{ flex: 1 }}>
              <span>
                {text.nextMonument}: {MONUMENTS[nextMonumentId].name[language]}
              </span>
              <ArrowRight size={17} />
            </button>
          )}
          <button className="btn-secondary" onClick={() => setScreen('world')}>
            {language === 'en' ? 'Return to City' : 'शहरमा फर्कनुहोस्'}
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
