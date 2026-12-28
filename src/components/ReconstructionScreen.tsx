import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Lightbulb,
  RotateCcw,
  RotateCw,
  Eye,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Box,
  Image as ImageIcon,
  Compass,
  Lock,
  Puzzle,
} from 'lucide-react';
import { computeActiveStage, useGameStore } from '../store/gameStore';
import { MONUMENTS } from '../data/monuments';
import { PART_RESOURCE_COSTS, RESOURCE_META } from '../data/gameContent';
import { PartMaterial, ResourceType } from '../types/game';
import { t } from '../data/i18n';
import { ReconstructionStage } from '../three/ReconstructionStage';
import { TopControls } from './TopControls';
import { PartPreviewThumb } from './PartPreviewThumb';
import { BlueprintPanel } from './BlueprintPanel';
import { UniquePuzzleOverlay } from './UniquePuzzleOverlay';

const MATERIAL_LABEL: Record<PartMaterial, { en: string; ne: string; color: string }> = {
  stone: { en: 'Stone', ne: 'ढुङ्गा', color: '#a89f95' },
  brick: { en: 'Dachi Brick', ne: 'दची इँटा', color: '#d96b43' },
  wood: { en: 'Sal Wood', ne: 'साल काठ', color: '#b57b4a' },
  terracotta: { en: 'Terracotta', ne: 'झिँगटी', color: '#c95532' },
  gold: { en: 'Gilded Gold', ne: 'सुनौलो', color: '#ffd166' },
  clay: { en: 'Alluvial Clay', ne: 'कालो माटो', color: '#c97a54' },
};

export const ReconstructionScreen: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const activeMonumentId = useGameStore((s) => s.activeMonumentId);
  const progress = useGameStore((s) => s.progress);
  const selectedPartId = useGameStore((s) => s.selectedPartId);
  const hintPartId = useGameStore((s) => s.hintPartId);
  const feedback = useGameStore((s) => s.feedback);
  const viewMode = useGameStore((s) => s.viewMode);
  const partRotation = useGameStore((s) => s.partRotation);
  const stageRenderMode = useGameStore((s) => s.stageRenderMode);
  const cinematicRevealActive = useGameStore((s) => s.cinematicRevealActive);
  const resources = useGameStore((s) => s.resources);
  const inspectedHotspots = useGameStore((s) => s.inspectedHotspots);
  const completedUniquePuzzles = useGameStore((s) => s.completedUniquePuzzles);
  const consecutiveMistakes = useGameStore((s) => s.consecutiveMistakes);
  const lastSnapBurst = useGameStore((s) => s.lastSnapBurst);

  const setScreen = useGameStore((s) => s.setScreen);
  const selectPart = useGameStore((s) => s.selectPart);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const rotatePart = useGameStore((s) => s.rotatePart);
  const setStageRenderMode = useGameStore((s) => s.setStageRenderMode);
  const finishCinematicReveal = useGameStore((s) => s.finishCinematicReveal);
  const buyResource = useGameStore((s) => s.buyResource);
  const attemptPlacePart = useGameStore((s) => s.attemptPlacePart);
  const inspectHotspot = useGameStore((s) => s.inspectHotspot);
  const skipInspection = useGameStore((s) => s.skipInspection);
  const completeUniquePuzzle = useGameStore((s) => s.completeUniquePuzzle);
  const useHint = useGameStore((s) => s.useHint);
  const restartActiveLevel = useGameStore((s) => s.restartActiveLevel);
  const clearFeedback = useGameStore((s) => s.clearFeedback);
  const showInfoFeedback = useGameStore((s) => s.showInfoFeedback);

  const [wrongSlotId, setWrongSlotId] = useState<string | null>(null);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const [showUniquePuzzle, setShowUniquePuzzle] = useState(false);
  const [lastHotspotNote, setLastHotspotNote] = useState<string | null>(null);

  const monument = MONUMENTS[activeMonumentId];
  const prog = progress[activeMonumentId];
  const inspectedIds = inspectedHotspots[activeMonumentId] ?? [];
  const activeStage = computeActiveStage(activeMonumentId, prog.placedPartIds, inspectedIds);
  const uniqueDone = completedUniquePuzzles[activeMonumentId];
  const text = t(language);

  // Keyboard shortcuts Q / E / R for rotating the selected piece
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stageRenderMode !== '3d' || viewMode !== 'build' || cinematicRevealActive || showUniquePuzzle) return;
      if (e.code === 'KeyQ') rotatePart(-90);
      else if (e.code === 'KeyE' || e.code === 'KeyR') rotatePart(90);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rotatePart, stageRenderMode, viewMode, cinematicRevealActive, showUniquePuzzle]);

  // Auto-dismiss feedback & flash wrong slot briefly
  useEffect(() => {
    if (!feedback) return;
    if (feedback.type === 'incorrect' && feedback.slotId) {
      setWrongSlotId(feedback.slotId);
      const t1 = window.setTimeout(() => setWrongSlotId(null), 650);
      const t2 = window.setTimeout(() => clearFeedback(), 3400);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
    const timer = window.setTimeout(() => clearFeedback(), 2800);
    return () => window.clearTimeout(timer);
  }, [feedback, clearFeedback]);

  const handleSelectSlot = (slotId: string) => {
    if (!selectedPartId) {
      selectPart(slotId);
      showInfoFeedback(
        language === 'en'
          ? 'Piece selected! Rotate with Q / E until green, then snap into place.'
          : 'भाग छानियो! हरियो नहुँदासम्म Q / E ले घुमाएर जडान गर्नुहोस्।'
      );
      return;
    }
    attemptPlacePart(selectedPartId, slotId);
  };

  const handleDirectSnap = (partId: string) => {
    attemptPlacePart(partId, partId);
  };

  const handleInspectHotspot = (hotspotId: string) => {
    const hs = monument.inspectionHotspots.find((h) => h.id === hotspotId);
    if (hs) {
      setLastHotspotNote(`${hs.title[language]}: ${hs.note[language]}`);
    }
    inspectHotspot(activeMonumentId, hotspotId);
  };

  const placedCount = prog.placedPartIds.length;
  const totalParts = monument.parts.length;
  const progressPct = Math.round((placedCount / totalParts) * 100);
  const selectedPartObj = selectedPartId
    ? monument.parts.find((p) => p.id === selectedPartId) ?? null
    : null;

  const missingTotalCoins = feedback?.missingResources
    ? (Object.keys(feedback.missingResources) as ResourceType[]).reduce(
        (sum, k) => sum + (feedback.missingResources![k] ?? 0) * RESOURCE_META[k].priceCoins,
        0
      )
    : 0;

  const handleBuyMissing = () => {
    if (!feedback?.missingResources) return;
    let ok = true;
    for (const k of Object.keys(feedback.missingResources) as ResourceType[]) {
      const need = feedback.missingResources[k] ?? 0;
      if (need > 0 && k !== 'coins') {
        if (!buyResource(k, need)) ok = false;
      }
    }
    if (ok) clearFeedback();
  };

  const stageNames: { num: number; label: { en: string; ne: string } }[] = [
    { num: 1, label: { en: 'Inspect', ne: 'निरीक्षण' } },
    { num: 2, label: { en: 'Foundation', ne: 'जग' } },
    { num: 3, label: { en: 'Structure', ne: 'संरचना' } },
    { num: 4, label: { en: 'Roof', ne: 'छाना' } },
    { num: 5, label: { en: 'Crown', ne: 'गजुर' } },
  ];

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#1c100c' }}>
      {/* Immersive 3D Workshop & Exploded Architectural Puzzle Stage */}
      <ReconstructionStage
        monument={monument}
        placedPartIds={prog.placedPartIds}
        mode={viewMode}
        renderMode={stageRenderMode}
        activeStage={activeStage}
        partRotation={partRotation}
        cinematicReveal={cinematicRevealActive}
        selectedPartId={selectedPartId}
        hintPartId={hintPartId}
        wrongSlotId={wrongSlotId}
        inspectedIds={inspectedIds}
        lastSnapBurst={lastSnapBurst}
        onSelectPart={(id) => selectPart(id)}
        onSelectSlot={handleSelectSlot}
        onInspectHotspot={handleInspectHotspot}
        onDirectSnap={handleDirectSnap}
      />

      {/* Minimal Top HUD (hidden during cinematic reveal) */}
      {!cinematicRevealActive && (
        <div className="hud-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className="btn-secondary"
              onClick={() => setScreen('world')}
              style={{ padding: '8px 12px', fontSize: '0.82rem' }}
            >
              <ArrowLeft size={15} />
              <span className="hide-mobile">{text.backToCity}</span>
            </button>

            <div
              className="wood-panel"
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <div>
                <div className="font-display" style={{ fontSize: '0.94rem', color: '#ffd166', fontWeight: 700 }}>
                  {monument.name[language]}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#d4bea4' }}>
                  {placedCount}/{totalParts} • {progressPct}%
                </div>
              </div>
              <div
                style={{
                  width: '62px',
                  height: '6px',
                  borderRadius: '99px',
                  background: 'rgba(255,255,255,0.12)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #c95532, #ffd166)',
                    transition: 'width 0.35s ease',
                  }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <div className="glass-panel hide-mobile" style={{ display: 'flex', borderRadius: '10px', padding: '2px', gap: '2px' }}>
              {(['build', 'before', 'after'] as const).map((m) => {
                const disabled = m === 'after' && !prog.completed;
                const active = viewMode === m;
                return (
                  <button
                    key={m}
                    disabled={disabled}
                    onClick={() => setViewMode(m)}
                    style={{
                      padding: '5px 9px',
                      borderRadius: '7px',
                      border: 'none',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      cursor: disabled ? 'not-allowed' : 'pointer',
                      background: active ? 'rgba(201,85,50,0.9)' : 'transparent',
                      color: active ? '#fff' : disabled ? '#6d5b4e' : '#d9c2a7',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {m !== 'build' && <Eye size={12} />}
                    <span>
                      {m === 'build' ? text.rebuildMonument : m === 'before' ? text.beforeView : text.afterView}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              className="btn-secondary"
              onClick={() => setShowBlueprint((v) => !v)}
              style={{
                padding: '7px 11px',
                fontSize: '0.78rem',
                borderColor: showBlueprint ? '#ffd166' : undefined,
              }}
            >
              <Compass size={14} color="#ffd166" />
              <span className="hide-mobile">{language === 'en' ? 'Blueprint' : 'नक्सा'}</span>
            </button>

            <button
              className="btn-secondary"
              onClick={() => setStageRenderMode(stageRenderMode === '3d' ? 'art' : '3d')}
              style={{ padding: '7px 10px', fontSize: '0.78rem' }}
              title="Toggle 3D / Illustrated View"
            >
              {stageRenderMode === '3d' ? <ImageIcon size={14} /> : <Box size={14} />}
            </button>

            <button
              className="btn-secondary"
              onClick={useHint}
              disabled={viewMode !== 'build' || activeStage === 1}
              style={{ padding: '7px 11px', fontSize: '0.78rem' }}
            >
              <Lightbulb size={14} color="#ffd166" />
              <span className="hide-mobile">{text.hint}</span>
            </button>

            <button className="btn-icon" style={{ width: '34px', height: '34px' }} onClick={restartActiveLevel} title={text.restartLevel}>
              <RotateCcw size={15} />
            </button>

            <TopControls />
          </div>
        </div>
      )}

      {/* 5-Stage Restoration Stepper & Resource Pill Bar */}
      {!cinematicRevealActive && (
        <div
          style={{
            position: 'fixed',
            top: '64px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 24,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            maxWidth: '96vw',
          }}
        >
          <div
            className="wood-pill"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '4px 12px',
              borderRadius: '999px',
              fontSize: '0.7rem',
              fontWeight: 700,
            }}
          >
            {stageNames.map((st, idx) => {
              const done = activeStage > st.num || placedCount >= totalParts;
              const current = activeStage === st.num && placedCount < totalParts;
              return (
                <React.Fragment key={st.num}>
                  <span style={{ color: done ? '#7bf1a8' : current ? '#ffd166' : '#8f7a68' }}>
                    {done ? '✓ ' : `${st.num}. `}
                    {st.label[language]}
                  </span>
                  {idx < stageNames.length - 1 && <span style={{ color: 'rgba(255,255,255,0.2)' }}>›</span>}
                </React.Fragment>
              );
            })}
          </div>

          <div
            className="wood-pill hide-mobile"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '9px',
              padding: '4px 11px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 700,
            }}
          >
            {(['bricks', 'timber', 'clay', 'stone', 'coins'] as ResourceType[]).map((k) => (
              <span key={k}>
                {RESOURCE_META[k].icon} {resources[k]}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Stage 1: Damage Inspection Prompt Card */}
      {!cinematicRevealActive && viewMode === 'build' && activeStage === 1 && (
        <div
          className="parchment-card animate-fade-in"
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 30,
            width: 'min(520px, 94vw)',
            borderRadius: '18px',
            padding: '14px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#6e2d10' }}>
              🔍{' '}
              {language === 'en'
                ? `Stage 1: Inspect Damaged Points (${inspectedIds.length}/${monument.inspectionHotspots.length})`
                : `चरण १: क्षतिग्रस्त स्थान निरीक्षण (${inspectedIds.length}/${monument.inspectionHotspots.length})`}
            </span>
            <button
              onClick={() => skipInspection(activeMonumentId)}
              style={{
                padding: '4px 10px',
                borderRadius: '8px',
                border: '1px solid #6e4522',
                background: '#8f3b18',
                color: '#fff5e4',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {language === 'en' ? 'Skip to Build →' : 'निर्माण सुरु →'}
            </button>
          </div>
          <p style={{ fontSize: '0.82rem', color: '#3b2414', lineHeight: 1.4 }}>
            {lastHotspotNote ??
              (language === 'en'
                ? 'Click the 3 pulsing golden markers on the temple to assess cracks, displaced wood, and roof damage before restoring.'
                : 'पुनर्निर्माण अघि मन्दिरका ३ चम्किला सुनौला चिह्नहरूमा क्लिक गरी क्षति निरीक्षण गर्नुहोस्।')}
          </p>
        </div>
      )}

      {/* Unique Monument Puzzle Callout */}
      {!cinematicRevealActive &&
        viewMode === 'build' &&
        activeStage === monument.uniquePuzzleStage &&
        !uniqueDone && (
          <button
            onClick={() => setShowUniquePuzzle(true)}
            className="animate-pulse-glow"
            style={{
              position: 'fixed',
              top: '104px',
              left: '14px',
              zIndex: 30,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 14px',
              borderRadius: '999px',
              border: '1.5px solid #ffd166',
              background: 'linear-gradient(135deg, #b84a2d, #6e2912)',
              color: '#fff5e1',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 8px 22px rgba(0,0,0,0.45)',
            }}
          >
            <Puzzle size={15} color="#ffd166" />
            <span>
              {language === 'en' ? 'Bonus Master Puzzle (+45 XP)' : 'शिल्प चुनौती (+४५ XP)'}
            </span>
          </button>
        )}

      {/* Feedback Banner */}
      {feedback && !cinematicRevealActive && (
        <div
          key={feedback.timestamp}
          className={feedback.type === 'incorrect' ? 'animate-shake' : 'animate-fade-in'}
          style={{
            position: 'fixed',
            top: '104px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 36,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 15px',
            borderRadius: '999px',
            background:
              feedback.type === 'correct'
                ? 'rgba(34, 92, 56, 0.94)'
                : feedback.type === 'incorrect'
                ? 'rgba(138, 34, 34, 0.94)'
                : 'rgba(125, 86, 20, 0.94)',
            border:
              feedback.type === 'correct'
                ? '1px solid #6ee7a0'
                : feedback.type === 'incorrect'
                ? '1px solid #fca5a5'
                : '1px solid #ffd166',
            color: '#fff',
            fontSize: '0.8rem',
            fontWeight: 600,
            boxShadow: '0 10px 26px rgba(0,0,0,0.45)',
            maxWidth: '92vw',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {feedback.type === 'correct' && <CheckCircle2 size={16} color="#6ee7a0" />}
          {feedback.type === 'incorrect' && <AlertCircle size={16} color="#fca5a5" />}
          {feedback.type === 'hint' && <Sparkles size={16} color="#ffd166" />}
          <span>{feedback.message}</span>
          {feedback.missingResources && missingTotalCoins > 0 && (
            <button
              onClick={handleBuyMissing}
              disabled={resources.coins < missingTotalCoins}
              style={{
                padding: '3px 9px',
                borderRadius: '999px',
                border: '1px solid #ffd166',
                background: resources.coins >= missingTotalCoins ? '#d97706' : '#4a372a',
                color: '#fff',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: resources.coins >= missingTotalCoins ? 'pointer' : 'not-allowed',
              }}
            >
              {text.buyMissing} ({missingTotalCoins} 🪙)
            </button>
          )}
        </div>
      )}

      {/* Optional Gentle Auto-Hint after 2 consecutive mistakes */}
      {!cinematicRevealActive && consecutiveMistakes >= 2 && activeStage >= 2 && !feedback && (
        <button
          onClick={useHint}
          style={{
            position: 'fixed',
            top: '104px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 32,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 14px',
            borderRadius: '999px',
            border: '1.5px solid #ffd166',
            background: 'rgba(64, 38, 16, 0.94)',
            color: '#ffd166',
            fontSize: '0.78rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Lightbulb size={14} />
          <span>{language === 'en' ? 'Need a hand? Highlight next fit' : 'संकेत चाहियो? मिल्ने भाग देखाउनुहोस्'}</span>
        </button>
      )}

      {/* Cinematic Completion Reveal Overlay */}
      {cinematicRevealActive && (
        <div
          className="animate-fade-in"
          style={{
            position: 'fixed',
            bottom: '34px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 42,
            textAlign: 'center',
          }}
        >
          <div className="wood-panel" style={{ padding: '16px 32px', borderRadius: '22px' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ffd166', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              ✨ {monument.artifact.icon} {text.cinematicComplete}
            </div>
            <div className="font-display" style={{ fontSize: 'clamp(1.35rem, 3.2vw, 2rem)', color: '#fff5e1', marginTop: '4px' }}>
              {monument.name[language].toUpperCase()} {language === 'en' ? 'RESTORED' : 'पुनर्निर्मित'}
            </div>
            <button className="btn-primary" style={{ marginTop: '12px', padding: '8px 22px' }} onClick={finishCinematicReveal}>
              {text.continueBtn} →
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Architectural Blueprint Panel */}
      {showBlueprint && !cinematicRevealActive && (
        <BlueprintPanel
          monument={monument}
          placedPartIds={prog.placedPartIds}
          inspectedIds={inspectedIds}
          activeStage={activeStage}
          mistakes={prog.mistakes}
          hintsUsed={prog.hintsUsed}
          onClose={() => setShowBlueprint(false)}
        />
      )}

      {/* Unique Monument Puzzle Modal */}
      {showUniquePuzzle && (
        <UniquePuzzleOverlay
          monument={monument}
          onClose={() => setShowUniquePuzzle(false)}
          onSolved={() => {
            setShowUniquePuzzle(false);
            completeUniquePuzzle(activeMonumentId);
          }}
        />
      )}

      {/* Bottom Architectural Component Inventory Cards (Stages 2-5) */}
      {viewMode === 'build' && !cinematicRevealActive && activeStage >= 2 && (
        <div className="tray-container">
          {/* Selected Piece Rotation & Snap Bar */}
          {selectedPartObj && (
            <div
              className="wood-pill animate-fade-in"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '999px',
                marginBottom: '7px',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#ffdf8e' }}>
                {selectedPartObj.name[language]}
              </span>
              <button
                className="btn-secondary"
                style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                onClick={() => rotatePart(-90)}
              >
                <RotateCcw size={12} /> Q
              </button>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: partRotation === 0 ? '#7bf1a8' : '#ffd166',
                }}
              >
                {partRotation === 0 ? text.aligned : `${partRotation}°`}
              </span>
              <button
                className="btn-secondary"
                style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                onClick={() => rotatePart(90)}
              >
                E <RotateCw size={12} />
              </button>
              <button
                className="btn-primary"
                style={{
                  padding: '5px 12px',
                  fontSize: '0.74rem',
                  background:
                    partRotation === 0
                      ? 'linear-gradient(135deg, #2b8a4e, #1b5e34)'
                      : undefined,
                }}
                onClick={() => attemptPlacePart(selectedPartObj.id, selectedPartObj.id)}
              >
                {language === 'en' ? 'Snap into Place' : 'जडान गर्नुहोस्'}
              </button>
            </div>
          )}

          {/* Horizontally Scrollable Architectural Inventory Strip */}
          <div className="wood-panel" style={{ borderRadius: '18px', padding: '9px 12px' }}>
            <div
              style={{
                display: 'flex',
                gap: '8px',
                overflowX: 'auto',
                paddingBottom: '2px',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {monument.parts.map((part) => {
                const isPlaced = prog.placedPartIds.includes(part.id);
                const isSelected = selectedPartId === part.id;
                const isHinted = hintPartId === part.id;
                const inStage = part.stage === activeStage;
                const futureStage = part.stage > activeStage;
                const mat = MATERIAL_LABEL[part.material];
                const cost = PART_RESOURCE_COSTS[part.id] ?? {};

                return (
                  <button
                    key={part.id}
                    disabled={isPlaced || futureStage}
                    onClick={() => selectPart(part.id)}
                    style={{
                      flex: '0 0 132px',
                      padding: '7px 8px',
                      borderRadius: '12px',
                      border: isPlaced
                        ? '1px solid rgba(110,231,160,0.45)'
                        : isSelected || isHinted
                        ? '2px solid #ffd166'
                        : inStage
                        ? '1.5px solid rgba(212,161,74,0.65)'
                        : '1px solid rgba(255,255,255,0.12)',
                      background: isPlaced
                        ? 'rgba(26,56,36,0.52)'
                        : isSelected || isHinted
                        ? 'linear-gradient(180deg, rgba(184,74,45,0.62), rgba(92,34,18,0.88))'
                        : inStage
                        ? 'linear-gradient(180deg, rgba(64,36,22,0.9), rgba(38,21,12,0.95))'
                        : 'rgba(26,16,12,0.55)',
                      opacity: isPlaced ? 0.62 : futureStage ? 0.45 : 1,
                      transform: isSelected ? 'translateY(-4px)' : 'none',
                      transition: 'transform 0.16s ease, border-color 0.16s ease',
                      cursor: isPlaced || futureStage ? 'default' : 'pointer',
                      textAlign: 'center',
                      color: '#fff5e1',
                      position: 'relative',
                    }}
                  >
                    <div style={{ position: 'absolute', top: '5px', right: '6px' }}>
                      {isPlaced ? (
                        <CheckCircle2 size={13} color="#7bf1a8" />
                      ) : futureStage ? (
                        <Lock size={11} color="#a89078" />
                      ) : null}
                    </div>

                    <PartPreviewThumb kind={part.kind} accent={part.accentColor} />

                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: isPlaced ? '#a7f3d0' : '#ffdf8e',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginTop: '2px',
                      }}
                    >
                      {part.name[language]}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px', marginTop: '3px', fontSize: '0.62rem' }}>
                      <span style={{ color: mat.color, fontWeight: 700 }}>{mat[language]}</span>
                      {!isPlaced &&
                        (Object.keys(cost) as ResourceType[]).map((k) => (
                          <span key={k} style={{ color: resources[k] >= (cost[k] ?? 0) ? '#f2e4cc' : '#fca5a5' }}>
                            {cost[k]}
                            {RESOURCE_META[k].icon}
                          </span>
                        ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
