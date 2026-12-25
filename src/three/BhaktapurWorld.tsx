import React, { useEffect, useRef, useState } from 'react';
import { Lock, CheckCircle2, Sparkles } from 'lucide-react';
import { MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { MonumentId } from '../types/game';
import { useGameStore } from '../store/gameStore';

export interface WardPin {
  id: 'ward1' | 'ward2' | 'ward3' | 'ward4' | 'ward5' | 'ward6' | 'ward7' | 'ward8';
  label: { en: string; ne: string };
  shortLabel: { en: string; ne: string };
  x: number;
  y: number;
  zoom: number;
}

/** Authentic West-to-East Bhaktapur Wards 1–8 mapped onto /sprites/bhaktapur_wards_map.jpg */
export const BHAKTAPUR_WARDS: WardPin[] = [
  { id: 'ward1', label: { en: 'Ward 1: Dudhpati', ne: 'वडा १: दूधपाटी' }, shortLabel: { en: 'W1 Dudhpati', ne: 'वडा १' }, x: 15, y: 63, zoom: 1.65 },
  { id: 'ward2', label: { en: 'Ward 2: Byasi', ne: 'वडा २: ब्यासी' }, shortLabel: { en: 'W2 Byasi', ne: 'वडा २' }, x: 17, y: 22, zoom: 1.65 },
  { id: 'ward3', label: { en: 'Ward 3: Durbar Sq.', ne: 'वडा ३: दरबार क्षेत्र' }, shortLabel: { en: 'W3 Durbar', ne: 'वडा ३' }, x: 34, y: 39, zoom: 1.7 },
  { id: 'ward4', label: { en: 'Ward 4: Pottery Sq.', ne: 'वडा ४: कुमाले टोल' }, shortLabel: { en: 'W4 Pottery', ne: 'वडा ४' }, x: 34, y: 82, zoom: 1.75 },
  { id: 'ward5', label: { en: 'Ward 5: Taumadhi Sq.', ne: 'वडा ५: तौमढी चोक' }, shortLabel: { en: 'W5 Taumadhi', ne: 'वडा ५' }, x: 54, y: 52, zoom: 1.65 },
  { id: 'ward6', label: { en: 'Ward 6: Inacho', ne: 'वडा ६: इनाचो' }, shortLabel: { en: 'W6 Inacho', ne: 'वडा ६' }, x: 68, y: 34, zoom: 1.65 },
  { id: 'ward7', label: { en: 'Ward 7: Dattatraya Sq.', ne: 'वडा ७: दत्तात्रेय चोक' }, shortLabel: { en: 'W7 Dattatraya', ne: 'वडा ७' }, x: 79, y: 60, zoom: 1.75 },
  { id: 'ward8', label: { en: 'Ward 8: Chyamasingh', ne: 'वडा ८: च्यामासिंह' }, shortLabel: { en: 'W8 Chyamasingh', ne: 'वडा ८' }, x: 89, y: 74, zoom: 1.7 },
];

/** Pinpoint (x%, y%) coordinates of each monument on /sprites/bhaktapur_wards_map.jpg */
export const MAP_LANDMARK_COORDS: Record<MonumentId, { x: number; y: number }> = {
  nyatapola: { x: 51.5, y: 25 },
  bhairavnath: { x: 57.5, y: 39.5 },
  palace55: { x: 25, y: 30 },
  golden_gate: { x: 36.5, y: 23.5 },
  dattatreya: { x: 79, y: 44 },
  pottery_square: { x: 34, y: 72 },
};

export const BhaktapurWorld: React.FC<{ interactive?: boolean }> = ({ interactive = true }) => {
  const language = useGameStore((s) => s.language);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const progress = useGameStore((s) => s.progress);
  const activeDistrict = useGameStore((s) => s.activeDistrict);
  const cameraDistanceGoal = useGameStore((s) => s.cameraDistanceGoal);
  const openMonument = useGameStore((s) => s.openMonument);
  const focusDistrict = useGameStore((s) => s.focusDistrict);

  const [zoom, setZoom] = useState(1.12);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const pinchRef = useRef<{ active: boolean; startDist: number; startZoom: number }>({
    active: false,
    startDist: 0,
    startZoom: 1.12,
  });

  // Smoothly pan & zoom when Ward 1–8 tabs are clicked
  useEffect(() => {
    if (activeDistrict === 'overview') {
      setZoom(1.06);
      setPan({ x: 0, y: 0 });
      return;
    }
    const ward = BHAKTAPUR_WARDS.find((w) => w.id === activeDistrict);
    if (!ward) return;
    setZoom(ward.zoom);
    const maxShiftX = (ward.zoom - 1) * 48;
    const maxShiftY = (ward.zoom - 1) * 44;
    const tx = Math.max(-maxShiftX, Math.min(maxShiftX, (50 - ward.x) * (ward.zoom * 0.68)));
    const ty = Math.max(-maxShiftY, Math.min(maxShiftY, (50 - ward.y) * (ward.zoom * 0.62)));
    setPan({ x: tx, y: ty });
  }, [activeDistrict]);

  // Respond to +/- zoom buttons in WorldHud
  useEffect(() => {
    if (cameraDistanceGoal == null) return;
    const nextZoom = Math.max(1.0, Math.min(2.3, 2.5 - cameraDistanceGoal * 0.045));
    setZoom(nextZoom);
  }, [cameraDistanceGoal]);

  const handleWheel = (e: React.WheelEvent) => {
    if (!interactive) return;
    e.preventDefault();
    setZoom((z) => Math.max(1.0, Math.min(2.35, z - e.deltaY * 0.0012)));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const dx = ((e.clientX - dragRef.current.startX) / window.innerWidth) * 100;
    const dy = ((e.clientY - dragRef.current.startY) / window.innerHeight) * 100;
    const limit = Math.max(16, (zoom - 1) * 56);
    setPan({
      x: Math.max(-limit, Math.min(limit, dragRef.current.origX + dx)),
      y: Math.max(-limit, Math.min(limit, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!interactive || e.touches.length !== 2) return;
    dragRef.current.active = false;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    pinchRef.current = {
      active: true,
      startDist: Math.hypot(dx, dy),
      startZoom: zoom,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!pinchRef.current.active || e.touches.length !== 2) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.hypot(dx, dy);
    if (pinchRef.current.startDist > 0) {
      const ratio = dist / pinchRef.current.startDist;
      setZoom(Math.max(1.0, Math.min(2.35, pinchRef.current.startZoom * ratio)));
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current.active = false;
  };

  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        overflow: 'hidden',
        background: '#738e49',
        cursor: interactive ? 'grab' : 'default',
        touchAction: 'none',
      }}
    >
      {/* Ultra-Wide 21:9 Panoramic Viewport over Hand-Painted Bhaktapur Wards 1–8 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translate(${pan.x}%, ${pan.y}%) scale(${zoom})`,
          transition: dragRef.current.active || pinchRef.current.active ? 'none' : 'transform 0.58s cubic-bezier(0.22, 1, 0.36, 1)',
          transformOrigin: 'center center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 'max(100vw, 177.78dvh)',
            height: 'max(100dvh, 56.25vw)',
            flexShrink: 0,
          }}
        >
          <img
            src="./sprites/bhaktapur_wards_map.jpg"
            alt="Bhaktapur Wards 1 to 8 Isometric Panorama"
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              filter: 'contrast(1.03) saturate(1.06)',
            }}
          />

          {/* Clean Ward 1–8 Geographic Labels */}
          {interactive &&
            BHAKTAPUR_WARDS.map((ward) => {
              const isSelected = activeDistrict === ward.id;
              return (
                <button
                  key={ward.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    focusDistrict(ward.id);
                  }}
                  style={{
                    position: 'absolute',
                    left: `${ward.x}%`,
                    top: `${ward.y}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 5,
                    padding: '3px 9px',
                    borderRadius: '999px',
                    border: isSelected
                      ? '1.5px solid #ffd166'
                      : '1px solid rgba(110, 69, 34, 0.65)',
                    background: isSelected
                      ? 'rgba(77, 38, 18, 0.92)'
                      : 'rgba(250, 240, 218, 0.86)',
                    color: isSelected ? '#ffdf8e' : '#3d2210',
                    fontSize: '0.67rem',
                    fontWeight: 800,
                    letterSpacing: '0.02em',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 3px 10px rgba(24, 12, 4, 0.28)',
                  }}
                >
                  {ward.label[language]}
                </button>
              );
            })}

          {/* Interactive Floating Rounded Gold "Restore" Badges over Scaffolded Landmarks */}
          {interactive &&
            MONUMENT_ORDER.map((id) => {
              const monument = MONUMENTS[id];
              const prog = progress[id];
              const isUnlocked = unlockedMonuments.includes(id);
              const coord = MAP_LANDMARK_COORDS[id];

              return (
                <div
                  key={id}
                  style={{
                    position: 'absolute',
                    left: `${coord.x}%`,
                    top: `${coord.y}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 9,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isUnlocked) openMonument(id);
                    }}
                    disabled={!isUnlocked}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: prog.completed ? '4px 11px' : '4px 13px',
                      borderRadius: '999px',
                      border: prog.completed
                        ? '2px solid #ffd166'
                        : isUnlocked
                        ? '2px solid #f2c96b'
                        : '1.5px solid rgba(255,255,255,0.35)',
                      background: prog.completed
                        ? 'linear-gradient(180deg, #2b693f 0%, #194226 100%)'
                        : isUnlocked
                        ? 'linear-gradient(180deg, #99491d 0%, #5c260c 100%)'
                        : 'rgba(42, 28, 20, 0.84)',
                      color: isUnlocked ? '#fff8e7' : '#cbb8a3',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      letterSpacing: '0.02em',
                      cursor: isUnlocked ? 'pointer' : 'not-allowed',
                      boxShadow: isUnlocked
                        ? '0 5px 16px rgba(24, 10, 4, 0.52), 0 0 12px rgba(255, 209, 102, 0.32)'
                        : '0 3px 10px rgba(0,0,0,0.38)',
                      whiteSpace: 'nowrap',
                      transition: 'transform 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (isUnlocked) e.currentTarget.style.transform = 'scale(1.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    {prog.completed ? (
                      <>
                        <CheckCircle2 size={13} color="#7bf1a8" />
                        <span>{monument.name[language]}</span>
                      </>
                    ) : isUnlocked ? (
                      <>
                        <Sparkles size={12} color="#ffd166" />
                        <span>{language === 'en' ? 'Restore' : 'पुनर्निर्माण'}</span>
                      </>
                    ) : (
                      <>
                        <Lock size={11} />
                        <span>{monument.name[language]}</span>
                      </>
                    )}
                  </button>

                  {isUnlocked && !prog.completed && (
                    <span
                      style={{
                        padding: '1px 7px',
                        borderRadius: '999px',
                        background: 'rgba(34, 19, 11, 0.85)',
                        border: '1px solid rgba(229, 179, 82, 0.45)',
                        color: '#ffdf8e',
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        pointerEvents: 'none',
                      }}
                    >
                      {monument.name[language]} ({prog.placedPartIds.length}/{monument.parts.length})
                    </span>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
