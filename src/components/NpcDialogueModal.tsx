import React, { useState } from 'react';
import { X, Hammer, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { QUEST_DEFS, RESOURCE_META, WORLD_NPCS } from '../data/gameContent';
import { ResourceType } from '../types/game';
import { t } from '../data/i18n';

export const NpcDialogueModal: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const quests = useGameStore((s) => s.quests);
  const playerLevel = useGameStore((s) => s.playerLevel);
  const resources = useGameStore((s) => s.resources);

  const closeNpc = useGameStore((s) => s.closeNpc);
  const openMiniGame = useGameStore((s) => s.openMiniGame);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const buyResource = useGameStore((s) => s.buyResource);

  const [lineIdx, setLineIdx] = useState(0);
  const text = t(language);

  if (!activeNpcId) return null;
  const npc = WORLD_NPCS.find((n) => n.id === activeNpcId);
  if (!npc) return null;

  const npcQuests = QUEST_DEFS.filter(
    (q) => q.giverNpcId === npc.id && q.unlockLevel <= playerLevel
  );
  const claimableQuest = npcQuests.find((q) => quests[q.id]?.completed && !quests[q.id]?.claimed);
  const lines = npc.storyLines[language];
  const currentLine = lineIdx === 0 ? npc.greeting[language] : lines[(lineIdx - 1) % lines.length];

  return (
    <div
      onClick={closeNpc}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 58,
        background: 'rgba(14, 8, 4, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        className="parchment-card animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(520px, 95vw)',
          maxHeight: '88vh',
          overflowY: 'auto',
          borderRadius: '22px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        {/* Header with Portrait */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {npc.portraitUrl ? (
            <img
              src={npc.portraitUrl}
              alt={npc.name[language]}
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid #6e4522',
              }}
            />
          ) : (
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #8f3b18, #4d2210)',
                border: '3px solid #d4a14a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                flexShrink: 0,
              }}
            >
              {npc.avatarEmoji}
            </div>
          )}

          <div style={{ flex: 1 }}>
            <h2 className="font-display" style={{ fontSize: '1.25rem', color: '#4a230e', fontWeight: 800 }}>
              {npc.name[language]}
            </h2>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#8f3b18' }}>
              {npc.role[language]}
            </div>
          </div>

          <button
            onClick={closeNpc}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: '1.5px solid #6e4522',
              background: '#e3cfa4',
              color: '#4a230e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Story Dialogue Box */}
        <div
          style={{
            padding: '13px 15px',
            borderRadius: '14px',
            background: 'rgba(255, 250, 238, 0.75)',
            border: '1.5px solid rgba(110, 69, 34, 0.35)',
            fontSize: '0.92rem',
            lineHeight: 1.55,
            color: '#2f1a0d',
          }}
        >
          “{currentLine}”
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button
              onClick={() => setLineIdx((i) => (i + 1) % (lines.length + 1))}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#8f3b18',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {language === 'en' ? 'More advice ›' : 'थप सुझाव ›'}
            </button>
          </div>
        </div>

        {/* Claimable Quest Reward Banner */}
        {claimableQuest && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '12px',
              background: '#1e4d2e',
              color: '#ecfdf5',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontSize: '0.74rem', color: '#86efac', fontWeight: 700 }}>
                <CheckCircle2 size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                {claimableQuest.title[language]}
              </div>
              <div style={{ fontSize: '0.78rem' }}>+{claimableQuest.xpReward} XP</div>
            </div>
            <button
              onClick={() => claimQuest(claimableQuest.id)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid #ffd166',
                background: '#d97706',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              {text.claimReward}
            </button>
          </div>
        )}

        {/* Ratna Tamrakar's Merchant Exchange */}
        {npc.isMerchant && (
          <div
            style={{
              padding: '12px',
              borderRadius: '14px',
              background: 'rgba(110, 69, 34, 0.12)',
              border: '1.5px solid rgba(110, 69, 34, 0.3)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#4a230e', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <ShoppingBag size={14} /> {text.merchantShop}
              </span>
              <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#8f3b18' }}>
                🪙 {resources.coins}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {(['bricks', 'timber', 'clay', 'stone'] as Exclude<ResourceType, 'coins'>[]).map((res) => {
                const meta = RESOURCE_META[res];
                const price = meta.priceCoins * 2;
                const affordable = resources.coins >= price;
                return (
                  <button
                    key={res}
                    onClick={() => buyResource(res, 2)}
                    disabled={!affordable}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: '1.5px solid #6e4522',
                      background: affordable ? '#3e2315' : '#85705e',
                      color: '#fff5e1',
                      cursor: affordable ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                    }}
                  >
                    <span>
                      +2 {meta.icon} {meta.label[language]}
                    </span>
                    <span style={{ color: '#ffd166' }}>{price} 🪙</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Linked Mini-Game CTA */}
        {npc.linkedMiniGame && (
          <button
            className="btn-primary"
            onClick={() => openMiniGame(npc.linkedMiniGame!)}
            style={{ width: '100%' }}
          >
            <Hammer size={17} />
            <span>{text.startWorkshop}</span>
          </button>
        )}
      </div>
    </div>
  );
};
