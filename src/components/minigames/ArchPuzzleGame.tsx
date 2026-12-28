import React, { useState } from 'react';
import { RotateCw, Lightbulb } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../../utils/audio';
import { ResourceBag } from '../../types/game';

interface ArchPuzzleGameProps {
  onComplete: (score: number, stars: number, rewards: Partial<ResourceBag>) => void;
}

const TILE_LABELS: { en: string; ne: string; row: number; col: number; glyph: string }[] = [
  { en: 'Gajur L', ne: 'गजुर बायाँ', row: 0, col: 0, glyph: '◢' },
  { en: 'Golden Gajur', ne: 'सुनौलो गजुर', row: 0, col: 1, glyph: '▲' },
  { en: 'Gajur R', ne: 'गजुर दायाँ', row: 0, col: 2, glyph: '◣' },
  { en: 'Eave L', ne: 'छाना बायाँ', row: 1, col: 0, glyph: '╔' },
  { en: 'Taleju Torana', ne: 'तोरण', row: 1, col: 1, glyph: '✺' },
  { en: 'Eave R', ne: 'छाना दायाँ', row: 1, col: 2, glyph: '╗' },
  { en: 'Pier L', ne: 'खम्बा बायाँ', row: 2, col: 0, glyph: '║' },
  { en: 'Golden Gate', ne: 'सुनको ढोका', row: 2, col: 1, glyph: '⛩' },
  { en: 'Pier R', ne: 'खम्बा दायाँ', row: 2, col: 2, glyph: '║' },
];

export const ArchPuzzleGame: React.FC<ArchPuzzleGameProps> = ({ onComplete }) => {
  const language = useGameStore((s) => s.language);
  const [rotations, setRotations] = useState<number[]>([90, 180, 270, 90, 180, 90, 270, 180, 90]);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);

  const alignedCount = rotations.filter((r) => r === 0).length;

  const rotateTile = (idx: number) => {
    if (done) return;
    audioEngine.playRotate();
    const next = rotations.map((r, i) => (i === idx ? (r + 90) % 360 : r));
    const nextMoves = moves + 1;
    setRotations(next);
    setMoves(nextMoves);

    if (next.every((r) => r === 0)) {
      setDone(true);
      audioEngine.playCorrect();
      const stars = nextMoves <= 18 ? 3 : nextMoves <= 24 ? 2 : 1;
      const score = Math.max(180, 560 - Math.max(0, nextMoves - 14) * 20);
      window.setTimeout(() => {
        onComplete(score, stars, {
          coins: 70 + stars * 20,
          bricks: 4,
          timber: 4,
        });
      }, 450);
    }
  };

  const applyHint = () => {
    const idx = rotations.findIndex((r) => r !== 0);
    if (idx < 0 || done) return;
    audioEngine.playHint();
    const next = rotations.map((r, i) => (i === idx ? 0 : r));
    setRotations(next);
    setMoves((m) => m + 2);
    if (next.every((r) => r === 0)) {
      setDone(true);
      onComplete(320, 2, { coins: 85, bricks: 4, timber: 4 });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <span className="badge-gold">
          {language === 'en' ? `Aligned: ${alignedCount}/9` : `मिलेका: ${alignedCount}/९`}
        </span>
        <span className="badge-gold">{language === 'en' ? `Turns: ${moves}` : `घुमाइ: ${moves}`}</span>
        <button className="btn-secondary" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={applyHint}>
          <Lightbulb size={14} color="#ffd166" />
          <span>{language === 'en' ? 'Align 1 Tile' : '१ पाता मिलाउनुहोस्'}</span>
        </button>
      </div>

      <p style={{ fontSize: '0.84rem', color: '#e6d3bd', textAlign: 'center' }}>
        {language === 'en'
          ? 'Click each carved tile to rotate it 90° until the entire Golden Gate facade aligns upward (golden border)!'
          : 'सुनको ढोकाको सम्पूर्ण स्वरूप सीधा (सुनौलो घेरा) नहुँदासम्म प्रत्येक पातामा क्लिक गरी ९०° घुमाउनुहोस्!'}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px',
          maxWidth: '340px',
          width: '100%',
          margin: '0 auto',
          padding: '12px',
          borderRadius: '16px',
          background: 'rgba(24, 14, 9, 0.78)',
          border: '2px solid rgba(212,161,74,0.45)',
        }}
      >
        {TILE_LABELS.map((tile, idx) => {
          const rot = rotations[idx];
          const ok = rot === 0;
          return (
            <button
              key={idx}
              onClick={() => rotateTile(idx)}
              style={{
                height: '92px',
                borderRadius: '12px',
                border: ok ? '2px solid #7bf1a8' : '2px solid #d4a14a',
                background: ok
                  ? 'linear-gradient(180deg, #5e3819, #361d0e)'
                  : 'linear-gradient(180deg, #3b2214, #24130b)',
                color: ok ? '#ffe082' : '#d9c2a7',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                position: 'relative',
              }}
            >
              <div
                style={{
                  transform: `rotate(${rot}deg)`,
                  transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '2px',
                }}
              >
                <span style={{ fontSize: '2rem', lineHeight: 1 }}>{tile.glyph}</span>
                <span style={{ fontSize: '0.62rem', fontWeight: 700 }}>{tile[language]}</span>
              </div>
              {!ok && (
                <RotateCw
                  size={12}
                  style={{ position: 'absolute', top: '6px', right: '6px', opacity: 0.65 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
