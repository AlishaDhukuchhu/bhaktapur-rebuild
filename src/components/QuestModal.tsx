import React, { useState } from 'react';
import { X, CheckCircle2, Sparkles, Lock } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { ACHIEVEMENTS, MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import {
  LEVEL_CONFIGS,
  QUEST_DEFS,
  RESOURCE_META,
  RESOURCE_TYPES,
} from '../data/gameContent';
import { ResourceType } from '../types/game';
import { t } from '../data/i18n';

interface QuestModalProps {
  initialTab?: 'quests' | 'levels' | 'inventory' | 'achievements';
  onClose: () => void;
}

export const QuestModal: React.FC<QuestModalProps> = ({ initialTab = 'quests', onClose }) => {
  const language = useGameStore((s) => s.language);
  const quests = useGameStore((s) => s.quests);
  const playerLevel = useGameStore((s) => s.playerLevel);
  const xp = useGameStore((s) => s.xp);
  const resources = useGameStore((s) => s.resources);
  const achievements = useGameStore((s) => s.achievements);
  const unlockedArtifacts = useGameStore((s) => s.unlockedArtifacts);
  const architecturalMasteryXp = useGameStore((s) => s.architecturalMasteryXp);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const buyResource = useGameStore((s) => s.buyResource);

  const [tab, setTab] = useState<'quests' | 'levels' | 'inventory' | 'achievements'>(initialTab);
  const text = t(language);

  const tabs: { id: typeof tab; label: string }[] = [
    { id: 'quests', label: text.quests },
    { id: 'levels', label: text.levels },
    { id: 'inventory', label: text.inventory },
    { id: 'achievements', label: text.achievements },
  ];

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 56,
        background: 'rgba(14, 8, 4, 0.76)',
        backdropFilter: 'blur(5px)',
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
          width: 'min(660px, 96vw)',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '22px',
          padding: '20px',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={19} color="#ffd166" />
            <h2 className="font-display" style={{ fontSize: '1.25rem', color: '#ffdf8e' }}>
              {language === 'en' ? 'Guardian Journal' : 'संरक्षक डायरी'}
            </h2>
          </div>
          <button className="circle-wood-btn" style={{ width: '34px', height: '34px' }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', overflowX: 'auto', paddingBottom: '2px' }}>
          {tabs.map((tb) => {
            const active = tab === tb.id;
            return (
              <button
                key={tb.id}
                onClick={() => setTab(tb.id)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '999px',
                  border: active ? '1.5px solid #ffd166' : '1px solid rgba(212,161,74,0.35)',
                  background: active ? 'rgba(184,74,45,0.75)' : 'rgba(28,16,10,0.65)',
                  color: active ? '#fff5e1' : '#d4bea4',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {tb.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '9px', paddingRight: '4px' }}>
          {tab === 'quests' &&
            (['main', 'side'] as const).map((cat) => (
              <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '8px' }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#ffd166', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {cat === 'main' ? text.mainQuests : text.sideQuests}
                </div>
                {QUEST_DEFS.filter((q) => q.category === cat).map((q) => {
                  const qp = quests[q.id] ?? { accepted: false, progress: 0, completed: false, claimed: false };
                  const locked = q.unlockLevel > playerLevel;
                  const pct = Math.round((qp.progress / q.goal) * 100);
                  return (
                    <div
                      key={q.id}
                      style={{
                        padding: '11px 14px',
                        borderRadius: '13px',
                        background: qp.claimed
                          ? 'rgba(24, 52, 34, 0.55)'
                          : qp.completed
                          ? 'rgba(46, 92, 54, 0.65)'
                          : locked
                          ? 'rgba(22, 14, 10, 0.5)'
                          : 'rgba(64, 36, 22, 0.72)',
                        border: qp.completed && !qp.claimed
                          ? '1.5px solid #7bf1a8'
                          : '1px solid rgba(212,161,74,0.32)',
                        opacity: locked ? 0.6 : 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {locked && <Lock size={13} color="#a89078" />}
                          <span>{q.title[language]}</span>
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#d4bea4', marginTop: '2px' }}>
                          {q.description[language]}
                        </div>
                        {!locked && !qp.claimed && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                            <div style={{ flex: 1, height: '6px', borderRadius: '99px', background: 'rgba(0,0,0,0.45)', overflow: 'hidden' }}>
                              <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #d97706, #ffd166)' }} />
                            </div>
                            <span style={{ fontSize: '0.68rem', color: '#ffdf8e', fontWeight: 700 }}>
                              {qp.progress}/{q.goal}
                            </span>
                          </div>
                        )}
                        <div style={{ display: 'flex', gap: '8px', marginTop: '5px', fontSize: '0.7rem', color: '#ffd166' }}>
                          <span>+{q.xpReward} XP</span>
                          {(Object.keys(q.resourceReward) as ResourceType[]).map((k) => (
                            <span key={k}>
                              +{q.resourceReward[k]} {RESOURCE_META[k].icon}
                            </span>
                          ))}
                        </div>
                      </div>

                      {qp.claimed ? (
                        <span style={{ fontSize: '0.75rem', color: '#7bf1a8', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={15} /> {text.claimed}
                        </span>
                      ) : qp.completed ? (
                        <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => claimQuest(q.id)}>
                          {text.claimReward}
                        </button>
                      ) : locked ? (
                        <span style={{ fontSize: '0.72rem', color: '#a89078' }}>Lv.{q.unlockLevel}</span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}

          {tab === 'levels' &&
            LEVEL_CONFIGS.map((cfg) => {
              const reached = playerLevel >= cfg.level;
              return (
                <div
                  key={cfg.level}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '14px',
                    background: reached ? 'rgba(72, 42, 22, 0.85)' : 'rgba(26, 16, 12, 0.6)',
                    border: reached ? '1.5px solid #ffd166' : '1px solid rgba(255,255,255,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: reached
                        ? 'radial-gradient(circle at 35% 30%, #ffe699, #c98f28)'
                        : 'rgba(255,255,255,0.1)',
                      color: reached ? '#3a1e0d' : '#a89078',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {cfg.level}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem', color: reached ? '#ffd166' : '#d4bea4' }}>
                      {cfg.title[language]} — {MONUMENTS[cfg.unlocksMonumentId].name[language]}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#d4bea4' }}>
                      {cfg.unlockSummary[language]}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: '#a89078', marginTop: '3px' }}>
                      {cfg.xpRequired} XP {reached ? '✓' : `(${Math.max(0, cfg.xpRequired - xp)} XP needed)`}
                    </div>
                  </div>
                </div>
              );
            })}

          {tab === 'inventory' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {RESOURCE_TYPES.map((k) => {
                const meta = RESOURCE_META[k];
                const qty = resources[k];
                return (
                  <div
                    key={k}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '14px',
                      background: 'rgba(54, 31, 19, 0.78)',
                      border: '1px solid rgba(212,161,74,0.38)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <span style={{ fontSize: '1.8rem' }}>{meta.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#ffdf8e' }}>
                        {meta.label[language]}: <span style={{ color: '#fff5e1' }}>{qty}</span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#d4bea4' }}>{meta.sourceHint[language]}</div>
                    </div>
                    {k !== 'coins' && (
                      <button
                        className="btn-secondary"
                        style={{ padding: '6px 10px', fontSize: '0.74rem' }}
                        disabled={resources.coins < meta.priceCoins * 2}
                        onClick={() => buyResource(k, 2)}
                      >
                        +2 ({meta.priceCoins * 2} 🪙)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'achievements' && (
            <>
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: '13px',
                  background: 'rgba(229,179,82,0.12)',
                  border: '1px solid rgba(212,161,74,0.4)',
                  marginBottom: '6px',
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#ffd166', marginBottom: '6px' }}>
                  🏺 {language === 'en' ? 'Heritage Artifacts' : 'सम्पदा अवशेष'} ({unlockedArtifacts.length}/{MONUMENT_ORDER.length}) • {language === 'en' ? 'Mastery' : 'दक्षता'} T{Math.min(10, Math.floor(architecturalMasteryXp / 180) + 1)}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {MONUMENT_ORDER.map((mid) => {
                    const art = MONUMENTS[mid].artifact;
                    const own = unlockedArtifacts.includes(art.id);
                    return (
                      <span
                        key={art.id}
                        className="badge-gold"
                        style={{ opacity: own ? 1 : 0.4, fontSize: '0.7rem' }}
                        title={art.description[language]}
                      >
                        {art.icon} {art.name[language]}
                      </span>
                    );
                  })}
                </div>
              </div>
              {ACHIEVEMENTS.map((ach) => {
                const earned = achievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '11px 14px',
                      borderRadius: '13px',
                      background: earned ? 'rgba(92, 54, 26, 0.78)' : 'rgba(26, 16, 12, 0.55)',
                      border: earned ? '1px solid #ffd166' : '1px solid rgba(255,255,255,0.1)',
                      opacity: earned ? 1 : 0.62,
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{ach.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: earned ? '#ffdf8e' : '#bfa892' }}>
                        {ach.title[language]}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#d9c4aa' }}>{ach.description[language]}</div>
                    </div>
                    {earned && <CheckCircle2 size={18} color="#7bf1a8" />}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
