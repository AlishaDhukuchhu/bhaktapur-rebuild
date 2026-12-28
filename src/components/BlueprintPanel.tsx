import React from 'react';
import { X, CheckCircle2, Award } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { MonumentConfig, RestorationStageNum } from '../types/game';

interface BlueprintPanelProps {
  monument: MonumentConfig;
  placedPartIds: string[];
  inspectedIds: string[];
  activeStage: RestorationStageNum;
  mistakes: number;
  hintsUsed: number;
  onClose: () => void;
}

export const BlueprintPanel: React.FC<BlueprintPanelProps> = ({
  monument,
  placedPartIds,
  inspectedIds,
  activeStage,
  mistakes,
  hintsUsed,
  onClose,
}) => {
  const language = useGameStore((s) => s.language);

  const stages: { num: 2 | 3 | 4 | 5; label: { en: string; ne: string } }[] = [
    { num: 5, label: { en: 'Stage 5: Final Decoration', ne: 'चरण ५: अलङ्कार र गजुर' } },
    { num: 4, label: { en: 'Stage 4: Roof Tiers', ne: 'चरण ४: छाना तह' } },
    { num: 3, label: { en: 'Stage 3: Structure', ne: 'चरण ३: संरचना' } },
    { num: 2, label: { en: 'Stage 2: Foundation', ne: 'चरण २: जग / पेटी' } },
  ];

  const allInspected = inspectedIds.length >= monument.inspectionHotspots.length;

  return (
    <div
      className="wood-panel animate-fade-in"
      style={{
        position: 'fixed',
        top: '112px',
        right: '14px',
        zIndex: 38,
        width: 'min(290px, calc(100vw - 28px))',
        maxHeight: 'calc(100dvh - 280px)',
        overflowY: 'auto',
        borderRadius: '18px',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="font-display" style={{ fontSize: '0.92rem', color: '#ffd166', fontWeight: 700 }}>
          📐 {language === 'en' ? 'Architectural Blueprint' : 'वास्तुकला नक्सा'}
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#d4bea4',
            cursor: 'pointer',
            display: 'flex',
          }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Layered Elevation Blueprint (top-down visually, matching temple silhouette) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {stages.map((st) => {
          const parts = monument.parts.filter((p) => p.stage === st.num);
          if (parts.length === 0) return null;
          const isCurrent = activeStage === st.num;
          const done = parts.every((p) => placedPartIds.includes(p.id));
          return (
            <div
              key={st.num}
              style={{
                padding: '7px 9px',
                borderRadius: '10px',
                background: done
                  ? 'rgba(30, 72, 42, 0.55)'
                  : isCurrent
                  ? 'rgba(184, 74, 45, 0.34)'
                  : 'rgba(20, 11, 7, 0.45)',
                border: isCurrent
                  ? '1.5px solid #ffd166'
                  : '1px solid rgba(212,161,74,0.28)',
              }}
            >
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: done ? '#86efac' : isCurrent ? '#ffd166' : '#bfa68d', marginBottom: '3px' }}>
                {done ? '✓ ' : ''}
                {st.label[language]}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {parts.map((p) => {
                  const placed = placedPartIds.includes(p.id);
                  return (
                    <div key={p.id} style={{ fontSize: '0.66rem', color: placed ? '#a7f3d0' : '#e6d3bd', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{p.order}. {p.name[language]}</span>
                      <span>{placed ? '✓' : p.material}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Challenge Objectives */}
      <div
        style={{
          padding: '8px 10px',
          borderRadius: '10px',
          background: 'rgba(229, 179, 82, 0.1)',
          border: '1px solid rgba(212,161,74,0.32)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#ffd166', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Award size={12} /> {language === 'en' ? 'Mastery Challenges' : 'उत्कृष्टता चुनौती'}
        </div>
        <div style={{ fontSize: '0.66rem', color: allInspected ? '#86efac' : '#d4bea4' }}>
          <CheckCircle2 size={10} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          {language === 'en' ? 'Inspect all damage points' : 'सबै क्षतिग्रस्त स्थान जाँच गर्नुहोस्'}
        </div>
        <div style={{ fontSize: '0.66rem', color: mistakes === 0 ? '#86efac' : '#fca5a5' }}>
          <CheckCircle2 size={10} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          {language === 'en' ? 'Zero placement mistakes' : 'कुनै गल्ती बिना निर्माण'}
        </div>
        <div style={{ fontSize: '0.66rem', color: hintsUsed === 0 ? '#86efac' : '#d4bea4' }}>
          <CheckCircle2 size={10} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          {language === 'en' ? 'Complete without hints' : 'संकेत बिना पूरा गर्नुहोस्'}
        </div>
      </div>
    </div>
  );
};
