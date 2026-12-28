import React, { useEffect, useState } from 'react';
import { Timer, Flame } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../../utils/audio';
import { ResourceBag } from '../../types/game';

type BrickKind = 'brick' | 'corner' | 'timber';

interface SlotCell {
  id: number;
  needed: BrickKind;
  filled: boolean;
}

const BRICK_META: Record<BrickKind, { icon: string; label: { en: string; ne: string }; color: string; key: string }> = {
  brick: { icon: '🧱', label: { en: 'Red Brick', ne: 'रातो इँटा' }, color: '#b84a2d', key: '1' },
  corner: { icon: '🔶', label: { en: 'Corner Brick', ne: 'कुना इँटा' }, color: '#d97706', key: '2' },
  timber: { icon: '🪵', label: { en: 'Tie-Beam', ne: 'काठको बलो' }, color: '#6e4226', key: '3' },
};

function generateWall(): SlotCell[] {
  const kinds: BrickKind[] = ['brick', 'corner', 'timber'];
  const cells: SlotCell[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      let needed: BrickKind = 'brick';
      if (row === 2) needed = col === 2 ? 'brick' : 'timber';
      else if (col === 0 || col === 4) needed = 'corner';
      else needed = kinds[(row + col) % 3 === 0 ? 0 : (row * 2 + col) % 3 === 0 ? 1 : 0];
      cells.push({ id: row * 5 + col, needed, filled: false });
    }
  }
  return cells;
}

interface BrickPlacementGameProps {
  onComplete: (score: number, stars: number, rewards: Partial<ResourceBag>) => void;
}

export const BrickPlacementGame: React.FC<BrickPlacementGameProps> = ({ onComplete }) => {
  const language = useGameStore((s) => s.language);
  const [cells, setCells] = useState<SlotCell[]>(() => generateWall());
  const [selected, setSelected] = useState<BrickKind>('brick');
  const [timeLeft, setTimeLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);

  // Keyboard shortcuts 1/2/3
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') setSelected('brick');
      if (e.key === '2') setSelected('corner');
      if (e.key === '3') setSelected('timber');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Countdown timer
  useEffect(() => {
    if (done) return;
    if (timeLeft <= 0) {
      setDone(true);
      const filledCount = cells.filter((c) => c.filled).length;
      const stars = filledCount >= 18 ? 3 : filledCount >= 12 ? 2 : 1;
      onComplete(score, stars, { bricks: Math.max(4, Math.round(filledCount / 2)), coins: 30 + stars * 15 });
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [timeLeft, done, cells, score, onComplete]);

  const handlePlace = (cellId: number) => {
    if (done) return;
    const cell = cells.find((c) => c.id === cellId);
    if (!cell || cell.filled) return;

    if (cell.needed !== selected) {
      audioEngine.playWrong();
      setStreak(0);
      return;
    }

    audioEngine.playCorrect();
    const nextCells = cells.map((c) => (c.id === cellId ? { ...c, filled: true } : c));
    const nextStreak = streak + 1;
    const gained = 25 + nextStreak * 5;
    const nextScore = score + gained;

    setCells(nextCells);
    setStreak(nextStreak);
    setScore(nextScore);

    if (nextCells.every((c) => c.filled)) {
      setDone(true);
      const timeBonus = timeLeft * 10;
      const finalScore = nextScore + timeBonus;
      const stars = timeLeft >= 20 ? 3 : timeLeft >= 10 ? 2 : 1;
      onComplete(finalScore, stars, {
        bricks: 10 + stars * 2,
        coins: 45 + stars * 20,
      });
    }
  };

  const filledCount = cells.filter((c) => c.filled).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Stats Strip */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div className="badge-gold">
          <Timer size={14} />
          <span style={{ color: timeLeft <= 10 ? '#fca5a5' : '#ffd166' }}>{timeLeft}s</span>
        </div>
        <div className="badge-gold">
          <span>🧱 {filledCount}/20</span>
        </div>
        <div className="badge-gold">
          <Flame size={14} color="#fb923c" />
          <span>{streak}x</span>
        </div>
        <div className="badge-gold">
          <span>{score} pts</span>
        </div>
      </div>

      {/* Instructions */}
      <p style={{ fontSize: '0.84rem', color: '#e6d3bd', textAlign: 'center' }}>
        {language === 'en'
          ? 'Pick the matching material (keys 1 / 2 / 3) and click each blueprint slot to build the Dachi Appa wall!'
          : 'मिल्ने सामग्री छान्नुहोस् (कुञ्जी १ / २ / ३) र दची अप्पा पर्खाल बनाउन प्रत्येक स्थानमा क्लिक गर्नुहोस्!'}
      </p>

      {/* Wall Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '8px',
          padding: '14px',
          borderRadius: '14px',
          background: 'rgba(22, 12, 8, 0.72)',
          border: '1.5px solid rgba(212,161,74,0.45)',
        }}
      >
        {cells.map((cell) => {
          const meta = BRICK_META[cell.needed];
          return (
            <button
              key={cell.id}
              onClick={() => handlePlace(cell.id)}
              disabled={cell.filled || done}
              style={{
                height: '58px',
                borderRadius: '9px',
                border: cell.filled
                  ? '1.5px solid #ffd166'
                  : selected === cell.needed
                  ? '2px dashed #ffd166'
                  : '1.5px dashed rgba(212,161,74,0.38)',
                background: cell.filled
                  ? `linear-gradient(180deg, ${meta.color}, #3a1e10)`
                  : 'rgba(255, 224, 150, 0.08)',
                color: '#fff5e1',
                cursor: cell.filled ? 'default' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
                fontSize: '0.7rem',
                fontWeight: 700,
                transition: 'transform 0.1s ease, background 0.15s ease',
              }}
            >
              <span style={{ fontSize: cell.filled ? '1.35rem' : '1.05rem', opacity: cell.filled ? 1 : 0.7 }}>
                {meta.icon}
              </span>
              {!cell.filled && <span style={{ color: '#d9c2a7', fontSize: '0.62rem' }}>[{meta.key}]</span>}
            </button>
          );
        })}
      </div>

      {/* Material Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
        {(['brick', 'corner', 'timber'] as BrickKind[]).map((kind) => {
          const meta = BRICK_META[kind];
          const active = selected === kind;
          return (
            <button
              key={kind}
              onClick={() => {
                audioEngine.playClick();
                setSelected(kind);
              }}
              style={{
                padding: '10px 8px',
                borderRadius: '12px',
                border: active ? '2px solid #ffd166' : '1px solid rgba(212,161,74,0.3)',
                background: active ? 'rgba(184, 74, 45, 0.48)' : 'rgba(42, 24, 16, 0.85)',
                color: '#fff5e1',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
                fontWeight: 700,
                fontSize: '0.84rem',
              }}
            >
              <span style={{ fontSize: '1.25rem' }}>{meta.icon}</span>
              <span>
                {meta.label[language]} ({meta.key})
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
