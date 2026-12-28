import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../../utils/audio';
import { ResourceBag } from '../../types/game';

const TARGET_RADII = [58, 72, 92, 68, 52]; // bottom -> top silhouette widths
const BAND_COLORS = ['#c93b2b', '#ffd166', '#2b5f8f', '#f5e6c4', '#4caf72'];

interface PotteryGameProps {
  onComplete: (score: number, stars: number, rewards: Partial<ResourceBag>) => void;
}

export const PotteryGame: React.FC<PotteryGameProps> = ({ onComplete }) => {
  const language = useGameStore((s) => s.language);
  const [phase, setPhase] = useState<'shape' | 'paint'>('shape');
  const [radii, setRadii] = useState<number[]>([70, 52, 66, 86, 74]);
  const [selectedColor, setSelectedColor] = useState<string>(BAND_COLORS[0]);
  const [bandColors, setBandColors] = useState<string[]>(['#b85230', '#b85230', '#b85230']);

  // Calculate shaping accuracy vs target silhouette
  const maxDiff = TARGET_RADII.length * 45;
  const totalDiff = TARGET_RADII.reduce((acc, target, i) => acc + Math.abs(target - radii[i]), 0);
  const accuracy = Math.max(0, Math.min(100, Math.round((1 - totalDiff / maxDiff) * 100)));

  const buildVesselPath = (rs: number[], cx: number) => {
    const ys = [210, 170, 128, 86, 48];
    let d = `M ${cx - rs[0]} ${ys[0]}`;
    for (let i = 1; i < rs.length; i++) {
      d += ` L ${cx - rs[i]} ${ys[i]}`;
    }
    d += ` L ${cx + rs[rs.length - 1]} ${ys[ys.length - 1]}`;
    for (let i = rs.length - 2; i >= 0; i--) {
      d += ` L ${cx + rs[i]} ${ys[i]}`;
    }
    d += ' Z';
    return d;
  };

  const handleFinish = () => {
    const uniquePainted = new Set(bandColors).size;
    const paintBonus = uniquePainted * 10;
    const finalScore = accuracy * 4 + paintBonus * 3;
    const stars = accuracy >= 88 ? 3 : accuracy >= 74 ? 2 : 1;
    onComplete(finalScore, stars, {
      clay: 8 + stars * 2,
      coins: 40 + stars * 20,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="badge-gold">
          {phase === 'shape'
            ? language === 'en'
              ? 'Step 1: Shape the Vessel'
              : 'चरण १: भाँडोको आकार दिनुहोस्'
            : language === 'en'
            ? 'Step 2: Paint Traditional Bands'
            : 'चरण २: नेवारी बुट्टा रङ्गाउनुहोस्'}
        </span>
        <span className="badge-gold">
          {language === 'en' ? `Match: ${accuracy}%` : `मिलान: ${accuracy}%`}
        </span>
      </div>

      {/* Interactive SVG Potter's Wheel Preview */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            borderRadius: '16px',
            background: 'radial-gradient(circle at 50% 45%, #5c3621, #26140c)',
            border: '1.5px solid rgba(212,161,74,0.45)',
            display: 'flex',
            justifyContent: 'center',
            padding: '10px',
          }}
        >
          <svg viewBox="0 0 260 250" width="240" height="225">
            {/* Wooden Potter's Wheel */}
            <ellipse cx="130" cy="222" rx="92" ry="18" fill="#5a341b" stroke="#8f5d38" strokeWidth="3" />
            {/* Target Dashed Silhouette */}
            {phase === 'shape' && (
              <path
                d={buildVesselPath(TARGET_RADII, 130)}
                fill="none"
                stroke="#ffd166"
                strokeWidth="2.5"
                strokeDasharray="6 5"
                opacity="0.82"
              />
            )}
            {/* Player Clay Vessel */}
            <path d={buildVesselPath(radii, 130)} fill="#b85230" stroke="#7a2f18" strokeWidth="2.5" />

            {/* Decorative Paint Bands */}
            {phase === 'paint' &&
              [172, 128, 86].map((by, idx) => (
                <rect
                  key={idx}
                  x={130 - radii[idx + 1] + 2}
                  y={by - 12}
                  width={Math.max(12, (radii[idx + 1] - 2) * 2)}
                  height="22"
                  rx="4"
                  fill={bandColors[idx]}
                  stroke="#fff5e1"
                  strokeWidth="1"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    audioEngine.playClick();
                    setBandColors((prev) => prev.map((c, i) => (i === idx ? selectedColor : c)));
                  }}
                />
              ))}
          </svg>
        </div>

        {phase === 'shape' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[4, 3, 2, 1, 0].map((idx) => (
              <label
                key={idx}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: '#e6d3bd' }}
              >
                <span style={{ width: '54px' }}>
                  {['Base', 'Lower', 'Belly', 'Neck', 'Rim'][idx]}
                </span>
                <input
                  type="range"
                  min={35}
                  max={105}
                  value={radii[idx]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setRadii((prev) => prev.map((r, i) => (i === idx ? val : r)));
                  }}
                  style={{ flex: 1, accentColor: '#ffd166' }}
                />
              </label>
            ))}
            <button
              className="btn-primary"
              style={{ marginTop: '8px' }}
              disabled={accuracy < 68}
              onClick={() => {
                audioEngine.playCorrect();
                setPhase('paint');
              }}
            >
              {accuracy >= 68
                ? language === 'en'
                  ? 'Proceed to Painting →'
                  : 'रङ्गाउने चरणमा जानुहोस् →'
                : language === 'en'
                ? 'Match ≥ 68% to Continue'
                : 'अगाडि बढ्न कम्तिमा ६८% मिलाउनुहोस्'}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '0.84rem', color: '#e6d3bd' }}>
              {language === 'en'
                ? 'Select a natural Newari pigment, then click each of the 3 bands on your vessel to paint it.'
                : 'रङ छान्नुहोस् र भाँडोको ३ वटै पट्टीमा क्लिक गरी रङ्गाउनुहोस्।'}
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {BAND_COLORS.map((col) => (
                <button
                  key={col}
                  onClick={() => setSelectedColor(col)}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: col,
                    border: selectedColor === col ? '3px solid #fff' : '2px solid rgba(255,255,255,0.28)',
                    cursor: 'pointer',
                    boxShadow: selectedColor === col ? '0 0 12px rgba(255,209,102,0.75)' : 'none',
                  }}
                />
              ))}
            </div>
            <button className="btn-primary" onClick={handleFinish}>
              {language === 'en' ? 'Fire in Kiln & Finish ✨' : 'भट्टीमा पकाई पूरा गर्नुहोस् ✨'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
