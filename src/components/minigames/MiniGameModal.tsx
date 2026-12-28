import React, { useState } from 'react';
import { X, Star, Trophy, Hammer } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { MINIGAME_DEFS, RESOURCE_META } from '../../data/gameContent';
import { MiniGameId, ResourceBag, ResourceType } from '../../types/game';
import { BrickPlacementGame } from './BrickPlacementGame';
import { WoodCarvingGame } from './WoodCarvingGame';
import { PotteryGame } from './PotteryGame';
import { ArtifactDiscoveryGame } from './ArtifactDiscoveryGame';
import { ArchPuzzleGame } from './ArchPuzzleGame';
import { ChariotAssemblyGame } from './ChariotAssemblyGame';

export const MiniGameModal: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const activeMiniGame = useGameStore((s) => s.activeMiniGame);
  const showWorkshopsHub = useGameStore((s) => s.showWorkshopsHub);
  const completedMiniGames = useGameStore((s) => s.completedMiniGames);
  const playerLevel = useGameStore((s) => s.playerLevel);

  const openMiniGame = useGameStore((s) => s.openMiniGame);
  const closeMiniGame = useGameStore((s) => s.closeMiniGame);
  const closeWorkshopsHub = useGameStore((s) => s.closeWorkshopsHub);
  const completeMiniGame = useGameStore((s) => s.completeMiniGame);

  const [result, setResult] = useState<{
    id: MiniGameId;
    score: number;
    stars: number;
    rewards: Partial<ResourceBag>;
  } | null>(null);
  const [runKey, setRunKey] = useState(1);

  if (!showWorkshopsHub && !activeMiniGame) return null;

  const handleClose = () => {
    setResult(null);
    closeMiniGame();
    closeWorkshopsHub();
  };

  const handleComplete = (score: number, stars: number, rewards: Partial<ResourceBag>) => {
    if (!activeMiniGame) return;
    completeMiniGame(activeMiniGame, score, stars, rewards);
    setResult({ id: activeMiniGame, score, stars, rewards });
  };

  // Craft Workshops Hub
  if (showWorkshopsHub && !activeMiniGame) {
    return (
      <div
        onClick={handleClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 60,
          background: 'rgba(14, 8, 4, 0.78)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}
      >
        <div
          className="wood-panel animate-fade-in"
          onClick={(e) => e.stopPropagation()}
          style={{
            width: 'min(760px, 96vw)',
            maxHeight: '90vh',
            overflowY: 'auto',
            borderRadius: '22px',
            padding: '22px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Hammer size={21} color="#ffd166" />
              <div>
                <h2 className="font-display" style={{ fontSize: '1.3rem', color: '#ffdf8e' }}>
                  {language === 'en' ? 'Bhaktapur Artisan Workshops' : 'भक्तपुर कला कार्यशाला'}
                </h2>
                <p style={{ fontSize: '0.78rem', color: '#d4bea4' }}>
                  {language === 'en'
                    ? 'Master all 6 traditional crafts to earn materials, coins, and Guardian XP!'
                    : 'सामग्री, मुद्रा र अनुभव कमाउन ६ वटै परम्परागत कला अभ्यास गर्नुहोस्!'}
                </p>
              </div>
            </div>
            <button className="circle-wood-btn" style={{ width: '34px', height: '34px' }} onClick={handleClose}>
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: '12px' }}>
            {MINIGAME_DEFS.map((mg) => {
              const mastered = completedMiniGames.includes(mg.id);
              const resMeta = RESOURCE_META[mg.primaryReward];
              return (
                <button
                  key={mg.id}
                  onClick={() => {
                    setResult(null);
                    setRunKey((k) => k + 1);
                    openMiniGame(mg.id);
                  }}
                  style={{
                    padding: '14px',
                    borderRadius: '15px',
                    border: mastered ? '1.5px solid #7bf1a8' : '1.5px solid rgba(212,161,74,0.45)',
                    background: mastered
                      ? 'linear-gradient(180deg, rgba(30,68,42,0.85), rgba(18,40,26,0.92))'
                      : 'linear-gradient(180deg, rgba(64,36,22,0.9), rgba(38,21,12,0.95))',
                    color: '#fff5e1',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                    transition: 'transform 0.14s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.85rem' }}>{mg.icon}</span>
                    <span className="badge-gold" style={{ fontSize: '0.68rem' }}>
                      {mastered
                        ? language === 'en'
                          ? '★ Mastered'
                          : '★ सम्पन्न'
                        : `${resMeta.icon} ${resMeta.label[language]}`}
                    </span>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#ffdf8e' }}>
                    {mg.title[language]}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#d4bea4', lineHeight: 1.4 }}>
                    {mg.subtitle[language]}
                  </div>
                  {mg.unlockLevel > playerLevel && (
                    <div style={{ fontSize: '0.68rem', color: '#fbbf24' }}>
                      {language === 'en'
                        ? `Featured at Level ${mg.unlockLevel} • Practice Anytime`
                        : `तह ${mg.unlockLevel} मा मुख्य • अहिले पनि खेल्न सकिन्छ`}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const activeDef = MINIGAME_DEFS.find((d) => d.id === activeMiniGame);
  if (!activeDef) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 62,
        background: 'rgba(14, 8, 4, 0.8)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
      }}
    >
      <div
        className="wood-panel animate-fade-in"
        style={{
          width: 'min(620px, 96vw)',
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: '22px',
          padding: '20px',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.7rem' }}>{activeDef.icon}</span>
            <div>
              <h2 className="font-display" style={{ fontSize: '1.18rem', color: '#ffdf8e' }}>
                {activeDef.title[language]}
              </h2>
              <p style={{ fontSize: '0.76rem', color: '#d4bea4' }}>{activeDef.subtitle[language]}</p>
            </div>
          </div>
          <button className="circle-wood-btn" style={{ width: '34px', height: '34px' }} onClick={handleClose}>
            <X size={16} />
          </button>
        </div>

        {/* Result Victory Screen */}
        {result ? (
          <div style={{ textAlign: 'center', padding: '18px 8px', display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'center' }}>
            <Trophy size={42} color="#ffd166" />
            <h3 className="font-display" style={{ fontSize: '1.4rem', color: '#ffd166' }}>
              {language === 'en' ? 'Workshop Complete!' : 'कार्यशाला सम्पन्न!'}
            </h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[1, 2, 3].map((n) => (
                <Star key={n} size={26} color="#ffd166" fill={n <= result.stars ? '#ffd166' : 'transparent'} />
              ))}
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff5e1' }}>
              {result.score} {language === 'en' ? 'Craft Points' : 'अंक'}
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {(Object.keys(result.rewards) as ResourceType[]).map((k) => {
                const v = result.rewards[k];
                if (!v) return null;
                return (
                  <span key={k} className="badge-gold" style={{ fontSize: '0.9rem', padding: '6px 14px' }}>
                    +{v} {RESOURCE_META[k].icon} {RESOURCE_META[k].label[language]}
                  </span>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button
                className="btn-secondary"
                onClick={() => {
                  setResult(null);
                  setRunKey((k) => k + 1);
                }}
              >
                {language === 'en' ? 'Play Again' : 'फेरि खेल्नुहोस्'}
              </button>
              <button className="btn-primary" onClick={handleClose}>
                {language === 'en' ? 'Return to Bhaktapur' : 'भक्तपुर फर्कनुहोस्'}
              </button>
            </div>
          </div>
        ) : (
          <div key={runKey}>
            {activeMiniGame === 'bricklaying' && <BrickPlacementGame onComplete={handleComplete} />}
            {activeMiniGame === 'woodcarving' && <WoodCarvingGame onComplete={handleComplete} />}
            {activeMiniGame === 'pottery' && <PotteryGame onComplete={handleComplete} />}
            {activeMiniGame === 'artifacts' && <ArtifactDiscoveryGame onComplete={handleComplete} />}
            {activeMiniGame === 'arch_puzzle' && <ArchPuzzleGame onComplete={handleComplete} />}
            {activeMiniGame === 'chariot' && <ChariotAssemblyGame onComplete={handleComplete} />}
          </div>
        )}
      </div>
    </div>
  );
};
