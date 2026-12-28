import React from 'react';
import { X, Compass, Hammer, Lock, CheckCircle2, Navigation } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { MonumentId } from '../types/game';
import { BHAKTAPUR_WARDS, MAP_LANDMARK_COORDS } from '../three/BhaktapurWorld';

interface BhaktapurMapModalProps {
  onClose: () => void;
}

const PIN_WARD: Record<
  MonumentId,
  { ward: 'ward3' | 'ward4' | 'ward5' | 'ward7'; icon: string }
> = {
  nyatapola: { ward: 'ward5', icon: '🛕' },
  bhairavnath: { ward: 'ward5', icon: '🔔' },
  palace55: { ward: 'ward3', icon: '🏛️' },
  golden_gate: { ward: 'ward3', icon: '⛩️' },
  dattatreya: { ward: 'ward7', icon: '🕉️' },
  pottery_square: { ward: 'ward4', icon: '🏺' },
};

export const BhaktapurMapModal: React.FC<BhaktapurMapModalProps> = ({ onClose }) => {
  const language = useGameStore((s) => s.language);
  const progress = useGameStore((s) => s.progress);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const openMonument = useGameStore((s) => s.openMonument);
  const focusDistrict = useGameStore((s) => s.focusDistrict);

  const handleFlyTo = (id: MonumentId) => {
    focusDistrict(PIN_WARD[id].ward);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        background: 'rgba(18, 10, 6, 0.76)',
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
          width: 'min(960px, 96vw)',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: '22px',
          padding: '18px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #f0c45c, #b57c22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2b170c',
              }}
            >
              <Compass size={20} />
            </div>
            <div>
              <h2 className="font-display" style={{ fontSize: '1.25rem', color: '#ffdf8e' }}>
                {language === 'en'
                  ? 'Bhaktapur Heritage Map (Wards 1 – 8)'
                  : 'भक्तपुर सम्पदा नक्सा (वडा १ – ८)'}
              </h2>
              <p style={{ fontSize: '0.78rem', color: '#d4bea4' }}>
                {language === 'en'
                  ? 'From Dudhpati (Ward 1) to Chyamasingh (Ward 8) — select any ward or monument'
                  : 'दूधपाटी (वडा १) देखि च्यामासिंह (वडा ८) सम्म — कुनै पनि वडा वा सम्पदा छान्नुहोस्'}
              </p>
            </div>
          </div>
          <button
            className="circle-wood-btn"
            style={{ width: '36px', height: '36px' }}
            onClick={onClose}
            aria-label="Close Map"
          >
            <X size={17} />
          </button>
        </div>

        {/* Panoramic Wards 1–8 Map (horizontally scrollable on small phones so pins stay crisp) */}
        <div
          style={{
            width: '100%',
            overflowX: 'auto',
            borderRadius: '16px',
            border: '2px solid #d4a14a',
            WebkitOverflowScrolling: 'touch',
            touchAction: 'pan-x',
          }}
        >
        <div
          style={{
            position: 'relative',
            width: '100%',
            minWidth: '640px',
            aspectRatio: '16 / 9',
            overflow: 'hidden',
          }}
        >
          <img
            src="./sprites/bhaktapur_wards_map.jpg"
            alt="Bhaktapur Wards 1 to 8 Map"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />

          {/* Ward 1–8 Labels */}
          {BHAKTAPUR_WARDS.map((w) => (
            <button
              key={w.id}
              onClick={() => {
                focusDistrict(w.id);
                onClose();
              }}
              style={{
                position: 'absolute',
                left: `${w.x}%`,
                top: `${w.y}%`,
                transform: 'translate(-50%, -50%)',
                padding: '2px 7px',
                borderRadius: '999px',
                border: '1px solid rgba(110, 69, 34, 0.7)',
                background: 'rgba(250, 240, 218, 0.88)',
                color: '#3d2210',
                fontSize: '0.62rem',
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                zIndex: 4,
              }}
            >
              {w.label[language]}
            </button>
          ))}

          {/* Interactive Monument Pins */}
          {MONUMENT_ORDER.map((id) => {
            const m = MONUMENTS[id];
            const coord = MAP_LANDMARK_COORDS[id];
            const meta = PIN_WARD[id];
            const prog = progress[id];
            const unlocked = unlockedMonuments.includes(id);

            return (
              <div
                key={id}
                style={{
                  position: 'absolute',
                  left: `${coord.x}%`,
                  top: `${coord.y}%`,
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '2px',
                  zIndex: 7,
                }}
              >
                <button
                  onClick={() => (unlocked ? openMonument(id) : undefined)}
                  disabled={!unlocked}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 9px',
                    borderRadius: '999px',
                    border: prog.completed
                      ? '2px solid #ffd166'
                      : unlocked
                      ? '2px solid #f2c96b'
                      : '1.5px solid rgba(255,255,255,0.3)',
                    background: prog.completed
                      ? '#205232'
                      : unlocked
                      ? '#6e2d10'
                      : 'rgba(38, 26, 20, 0.85)',
                    color: unlocked ? '#fff7e6' : '#c7b8a8',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    cursor: unlocked ? 'pointer' : 'not-allowed',
                    boxShadow: '0 4px 12px rgba(18, 8, 3, 0.5)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span>{meta.icon}</span>
                  <span>{m.name[language]}</span>
                  {prog.completed ? (
                    <CheckCircle2 size={12} color="#7bf1a8" />
                  ) : unlocked ? (
                    <Hammer size={11} color="#ffd166" />
                  ) : (
                    <Lock size={11} />
                  )}
                </button>

                {unlocked && (
                  <button
                    onClick={() => handleFlyTo(id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      padding: '1px 6px',
                      borderRadius: '999px',
                      border: '1px solid #6e4522',
                      background: 'rgba(250, 240, 218, 0.94)',
                      color: '#4a2914',
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Navigation size={8} />
                    <span>{language === 'en' ? 'Focus' : 'हेर्नुहोस्'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </div>
  );
};
