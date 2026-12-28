import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../../utils/audio';
import { ResourceBag } from '../../types/game';

interface MotifDef {
  id: string;
  label: { en: string; ne: string };
  svg: React.ReactNode;
}

const MOTIFS: MotifDef[] = [
  {
    id: 'lotus',
    label: { en: 'Lotus', ne: 'कमल' },
    svg: (
      <svg viewBox="0 0 64 64" width="44" height="44">
        <path d="M32 10 C40 24 40 36 32 48 C24 36 24 24 32 10Z" fill="#ffd166" />
        <path d="M32 48 C18 44 12 32 16 20 C24 24 28 36 32 48Z" fill="#e0a842" />
        <path d="M32 48 C46 44 52 32 48 20 C40 24 36 36 32 48Z" fill="#e0a842" />
      </svg>
    ),
  },
  {
    id: 'knot',
    label: { en: 'Endless Knot', ne: 'अनन्त गाँठो' },
    svg: (
      <svg viewBox="0 0 64 64" width="44" height="44">
        <rect x="18" y="18" width="28" height="28" rx="4" fill="none" stroke="#ffd166" strokeWidth="4" />
        <rect x="24" y="12" width="16" height="40" rx="4" fill="none" stroke="#e5b352" strokeWidth="3.5" />
        <rect x="12" y="24" width="40" height="16" rx="4" fill="none" stroke="#e5b352" strokeWidth="3.5" />
      </svg>
    ),
  },
  {
    id: 'peacock',
    label: { en: 'Mayur Eye', ne: 'मयूर' },
    svg: (
      <svg viewBox="0 0 64 64" width="44" height="44">
        <ellipse cx="32" cy="32" rx="18" ry="22" fill="none" stroke="#e5b352" strokeWidth="3.5" />
        <circle cx="32" cy="32" r="10" fill="#2b6cb0" stroke="#ffd166" strokeWidth="3" />
        <circle cx="32" cy="32" r="4" fill="#ffd166" />
      </svg>
    ),
  },
  {
    id: 'kalash',
    label: { en: 'Kalash', ne: 'कलश' },
    svg: (
      <svg viewBox="0 0 64 64" width="44" height="44">
        <path d="M22 22 L42 22 L38 28 L44 42 C44 50 20 50 20 42 L26 28 Z" fill="#ffd166" />
        <circle cx="32" cy="14" r="6" fill="#e5b352" />
      </svg>
    ),
  },
  {
    id: 'gajur',
    label: { en: 'Gajur', ne: 'गजुर' },
    svg: (
      <svg viewBox="0 0 64 64" width="44" height="44">
        <path d="M32 8 L38 26 L44 42 L20 42 L26 26 Z" fill="#ffd166" />
        <rect x="16" y="44" width="32" height="6" rx="2" fill="#e5b352" />
      </svg>
    ),
  },
  {
    id: 'bell',
    label: { en: 'Temple Bell', ne: 'घण्टा' },
    svg: (
      <svg viewBox="0 0 64 64" width="44" height="44">
        <path d="M32 14 C20 14 18 32 14 44 L50 44 C46 32 44 14 32 14Z" fill="#ffd166" />
        <circle cx="32" cy="48" r="5" fill="#e5b352" />
        <rect x="28" y="8" width="8" height="6" rx="2" fill="#e5b352" />
      </svg>
    ),
  },
];

interface CardItem {
  uid: number;
  motifId: string;
  flipped: boolean;
  matched: boolean;
}

function makeDeck(): CardItem[] {
  const doubled = [...MOTIFS, ...MOTIFS].map((m, idx) => ({
    uid: idx,
    motifId: m.id,
    flipped: true, // initial peek!
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

interface WoodCarvingGameProps {
  onComplete: (score: number, stars: number, rewards: Partial<ResourceBag>) => void;
}

export const WoodCarvingGame: React.FC<WoodCarvingGameProps> = ({ onComplete }) => {
  const language = useGameStore((s) => s.language);
  const [cards, setCards] = useState<CardItem[]>(() => makeDeck());
  const [peeking, setPeeking] = useState(true);
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  // Hide peek after 1.8s
  useEffect(() => {
    const t = window.setTimeout(() => {
      setCards((prev) => prev.map((c) => ({ ...c, flipped: false })));
      setPeeking(false);
    }, 1800);
    return () => window.clearTimeout(t);
  }, []);

  const handleFlip = (uid: number) => {
    if (peeking || locked) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    audioEngine.playCarve();
    const nextCards = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextOpen = [...openIds, uid];
    setCards(nextCards);
    setOpenIds(nextOpen);

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const first = nextCards.find((c) => c.uid === nextOpen[0])!;
      const second = nextCards.find((c) => c.uid === nextOpen[1])!;

      if (first.motifId === second.motifId) {
        audioEngine.playCorrect();
        const matchedDeck = nextCards.map((c) =>
          c.uid === first.uid || c.uid === second.uid ? { ...c, matched: true } : c
        );
        window.setTimeout(() => {
          setCards(matchedDeck);
          setOpenIds([]);
          setLocked(false);

          if (matchedDeck.every((c) => c.matched)) {
            const totalMoves = moves + 1;
            const stars = totalMoves <= 8 ? 3 : totalMoves <= 11 ? 2 : 1;
            const score = Math.max(150, 500 - (totalMoves - 6) * 35);
            onComplete(score, stars, {
              timber: 8 + stars * 2,
              coins: 45 + stars * 15,
            });
          }
        }, 350);
      } else {
        audioEngine.playWrong();
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === first.uid || c.uid === second.uid ? { ...c, flipped: false } : c
            )
          );
          setOpenIds([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <div className="badge-gold">🪵 {matchedPairs}/6 {language === 'en' ? 'Pairs' : 'जोडी'}</div>
        <div className="badge-gold">{language === 'en' ? `Moves: ${moves}` : `चाल: ${moves}`}</div>
      </div>

      <p style={{ fontSize: '0.84rem', color: '#e6d3bd', textAlign: 'center' }}>
        {peeking
          ? language === 'en'
            ? 'Memorize the sacred Newari Sal-wood carvings...'
            : 'पवित्र नेवारी काठका बुट्टाहरू सम्झनुहोस्...'
          : language === 'en'
          ? 'Find and pair matching carved motifs from the 55-Window Palace!'
          : 'पचपन्न झ्याले दरबारका मिल्ने काष्ठकला बुट्टा जोडी मिलाउनुहोस्!'}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '10px',
          padding: '12px',
          borderRadius: '14px',
          background: 'rgba(26, 14, 9, 0.72)',
          border: '1.5px solid rgba(212,161,74,0.4)',
        }}
      >
        {cards.map((card) => {
          const motif = MOTIFS.find((m) => m.id === card.motifId)!;
          const showFace = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              onClick={() => handleFlip(card.uid)}
              style={{
                height: '86px',
                borderRadius: '12px',
                border: card.matched
                  ? '2px solid #7bf1a8'
                  : showFace
                  ? '2px solid #ffd166'
                  : '1.5px solid rgba(212,161,74,0.42)',
                background: card.matched
                  ? 'linear-gradient(180deg, #274f34, #183622)'
                  : showFace
                  ? 'linear-gradient(180deg, #5c331c, #361c0f)'
                  : 'linear-gradient(180deg, #422414, #26130a)',
                color: '#ffdf8e',
                cursor: showFace ? 'default' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                transition: 'transform 0.14s ease',
              }}
            >
              {showFace ? (
                <>
                  {motif.svg}
                  <span style={{ fontSize: '0.62rem', fontWeight: 700 }}>{motif.label[language]}</span>
                </>
              ) : (
                <span style={{ fontSize: '1.4rem', opacity: 0.55 }}>✦</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
