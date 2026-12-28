import React, { useState } from 'react';
import { ArrowLeft, Eye, Sparkles, Lock, CheckCircle2, Hammer } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { MonumentId } from '../types/game';
import { t } from '../data/i18n';
import { ReconstructionStage } from '../three/ReconstructionStage';
import { TopControls } from './TopControls';

export const HeritageGallery: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const progress = useGameStore((s) => s.progress);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const setScreen = useGameStore((s) => s.setScreen);
  const openMonument = useGameStore((s) => s.openMonument);

  const [selectedId, setSelectedId] = useState<MonumentId>('nyatapola');
  const [inspectMode, setInspectMode] = useState<'after' | 'before'>('after');

  const text = t(language);
  const monument = MONUMENTS[selectedId];
  const prog = progress[selectedId];
  const isUnlocked = unlockedMonuments.includes(selectedId);
  const effectiveMode = prog.completed ? inspectMode : 'before';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 32,
        background: '#1a100c',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 18px',
          borderBottom: '1px solid rgba(229, 179, 82, 0.25)',
          background: 'rgba(26, 16, 12, 0.94)',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn-secondary" onClick={() => setScreen('world')} style={{ padding: '8px 14px' }}>
            <ArrowLeft size={16} />
            <span>{text.backToCity}</span>
          </button>
          <div>
            <h1 className="font-display" style={{ fontSize: '1.2rem', color: '#ffd166' }}>
              {text.heritageGallery}
            </h1>
            <p className="hide-mobile" style={{ fontSize: '0.78rem', color: '#bfa68d' }}>
              {text.gallerySubtitle}
            </p>
          </div>
        </div>
        <TopControls />
      </div>

      {/* Main Split Content */}
      <div className="split-screen-layout" style={{ flex: 1 }}>
        {/* Left: 3D Interactive Inspector */}
        <div className="split-stage-pane">
          <ReconstructionStage
            monument={monument}
            placedPartIds={prog.completed ? monument.parts.map((p) => p.id) : prog.placedPartIds}
            mode={effectiveMode}
            autoRotate
          />

          {/* Before / After Toggle */}
          <div
            className="glass-panel"
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: '5px',
              padding: '5px',
              borderRadius: '12px',
            }}
          >
            <button
              onClick={() => setInspectMode('before')}
              style={{
                padding: '7px 13px',
                borderRadius: '8px',
                border: 'none',
                background: effectiveMode === 'before' ? '#b84a2d' : 'transparent',
                color: effectiveMode === 'before' ? '#fff' : '#d9c2a7',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Eye size={14} />
              <span>{text.beforeView}</span>
            </button>
            <button
              disabled={!prog.completed}
              onClick={() => setInspectMode('after')}
              style={{
                padding: '7px 13px',
                borderRadius: '8px',
                border: 'none',
                background: effectiveMode === 'after' ? '#b84a2d' : 'transparent',
                color: effectiveMode === 'after' ? '#fff' : prog.completed ? '#d9c2a7' : '#6c5a4d',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: prog.completed ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Sparkles size={14} />
              <span>{text.afterView}</span>
            </button>
          </div>
        </div>

        {/* Right: Monument Selector & Heritage Dossier */}
        <div
          className="newari-pattern split-info-pane"
          style={{
            padding: 'clamp(14px, 2.5vw, 22px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Monument Selector Pills */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '8px' }}>
            {MONUMENT_ORDER.map((id) => {
              const m = MONUMENTS[id];
              const p = progress[id];
              const active = id === selectedId;
              const unlocked = unlockedMonuments.includes(id);
              return (
                <button
                  key={id}
                  onClick={() => setSelectedId(id)}
                  style={{
                    padding: '9px 11px',
                    borderRadius: '11px',
                    border: active
                      ? '1.5px solid #ffd166'
                      : '1px solid rgba(229, 179, 82, 0.24)',
                    background: active
                      ? 'rgba(184, 74, 45, 0.34)'
                      : 'rgba(42, 24, 17, 0.72)',
                    color: '#fff3df',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                  }}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {m.name[language]}
                  </span>
                  {p.completed ? (
                    <CheckCircle2 size={14} color="#6ee7a0" />
                  ) : !unlocked ? (
                    <Lock size={13} color="#8f7a68" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Selected Monument Details */}
          <div className="glass-panel" style={{ padding: '18px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
              <div>
                <h2 className="font-display" style={{ fontSize: '1.45rem', color: '#ffd166' }}>
                  {monument.name[language]}
                </h2>
                <div style={{ fontSize: '0.84rem', color: '#d9c2a7' }}>
                  {monument.subtitle[language]}
                </div>
              </div>
              <span className="badge-gold">
                {prog.completed ? text.completed : isUnlocked ? text.unlocked : text.locked}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '8px',
                fontSize: '0.8rem',
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'rgba(22, 12, 8, 0.5)',
              }}
            >
              <div>
                <span style={{ color: '#a89078' }}>{text.locationLabel}: </span>
                <strong>{monument.location[language]}</strong>
              </div>
              <div>
                <span style={{ color: '#a89078' }}>{text.eraLabel}: </span>
                <strong>{monument.era[language]}</strong>
              </div>
              <div>
                <span style={{ color: '#a89078' }}>{text.patronLabel}: </span>
                <strong>{monument.patron[language]}</strong>
              </div>
              <div>
                <span style={{ color: '#a89078' }}>{text.styleLabel}: </span>
                <strong>{monument.style[language]}</strong>
              </div>
            </div>

            <p style={{ fontSize: '0.88rem', color: '#ead8c3', lineHeight: 1.65 }}>
              {monument.history[language]}
            </p>

            <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.82rem', color: '#d4bda3' }}>
              {monument.architecturalHighlights[language].map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                borderRadius: '10px',
                background: 'rgba(229, 179, 82, 0.12)',
                border: '1px solid rgba(212, 161, 74, 0.35)',
                fontSize: '0.8rem',
              }}
            >
              <span style={{ fontSize: '1.4rem' }}>{monument.artifact.icon}</span>
              <div>
                <div style={{ fontWeight: 700, color: '#ffd166' }}>{monument.artifact.name[language]}</div>
                <div style={{ fontSize: '0.74rem', color: '#d9c2a7' }}>{monument.artifact.description[language]}</div>
              </div>
            </div>

            {isUnlocked && (
              <button
                className="btn-primary"
                onClick={() => openMonument(selectedId)}
                style={{ alignSelf: 'flex-start', marginTop: '4px' }}
              >
                <Hammer size={16} />
                <span>{prog.completed ? text.revisitMonument : text.startBuilding}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
