import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Lightbulb,
  RotateCcw,
  Eye,
  CheckCircle2,
  AlertCircle,
  GripHorizontal,
  Sparkles,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { MONUMENTS } from '../data/monuments';
import { t } from '../data/i18n';
import { ReconstructionStage } from '../three/ReconstructionStage';
import { TopControls } from './TopControls';

export const ReconstructionScreen: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const activeMonumentId = useGameStore((s) => s.activeMonumentId);
  const progress = useGameStore((s) => s.progress);
  const selectedPartId = useGameStore((s) => s.selectedPartId);
  const draggingPartId = useGameStore((s) => s.draggingPartId);
  const hoveredSlotId = useGameStore((s) => s.hoveredSlotId);
  const hintPartId = useGameStore((s) => s.hintPartId);
  const feedback = useGameStore((s) => s.feedback);
  const viewMode = useGameStore((s) => s.viewMode);

  const setScreen = useGameStore((s) => s.setScreen);
  const selectPart = useGameStore((s) => s.selectPart);
  const setDraggingPart = useGameStore((s) => s.setDraggingPart);
  const setHoveredSlot = useGameStore((s) => s.setHoveredSlot);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const attemptPlacePart = useGameStore((s) => s.attemptPlacePart);
  const useHint = useGameStore((s) => s.useHint);
  const restartActiveLevel = useGameStore((s) => s.restartActiveLevel);
  const clearFeedback = useGameStore((s) => s.clearFeedback);
  const showInfoFeedback = useGameStore((s) => s.showInfoFeedback);

  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [wrongSlotId, setWrongSlotId] = useState<string | null>(null);
  const pendingDragRef = useRef<{
    partId: string;
    startX: number;
    startY: number;
    pointerType: string;
    promoted: boolean;
  } | null>(null);

  const monument = MONUMENTS[activeMonumentId];
  const prog = progress[activeMonumentId];
  const text = t(language);

  // Distinguish clean click-to-select from drag-and-drop (and preserve mobile horizontal tray swipe!)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const pending = pendingDragRef.current;
      if (pending && !pending.promoted) {
        const dx = e.clientX - pending.startX;
        const dy = e.clientY - pending.startY;
        const dist = Math.hypot(dx, dy);
        if (dist > 8) {
          // On touch screens, if user swipes horizontally inside the tray, let the tray scroll!
          if (pending.pointerType === 'touch' && Math.abs(dx) > Math.abs(dy) * 1.15) {
            pendingDragRef.current = null;
            return;
          }
          pending.promoted = true;
          setDraggingPart(pending.partId);
          setDragPos({ x: e.clientX, y: e.clientY });
        }
      } else if (pending?.promoted) {
        setDragPos({ x: e.clientX, y: e.clientY });
      }
    };

    const onUp = () => {
      const pending = pendingDragRef.current;
      if (pending && !pending.promoted) {
        // Pure click / tap -> toggle part selection cleanly
        const currentSelected = useGameStore.getState().selectedPartId;
        selectPart(currentSelected === pending.partId ? null : pending.partId);
      }
      pendingDragRef.current = null;
      setDragPos(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [selectPart, setDraggingPart]);

  // Flash wrong slot briefly & auto-dismiss feedback toast
  useEffect(() => {
    if (!feedback) return;
    if (feedback.type === 'incorrect' && feedback.slotId) {
      setWrongSlotId(feedback.slotId);
      const t1 = window.setTimeout(() => setWrongSlotId(null), 650);
      const t2 = window.setTimeout(() => clearFeedback(), 3200);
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
      showInfoFeedback(text.selectPartFirst);
      return;
    }
    attemptPlacePart(selectedPartId, slotId);
  };

  const handleDropOnSlot = (partId: string, slotId: string) => {
    attemptPlacePart(partId, slotId);
  };

  const remainingParts = monument.parts.filter((p) => !prog.placedPartIds.includes(p.id));
  const draggedPart = draggingPartId ? monument.parts.find((p) => p.id === draggingPartId) : null;
  const placedCount = prog.placedPartIds.length;
  const totalParts = monument.parts.length;

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#1c100c' }}>
      {/* Interactive 3D Monument Stage */}
      <ReconstructionStage
        monument={monument}
        placedPartIds={prog.placedPartIds}
        mode={viewMode}
        selectedPartId={selectedPartId}
        draggingPartId={draggingPartId}
        hoveredSlotId={hoveredSlotId}
        hintPartId={hintPartId}
        wrongSlotId={wrongSlotId}
        onSelectSlot={handleSelectSlot}
        onHoverSlot={setHoveredSlot}
        onDropOnSlot={handleDropOnSlot}
        onCancelDrag={() => setDraggingPart(null)}
      />

      {/* Top HUD */}
      <div className="hud-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className="btn-secondary"
            onClick={() => setScreen('world')}
            style={{ padding: '9px 14px' }}
          >
            <ArrowLeft size={16} />
            <span className="hide-mobile">{text.backToCity}</span>
          </button>

          <div
            className="wood-panel"
            style={{
              padding: '8px 16px',
              borderRadius: '999px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div>
              <div className="font-display" style={{ fontSize: '0.98rem', color: '#ffd166', fontWeight: 700 }}>
                {monument.name[language]}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#cbb59c' }}>
                {monument.location[language]} • {placedCount}/{totalParts} {text.partsPlaced}
              </div>
            </div>
            <div
              style={{
                width: '68px',
                height: '6px',
                borderRadius: '99px',
                background: 'rgba(255,255,255,0.12)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.round((placedCount / totalParts) * 100)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #c95532, #ffd166)',
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Before / Build / After View Toggle */}
          <div
            className="glass-panel"
            style={{ display: 'flex', borderRadius: '11px', padding: '3px', gap: '3px' }}
          >
            {(['build', 'before', 'after'] as const).map((m) => {
              const disabled = m === 'after' && !prog.completed;
              const label =
                m === 'build'
                  ? text.rebuildMonument
                  : m === 'before'
                  ? text.beforeView
                  : text.afterView;
              const active = viewMode === m;
              return (
                <button
                  key={m}
                  disabled={disabled}
                  onClick={() => setViewMode(m)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    background: active ? 'rgba(201, 85, 50, 0.9)' : 'transparent',
                    color: active ? '#fff' : disabled ? '#6d5b4e' : '#d9c2a7',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  {m !== 'build' && <Eye size={13} />}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <button
            className="btn-secondary"
            onClick={useHint}
            disabled={viewMode !== 'build' || remainingParts.length === 0}
            style={{ padding: '8px 13px', fontSize: '0.84rem' }}
          >
            <Lightbulb size={15} color="#ffd166" />
            <span>{text.hint}</span>
          </button>

          <button
            className="btn-icon"
            onClick={restartActiveLevel}
            title={text.restartLevel}
          >
            <RotateCcw size={16} />
          </button>

          <TopControls />
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          key={feedback.timestamp}
          className={feedback.type === 'incorrect' ? 'animate-shake' : 'animate-fade-in'}
          style={{
            position: 'fixed',
            top: '76px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 35,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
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
            fontSize: '0.88rem',
            fontWeight: 600,
            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
            maxWidth: '90vw',
            textAlign: 'center',
          }}
        >
          {feedback.type === 'correct' && <CheckCircle2 size={17} color="#6ee7a0" />}
          {feedback.type === 'incorrect' && <AlertCircle size={17} color="#fca5a5" />}
          {feedback.type === 'hint' && <Sparkles size={17} color="#ffd166" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Bottom Interactive Component Tray */}
      {viewMode === 'build' && (
        <div className="tray-container">
          <div
            className="wood-panel"
            style={{
              borderRadius: '20px',
              padding: '12px 14px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px',
                gap: '10px',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: selectedPartId ? '#ffd166' : '#d9c2a7', fontWeight: 600 }}>
                {remainingParts.length === 0
                  ? text.allPartsPlaced
                  : selectedPartId
                  ? text.clickSlotPrompt
                  : text.dragOrClickTip}
              </div>
              <div className="hide-mobile" style={{ fontSize: '0.75rem', color: '#a89078' }}>
                {text.reconstructControls}
              </div>
            </div>

            <div className="reconstruct-tray-grid">
              {monument.parts.map((part) => {
                const isPlaced = prog.placedPartIds.includes(part.id);
                const isSelected = selectedPartId === part.id;
                const isHinted = hintPartId === part.id;

                return (
                  <div
                    key={part.id}
                    className="reconstruct-part-card"
                    onPointerDown={(e) => {
                      if (isPlaced) return;
                      pendingDragRef.current = {
                        partId: part.id,
                        startX: e.clientX,
                        startY: e.clientY,
                        pointerType: e.pointerType,
                        promoted: false,
                      };
                    }}
                    style={{
                      border: isPlaced
                        ? '1px solid rgba(76, 175, 114, 0.45)'
                        : isHinted
                        ? '1.5px solid #ffd166'
                        : isSelected
                        ? '1.5px solid #ffd166'
                        : '1px solid rgba(229, 179, 82, 0.3)',
                      background: isPlaced
                        ? 'rgba(30, 56, 38, 0.45)'
                        : isSelected || isHinted
                        ? 'rgba(184, 74, 45, 0.36)'
                        : 'rgba(48, 28, 19, 0.84)',
                      opacity: isPlaced ? 0.55 : 1,
                      cursor: isPlaced ? 'default' : 'grab',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '4px',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-block',
                          width: '10px',
                          height: '10px',
                          borderRadius: '3px',
                          background: part.accentColor,
                          boxShadow: '0 0 8px rgba(229,179,82,0.35)',
                        }}
                      />
                      {isPlaced ? (
                        <CheckCircle2 size={14} color="#6ee7a0" />
                      ) : (
                        <GripHorizontal size={14} color="#bfa68d" />
                      )}
                    </div>

                    <div
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: isPlaced ? '#9ddbb2' : '#fff3df',
                        lineHeight: 1.25,
                      }}
                    >
                      {part.name[language]}
                    </div>
                    <div
                      className="hide-mobile"
                      style={{
                        fontSize: '0.72rem',
                        color: '#bfa68d',
                        marginTop: '3px',
                        lineHeight: 1.3,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {part.description[language]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Floating Drag Ghost following cursor/touch */}
      {draggedPart && dragPos && (
        <div
          style={{
            position: 'fixed',
            left: dragPos.x,
            top: dragPos.y,
            transform: 'translate(-50%, -120%)',
            zIndex: 60,
            pointerEvents: 'none',
            padding: '8px 14px',
            borderRadius: '12px',
            background: 'rgba(184, 74, 45, 0.95)',
            border: '1.5px solid #ffd166',
            color: '#fff',
            fontSize: '0.84rem',
            fontWeight: 700,
            boxShadow: '0 12px 30px rgba(0,0,0,0.55)',
            whiteSpace: 'nowrap',
          }}
        >
          ✦ {draggedPart.name[language]}
        </div>
      )}
    </div>
  );
};
