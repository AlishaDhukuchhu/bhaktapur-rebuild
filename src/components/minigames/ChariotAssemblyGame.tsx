import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../../utils/audio';
import { ResourceBag } from '../../types/game';

interface ChariotPart {
  id: string;
  order: number;
  name: { en: string; ne: string };
  icon: string;
  desc: { en: string; ne: string };
}

const CHARIOT_PARTS: ChariotPart[] = [
  { id: 'wheels', order: 1, name: { en: 'Massive Wooden Wheels', ne: 'विशाल काठका पाङ्ग्रा' }, icon: '🛞', desc: { en: 'Carved Bhairav eye wheels supporting the chariot.', ne: 'भैरवको आँखा अङ्कित विशाल पाङ्ग्रा।' } },
  { id: 'axle', order: 2, name: { en: 'Heavy Sal Axle & Chassis', ne: 'सालको धुरी र आधार' }, icon: '🪵', desc: { en: 'Tied with thick ropes & flexible bamboo.', ne: 'मोटो डोरी र बाँसले बाँधिएको आधार।' } },
  { id: 'deck', order: 3, name: { en: 'Ceremonial Platform Deck', ne: 'मूल रथ मञ्च' }, icon: '🟫', desc: { en: 'Carved wooden deck holding the shrine.', ne: 'मन्दिर अड्याउने काठको मञ्च।' } },
  { id: 'shrine', order: 4, name: { en: 'Bhairav Sanctum Frame', ne: 'भैरव गर्भगृह ढाँचा' }, icon: '🏛️', desc: { en: 'Painted pillars welcoming the deity.', ne: 'देवता विराजमान हुने रङ्गिन खम्बा।' } },
  { id: 'roof', order: 5, name: { en: 'Three-Tiered Pagoda Canopy', ne: 'तीन तले रथ छाना' }, icon: '🛕', desc: { en: 'Soaring spire built without iron nails.', ne: 'किला बिना बनाइएको अग्लो छाना।' } },
  { id: 'ropes', order: 6, name: { en: 'Pulling Ropes & Banners', ne: 'तान्ने डोरी र पताका' }, icon: '🚩', desc: { en: 'Braided ropes ready for Biska Jatra!', ne: 'बिस्का जात्राका लागि तयार डोरी।' } },
];

interface ChariotAssemblyGameProps {
  onComplete: (score: number, stars: number, rewards: Partial<ResourceBag>) => void;
}

export const ChariotAssemblyGame: React.FC<ChariotAssemblyGameProps> = ({ onComplete }) => {
  const language = useGameStore((s) => s.language);
  const [placed, setPlaced] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Shuffled tray display order
  const [tray] = useState<ChariotPart[]>(() => [
    CHARIOT_PARTS[3],
    CHARIOT_PARTS[0],
    CHARIOT_PARTS[5],
    CHARIOT_PARTS[2],
    CHARIOT_PARTS[4],
    CHARIOT_PARTS[1],
  ]);

  const handleSelect = (part: ChariotPart) => {
    if (placed.includes(part.id)) return;
    const expectedOrder = placed.length + 1;
    if (part.order !== expectedOrder) {
      audioEngine.playWrong();
      setMistakes((m) => m + 1);
      setStatusMsg(
        language === 'en'
          ? `Assemble bottom-up! Install Step ${expectedOrder} first.`
          : `तलबाट माथि जोड्नुहोस्! पहिले चरण ${expectedOrder} राख्नुहोस्।`
      );
      return;
    }

    audioEngine.playCorrect();
    const next = [...placed, part.id];
    setPlaced(next);
    setStatusMsg(
      language === 'en' ? `Installed: ${part.name.en}!` : `जडान भयो: ${part.name.ne}!`
    );

    if (next.length === CHARIOT_PARTS.length) {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const score = Math.max(200, 520 - mistakes * 55);
      window.setTimeout(() => {
        onComplete(score, stars, {
          timber: 9 + stars * 2,
          coins: 55 + stars * 15,
        });
      }, 650);
    }
  };

  const has = (id: string) => placed.includes(id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <span className="badge-gold">🛞 {placed.length}/6 {language === 'en' ? 'Assembled' : 'जोडिएका'}</span>
        <span className="badge-gold">{language === 'en' ? `Mistakes: ${mistakes}` : `गल्ती: ${mistakes}`}</span>
      </div>

      {/* Live Stacked Chariot Visual */}
      <div
        style={{
          height: '185px',
          borderRadius: '14px',
          background: 'radial-gradient(circle at 50% 35%, #5e3824, #24130b)',
          border: '1.5px solid rgba(212,161,74,0.45)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: '14px',
          gap: '3px',
          position: 'relative',
        }}
      >
        {has('ropes') && (
          <div style={{ position: 'absolute', bottom: '18px', right: '18px', fontSize: '0.8rem', color: '#ffd166', fontWeight: 700 }}>
            🚩 ——— Pull!
          </div>
        )}
        <div style={{ fontSize: '2.2rem', opacity: has('roof') ? 1 : 0.14, transition: 'opacity 0.3s ease' }}>🛕</div>
        <div style={{ fontSize: '1.75rem', opacity: has('shrine') ? 1 : 0.14, transition: 'opacity 0.3s ease' }}>🏛️</div>
        <div
          style={{
            width: '130px',
            height: '14px',
            borderRadius: '4px',
            background: has('deck') ? '#8c4b26' : 'rgba(255,255,255,0.08)',
            border: has('deck') ? '1px solid #ffd166' : '1px dashed rgba(255,255,255,0.2)',
          }}
        />
        <div
          style={{
            width: '110px',
            height: '10px',
            borderRadius: '4px',
            background: has('axle') ? '#6e3d20' : 'rgba(255,255,255,0.08)',
          }}
        />
        <div style={{ display: 'flex', gap: '46px', fontSize: '2.1rem', opacity: has('wheels') ? 1 : 0.14 }}>
          <span>🛞</span>
          <span>🛞</span>
        </div>
      </div>

      {statusMsg && (
        <div style={{ textAlign: 'center', fontSize: '0.82rem', color: '#ffd166', fontWeight: 600 }}>
          {statusMsg}
        </div>
      )}

      {/* Part Selection Tray */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
        {tray.map((part) => {
          const done = has(part.id);
          return (
            <button
              key={part.id}
              onClick={() => handleSelect(part)}
              disabled={done}
              style={{
                padding: '9px 10px',
                borderRadius: '11px',
                border: done ? '1px solid #6ee7a0' : '1px solid rgba(212,161,74,0.42)',
                background: done ? 'rgba(30, 62, 40, 0.55)' : 'rgba(46, 26, 16, 0.85)',
                color: done ? '#a7f3d0' : '#fff5e1',
                cursor: done ? 'default' : 'pointer',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              <span style={{ fontSize: '1.3rem' }}>{part.icon}</span>
              <span style={{ flex: 1 }}>{part.name[language]}</span>
              {done && <CheckCircle2 size={14} color="#6ee7a0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};
