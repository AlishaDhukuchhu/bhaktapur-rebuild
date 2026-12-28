import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../../utils/audio';
import { ResourceBag } from '../../types/game';

interface Relic {
  id: string;
  name: { en: string; ne: string };
  fact: { en: string; ne: string };
  icon: string;
  x: number; // %
  y: number; // %
  found: boolean;
}

const INITIAL_RELICS: Relic[] = [
  {
    id: 'coin',
    name: { en: 'Malla Silver Mohar', ne: 'मल्लकालीन चाँदीको मोहर' },
    fact: {
      en: 'Mint coin stamped during King Bhupatindra Malla’s golden era.',
      ne: 'राजा भूपतीन्द्र मल्लको शासनकालमा प्रचलित चाँदीको मुद्रा।',
    },
    icon: '🪙',
    x: 18,
    y: 26,
    found: false,
  },
  {
    id: 'pala',
    name: { en: 'Terracotta Pala Lamp', ne: 'माटोको पाला' },
    fact: {
      en: 'Ceremonial butter lamp used in Taumadhi courtyard festivals.',
      ne: 'तौमढी चोकका जात्राहरूमा बालिने परम्परागत माटोको दियो।',
    },
    icon: '🪔',
    x: 78,
    y: 24,
    found: false,
  },
  {
    id: 'seal',
    name: { en: 'Royal Clay Seal', ne: 'शाही माटोको छाप' },
    fact: {
      en: 'Guild seal authorizing construction of brick temples.',
      ne: 'इँटाका मन्दिर निर्माणको अनुमति दिने प्राचीन छाप।',
    },
    icon: '🔏',
    x: 52,
    y: 52,
    found: false,
  },
  {
    id: 'bell',
    name: { en: 'Bronze Temple Bell', ne: 'काँसको सानो घण्टा' },
    fact: {
      en: 'Small prayer bell cast in lost-wax Newari metallurgy.',
      ne: 'परम्परागत नेवारी धातुकलामा ढालिएको प्रार्थना घण्टा।',
    },
    icon: '🔔',
    x: 26,
    y: 74,
    found: false,
  },
  {
    id: 'mask',
    name: { en: 'Mini Bhairav Mask', ne: 'सानो भैरव मुकुट' },
    fact: {
      en: 'Votive guardian carving from ancient Dattatreya square.',
      ne: 'दत्तात्रेय चोकमा भेटिएको प्राचीन भैरव प्रतीक।',
    },
    icon: '🎭',
    x: 80,
    y: 70,
    found: false,
  },
];

interface ArtifactDiscoveryGameProps {
  onComplete: (score: number, stars: number, rewards: Partial<ResourceBag>) => void;
}

export const ArtifactDiscoveryGame: React.FC<ArtifactDiscoveryGameProps> = ({ onComplete }) => {
  const language = useGameStore((s) => s.language);
  const [relics, setRelics] = useState<Relic[]>(INITIAL_RELICS);
  const [cursor, setCursor] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [lastFound, setLastFound] = useState<Relic | null>(null);
  const [clicks, setClicks] = useState(0);

  const handleDig = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCursor({ x, y });
    setClicks((c) => c + 1);

    const hit = relics.find((r) => !r.found && Math.hypot(r.x - x, r.y - y) < 12);
    if (hit) {
      audioEngine.playCollect();
      const next = relics.map((r) => (r.id === hit.id ? { ...r, found: true } : r));
      setRelics(next);
      setLastFound(hit);

      if (next.every((r) => r.found)) {
        const totalClicks = clicks + 1;
        const stars = totalClicks <= 9 ? 3 : totalClicks <= 14 ? 2 : 1;
        const score = Math.max(180, 520 - (totalClicks - 5) * 28);
        window.setTimeout(() => {
          onComplete(score, stars, {
            stone: 8 + stars * 2,
            coins: 55 + stars * 15,
          });
        }, 700);
      }
    } else {
      audioEngine.playClick();
    }
  };

  // Compute warmth proximity to nearest hidden relic
  const nearestDist = relics
    .filter((r) => !r.found)
    .reduce((min, r) => Math.min(min, Math.hypot(r.x - cursor.x, r.y - cursor.y)), 100);
  const foundCount = relics.filter((r) => r.found).length;
  const warmth =
    nearestDist < 14
      ? { label: language === 'en' ? 'HOT! Click here!' : 'एकदम नजिक! क्लिक गर्नुहोस्!', color: '#ffd166' }
      : nearestDist < 28
      ? { label: language === 'en' ? 'Warm...' : 'नजिक...', color: '#fb923c' }
      : { label: language === 'en' ? 'Sweep the dust' : 'खोजी गर्नुहोस्', color: '#bfa68d' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span className="badge-gold">🔎 {foundCount}/5 {language === 'en' ? 'Relics' : 'अवशेष'}</span>
        <span
          className="badge-gold"
          style={{ borderColor: warmth.color, color: warmth.color }}
        >
          {warmth.label}
        </span>
      </div>

      {/* Interactive Courtyard Excavation Surface */}
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setCursor({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
          });
        }}
        onClick={handleDig}
        style={{
          position: 'relative',
          width: '100%',
          height: '260px',
          borderRadius: '16px',
          overflow: 'hidden',
          cursor: 'crosshair',
          border: '2px solid #d4a14a',
          background: `radial-gradient(circle 75px at ${cursor.x}% ${cursor.y}%, rgba(255, 224, 150, 0.24) 0%, rgba(44, 28, 18, 0.92) 100%), repeating-linear-gradient(45deg, #4b2d1b 0px, #4b2d1b 16px, #3b2214 16px, #3b2214 32px)`,
        }}
      >
        {relics.map((r) => {
          const dist = Math.hypot(r.x - cursor.x, r.y - cursor.y);
          const visible = r.found || dist < 16;
          return (
            <div
              key={r.id}
              style={{
                position: 'absolute',
                left: `${r.x}%`,
                top: `${r.y}%`,
                transform: 'translate(-50%, -50%)',
                fontSize: r.found ? '2rem' : '1.45rem',
                opacity: r.found ? 1 : visible ? 0.55 : 0,
                filter: r.found ? 'drop-shadow(0 0 10px #ffd166)' : 'blur(1px)',
                transition: 'opacity 0.2s ease, transform 0.2s ease',
                pointerEvents: 'none',
              }}
            >
              {r.icon}
            </div>
          );
        })}
      </div>

      {/* Latest discovered relic snippet */}
      {lastFound ? (
        <div
          className="parchment-card"
          style={{ padding: '10px 14px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}
        >
          <span style={{ fontSize: '1.6rem' }}>{lastFound.icon}</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.86rem', color: '#6e2d10' }}>
              {lastFound.name[language]}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#3b2414' }}>{lastFound.fact[language]}</div>
          </div>
        </div>
      ) : (
        <p style={{ fontSize: '0.82rem', color: '#d9c2a7', textAlign: 'center' }}>
          {language === 'en'
            ? 'Move your heritage lantern across the courtyard and click when the glow turns golden to unearth hidden relics.'
            : 'चोकमा लालटिन घुमाउनुहोस् र सुनौलो उज्यालो देखिएपछि अवशेष निकाल्न क्लिक गर्नुहोस्।'}
        </p>
      )}
    </div>
  );
};
