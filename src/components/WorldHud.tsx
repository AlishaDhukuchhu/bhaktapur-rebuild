import React, { useState } from 'react';
import {
  Map as MapIcon,
  Hammer,
  Landmark,
  BookOpen,
  ScrollText,
  Settings,
  Volume2,
  VolumeX,
  Sun,
  Crosshair,
  Camera,
  Plus,
  Minus,
  Lock,
  CheckCircle2,
  Globe,
  RotateCcw,
  Home,
  HelpCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { ACHIEVEMENTS, MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { t } from '../data/i18n';
import { BhaktapurMapModal } from './BhaktapurMapModal';
import { BHAKTAPUR_WARDS } from '../three/BhaktapurWorld';

export const WorldHud: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const progress = useGameStore((s) => s.progress);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const totalScore = useGameStore((s) => s.totalScore);
  const achievements = useGameStore((s) => s.achievements);
  const musicMuted = useGameStore((s) => s.musicMuted);
  const sfxMuted = useGameStore((s) => s.sfxMuted);
  const activeDistrict = useGameStore((s) => s.activeDistrict);
  const photoMode = useGameStore((s) => s.photoMode);
  const questDismissed = useGameStore((s) => s.questDismissed);

  const setScreen = useGameStore((s) => s.setScreen);
  const openMonument = useGameStore((s) => s.openMonument);
  const toggleLanguage = useGameStore((s) => s.toggleLanguage);
  const toggleMusic = useGameStore((s) => s.toggleMusic);
  const toggleSfx = useGameStore((s) => s.toggleSfx);
  const focusDistrict = useGameStore((s) => s.focusDistrict);
  const adjustZoom = useGameStore((s) => s.adjustZoom);
  const togglePhotoMode = useGameStore((s) => s.togglePhotoMode);
  const dismissQuest = useGameStore((s) => s.dismissQuest);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);

  const [showMap, setShowMap] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const text = t(language);

  const completedCount = MONUMENT_ORDER.filter((id) => progress[id].completed).length;
  const totalPlacedParts = MONUMENT_ORDER.reduce((acc, id) => acc + progress[id].placedPartIds.length, 0);
  const totalAllParts = MONUMENT_ORDER.reduce((acc, id) => acc + MONUMENTS[id].parts.length, 0);
  const totalStars = MONUMENT_ORDER.reduce((acc, id) => acc + progress[id].stars, 0);
  const playerLevel = Math.min(6, completedCount + 1);

  const readyToRestore = MONUMENT_ORDER.filter(
    (id) => unlockedMonuments.includes(id) && !progress[id].completed
  );
  const nextActiveMonumentId = readyToRestore[0] ?? 'nyatapola';
  const nextMonument = MONUMENTS[nextActiveMonumentId];

  const wardTabs = [
    { id: 'overview' as const, label: { en: 'All Wards', ne: 'सबै वडा' } },
    ...BHAKTAPUR_WARDS.map((w) => ({ id: w.id, label: w.shortLabel })),
  ];

  // Clean Photo Mode toggle
  if (photoMode) {
    return (
      <div style={{ position: 'fixed', right: '18px', bottom: '18px', zIndex: 30 }}>
        <button className="circle-wood-btn" onClick={togglePhotoMode} title="Exit Photo View">
          <Camera size={19} />
        </button>
      </div>
    );
  }

  return (
    <>
      {/* TOP-CENTER: Reference-style Carved Wood Resource Bar + District Tabs */}
      <div
        style={{
          position: 'fixed',
          top: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 28,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          width: 'min(760px, calc(100vw - 24px))',
          pointerEvents: 'none',
        }}
      >
        {/* Row 1: Level, Citizen/Parts Progress, Gold Points, Stars, Settings */}
        <div
          className="wood-panel"
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '6px 12px',
            borderRadius: '999px',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {/* Golden Level Medallion */}
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 30%, #ffe699, #c98f28)',
              border: '2px solid #fff0c2',
              color: '#3a1e0d',
              fontWeight: 800,
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
            }}
            title={`${text.level} ${playerLevel}`}
          >
            {playerLevel}
          </div>

          {/* Artisans / Monuments Restored Progress */}
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: '86px' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#ffdf8e' }}>
              👷 {completedCount}/{MONUMENT_ORDER.length} {language === 'en' ? 'Sites' : 'सम्पदा'}
            </div>
            <div
              style={{
                width: '86px',
                height: '6px',
                borderRadius: '99px',
                background: 'rgba(0,0,0,0.45)',
                border: '1px solid rgba(212,161,74,0.4)',
                overflow: 'hidden',
                marginTop: '2px',
              }}
            >
              <div
                style={{
                  width: `${Math.round((completedCount / MONUMENT_ORDER.length) * 100)}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #e07a38, #ffd166)',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>

          {/* Resource Pill 1: Heritage Points */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '999px',
              background: 'rgba(20, 10, 5, 0.55)',
              border: '1px solid rgba(212, 161, 74, 0.35)',
              fontSize: '0.84rem',
              fontWeight: 700,
            }}
          >
            <span>🪙</span>
            <span>{totalScore}</span>
          </div>

          {/* Resource Pill 2: Stars */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '999px',
              background: 'rgba(20, 10, 5, 0.55)',
              border: '1px solid rgba(212, 161, 74, 0.35)',
              fontSize: '0.84rem',
              fontWeight: 700,
            }}
          >
            <span>⭐</span>
            <span>{totalStars}</span>
          </div>

          {/* Resource Pill 3: Bricks / Parts Restored */}
          <div
            className="hide-mobile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '999px',
              background: 'rgba(20, 10, 5, 0.55)',
              border: '1px solid rgba(212, 161, 74, 0.35)',
              fontSize: '0.84rem',
              fontWeight: 700,
            }}
          >
            <span>🧱</span>
            <span>
              {totalPlacedParts}/{totalAllParts}
            </span>
          </div>

          {/* Settings Gear */}
          <button
            onClick={() => setShowSettings((v) => !v)}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: '1px solid rgba(212,161,74,0.45)',
              background: 'rgba(20,10,5,0.55)',
              color: '#ffdf8e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
            title="Settings"
          >
            <Settings size={17} />
          </button>
        </div>

        {/* Row 2: Sun Time Pill + Audio Mute + Bhaktapur District Camera Tabs */}
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <div
            className="wood-pill hide-mobile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 11px',
              borderRadius: '999px',
              fontSize: '0.76rem',
              fontWeight: 700,
              color: '#ffdf8e',
            }}
          >
            <Sun size={14} color="#ffd166" />
            <span>10:15 AM</span>
          </div>

          <button
            className="wood-pill"
            onClick={() => {
              toggleMusic();
              toggleSfx();
            }}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: musicMuted && sfxMuted ? '#9c8672' : '#ffdf8e',
            }}
            title="Toggle Audio"
          >
            {musicMuted && sfxMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          {wardTabs.map((w) => {
            const isActive = activeDistrict === w.id;
            return (
              <button
                key={w.id}
                onClick={() => focusDistrict(w.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  border: isActive ? '1.5px solid #ffd166' : '1px solid rgba(212,161,74,0.45)',
                  background: isActive
                    ? 'linear-gradient(180deg, #8c4420 0%, #5c2810 100%)'
                    : 'rgba(42, 25, 16, 0.88)',
                  color: isActive ? '#fff7e6' : '#e8d5bc',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.32)',
                }}
              >
                <span>{w.label[language]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* BOTTOM-LEFT: Clean Parchment Dialogue / Quest Box with Hand-Painted Newari Elder Portrait */}
      {!questDismissed && (
        <div
          className="parchment-card animate-fade-in"
          style={{
            position: 'fixed',
            bottom: '18px',
            left: '16px',
            zIndex: 29,
            width: 'min(340px, calc(100vw - 32px))',
            borderRadius: '16px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          {/* Hand-Painted Newari Elder Master Craftsman Portrait */}
          <img
            src="./sprites/elder_portrait.jpg"
            alt="Newari Elder"
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2.5px solid #6e4522',
              boxShadow: '0 4px 10px rgba(45, 22, 8, 0.3)',
              flexShrink: 0,
            }}
          />

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#8f3b18', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>
              {language === 'en' ? 'Master Shilpakar' : 'गुरु शिल्पकार'}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, lineHeight: 1.38, color: '#331c0e' }}>
              {completedCount === MONUMENT_ORDER.length
                ? language === 'en'
                  ? 'Bhaktapur shines again! Explore our restored squares and Heritage Gallery.'
                  : 'भक्तपुर पुनः चम्कियो! हाम्रा पुनर्निर्मित चोक र सम्पदा ग्यालरी हेर्नुहोस्।'
                : language === 'en'
                ? 'Welcome to Bhaktapur! Help restore our historic squares and temples.'
                : 'भक्तपुरमा स्वागत छ! हाम्रा ऐतिहासिक चोक र मन्दिरहरूको पुनर्निर्माणमा सहयोग गर्नुहोस्।'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '7px' }}>
              {completedCount < MONUMENT_ORDER.length && (
                <button
                  onClick={() => openMonument(nextActiveMonumentId)}
                  style={{
                    padding: '4px 11px',
                    borderRadius: '8px',
                    border: '1px solid #6e4522',
                    background: '#a63e20',
                    color: '#fff5e4',
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {language === 'en' ? `Restore ${nextMonument.name.en}` : `${nextMonument.name.ne} सुरु`}
                </button>
              )}
              <button
                onClick={dismissQuest}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#7a5230',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  marginLeft: 'auto',
                }}
              >
                {language === 'en' ? 'Skip' : 'छोड्नुहोस्'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RIGHT SIDE: Vertical Floating Circular Wood-and-Gold Utility Dock */}
      <div
        style={{
          position: 'fixed',
          right: '16px',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 27,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <button
          className="circle-wood-btn"
          onClick={() => focusDistrict('overview')}
          title={language === 'en' ? 'Center Bhaktapur' : 'केन्द्रमा फर्कनुहोस्'}
        >
          <Crosshair size={19} />
        </button>

        <button
          className="circle-wood-btn"
          onClick={() => setShowMap(true)}
          title={language === 'en' ? 'Bhaktapur City Map' : 'भक्तपुर नक्सा'}
          style={{ borderColor: '#ffe082', background: 'linear-gradient(180deg, #8c4420 0%, #4d220e 100%)' }}
        >
          <MapIcon size={19} />
        </button>

        <button
          className="circle-wood-btn"
          onClick={togglePhotoMode}
          title={language === 'en' ? 'Clean Photo View' : 'सफा दृश्य'}
        >
          <Camera size={19} />
        </button>

        <button
          className="circle-wood-btn"
          onClick={() => adjustZoom(-5)}
          title={language === 'en' ? 'Zoom In' : 'नजिक हेर्नुहोस्'}
        >
          <Plus size={19} />
        </button>

        <button
          className="circle-wood-btn"
          onClick={() => adjustZoom(5)}
          title={language === 'en' ? 'Zoom Out' : 'टाढा हेर्नुहोस्'}
        >
          <Minus size={19} />
        </button>

        <button
          className="circle-wood-btn"
          onClick={() => setScreen('gallery')}
          title={text.heritageGallery}
        >
          <Landmark size={19} />
        </button>
      </div>

      {/* BOTTOM-CENTER: Reference-style Compact Wooden Action Dock */}
      <div
        style={{
          position: 'fixed',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 28,
        }}
      >
        <div
          className="wood-panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 10px',
            borderRadius: '18px',
          }}
        >
          <button className="dock-item" onClick={() => setShowOrders(true)}>
            <ScrollText size={20} color="#ffdf8e" />
            <span>{language === 'en' ? 'Sites' : 'सम्पदा'}</span>
            {readyToRestore.length > 0 && <span className="notif-badge">{readyToRestore.length}</span>}
          </button>

          <button className="dock-item" onClick={() => openMonument(nextActiveMonumentId)}>
            <Hammer size={20} color="#ffdf8e" />
            <span>{language === 'en' ? 'Build' : 'निर्माण'}</span>
          </button>

          <button className="dock-item" onClick={() => setShowMap(true)}>
            <MapIcon size={20} color="#ffdf8e" />
            <span>{language === 'en' ? 'Map' : 'नक्सा'}</span>
          </button>

          <button className="dock-item" onClick={() => setScreen('gallery')}>
            <Landmark size={20} color="#ffdf8e" />
            <span>{language === 'en' ? 'Gallery' : 'ग्यालरी'}</span>
          </button>

          <button className="dock-item" onClick={() => setShowJournal(true)}>
            <BookOpen size={20} color="#ffdf8e" />
            <span>{language === 'en' ? 'Journal' : 'डायरी'}</span>
            {achievements.length > 0 && (
              <span className="notif-badge" style={{ background: '#b8761c' }}>
                {achievements.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* INTERACTIVE BHAKTAPUR CITY MAP MODAL */}
      {showMap && <BhaktapurMapModal onClose={() => setShowMap(false)} />}

      {/* SITES / ORDERS CHECKLIST MODAL */}
      {showOrders && (
        <div
          onClick={() => setShowOrders(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 52,
            background: 'rgba(14, 8, 4, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="wood-panel animate-fade-in"
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(560px, 95vw)', maxHeight: '85vh', overflowY: 'auto', borderRadius: '20px', padding: '20px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 className="font-display" style={{ fontSize: '1.25rem', color: '#ffdf8e' }}>
                {language === 'en' ? 'Bhaktapur Restoration Orders' : 'भक्तपुर पुनर्निर्माण सूची'}
              </h2>
              <button className="circle-wood-btn" style={{ width: '34px', height: '34px' }} onClick={() => setShowOrders(false)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {MONUMENT_ORDER.map((id) => {
                const m = MONUMENTS[id];
                const p = progress[id];
                const unlocked = unlockedMonuments.includes(id);
                return (
                  <div
                    key={id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '11px 14px',
                      borderRadius: '13px',
                      background: p.completed
                        ? 'rgba(34, 72, 46, 0.65)'
                        : unlocked
                        ? 'rgba(84, 46, 26, 0.65)'
                        : 'rgba(26, 16, 12, 0.55)',
                      border: '1px solid rgba(212,161,74,0.35)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', color: unlocked ? '#fff5e1' : '#9c8672' }}>
                        {text.level} {m.levelNumber} • {m.name[language]}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#d4bea4' }}>
                        {m.location[language]} — {p.placedPartIds.length}/{m.parts.length} {text.partsPlaced}
                      </div>
                    </div>
                    {p.completed ? (
                      <button
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                        onClick={() => {
                          setShowOrders(false);
                          openMonument(id);
                        }}
                      >
                        <CheckCircle2 size={14} color="#7bf1a8" />
                        <span>{text.completed}</span>
                      </button>
                    ) : unlocked ? (
                      <button
                        className="btn-primary"
                        style={{ padding: '7px 14px', fontSize: '0.8rem' }}
                        onClick={() => {
                          setShowOrders(false);
                          openMonument(id);
                        }}
                      >
                        <Hammer size={14} />
                        <span>{text.rebuildMonument}</span>
                      </button>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#9c8672' }}>
                        <Lock size={13} />
                        {text.locked}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* JOURNAL / ACHIEVEMENTS MODAL */}
      {showJournal && (
        <div
          onClick={() => setShowJournal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 52,
            background: 'rgba(14, 8, 4, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="wood-panel animate-fade-in"
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(540px, 95vw)', maxHeight: '85vh', overflowY: 'auto', borderRadius: '20px', padding: '20px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={19} color="#ffd166" />
                <h2 className="font-display" style={{ fontSize: '1.25rem', color: '#ffdf8e' }}>
                  {text.achievements} ({achievements.length}/{ACHIEVEMENTS.length})
                </h2>
              </div>
              <button className="circle-wood-btn" style={{ width: '34px', height: '34px' }} onClick={() => setShowJournal(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {ACHIEVEMENTS.map((ach) => {
                const earned = achievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '11px 14px',
                      borderRadius: '13px',
                      background: earned ? 'rgba(92, 54, 26, 0.78)' : 'rgba(26, 16, 12, 0.55)',
                      border: earned ? '1px solid #ffd166' : '1px solid rgba(255,255,255,0.1)',
                      opacity: earned ? 1 : 0.62,
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{ach.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: earned ? '#ffdf8e' : '#bfa892' }}>
                        {ach.title[language]}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#d9c4aa' }}>{ach.description[language]}</div>
                    </div>
                    {earned && <CheckCircle2 size={18} color="#7bf1a8" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS POPOVER */}
      {showSettings && (
        <div
          onClick={() => setShowSettings(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 52,
            background: 'rgba(14, 8, 4, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="wood-panel animate-fade-in"
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(360px, 92vw)', borderRadius: '20px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <h3 className="font-display" style={{ fontSize: '1.15rem', color: '#ffdf8e' }}>
                {language === 'en' ? 'Game Settings' : 'खेल सेटिङ'}
              </h3>
              <button className="circle-wood-btn" style={{ width: '32px', height: '32px' }} onClick={() => setShowSettings(false)}>
                <X size={15} />
              </button>
            </div>

            <button className="btn-secondary" onClick={toggleLanguage} style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Globe size={16} /> {language === 'en' ? 'Language' : 'भाषा'}
              </span>
              <strong style={{ color: '#ffd166' }}>{text.language}</strong>
            </button>

            <button className="btn-secondary" onClick={toggleMusic} style={{ justifyContent: 'space-between' }}>
              <span>🎵 {text.music}</span>
              <strong style={{ color: musicMuted ? '#a89078' : '#7bf1a8' }}>
                {musicMuted ? 'OFF' : 'ON'}
              </strong>
            </button>

            <button className="btn-secondary" onClick={toggleSfx} style={{ justifyContent: 'space-between' }}>
              <span>🔔 {text.sfx}</span>
              <strong style={{ color: sfxMuted ? '#a89078' : '#7bf1a8' }}>
                {sfxMuted ? 'OFF' : 'ON'}
              </strong>
            </button>

            <button
              className="btn-secondary"
              onClick={() => {
                setShowSettings(false);
                setScreen('tutorial');
              }}
            >
              <HelpCircle size={16} />
              <span>{text.howToPlay}</span>
            </button>

            <button
              className="btn-secondary"
              onClick={() => {
                setShowSettings(false);
                setScreen('welcome');
              }}
            >
              <Home size={16} />
              <span>{text.backToMenu}</span>
            </button>

            <button
              className="btn-secondary"
              style={{ borderColor: 'rgba(224, 82, 82, 0.55)', color: '#ffb4b4' }}
              onClick={() => {
                setShowSettings(false);
                setShowResetConfirm(true);
              }}
            >
              <RotateCcw size={16} />
              <span>{text.resetProgress}</span>
            </button>
          </div>
        </div>
      )}

      {/* RESET CONFIRMATION */}
      {showResetConfirm && (
        <div
          onClick={() => setShowResetConfirm(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 56,
            background: 'rgba(12, 7, 5, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '18px',
          }}
        >
          <div
            className="wood-panel animate-fade-in"
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(400px, 92vw)', borderRadius: '18px', padding: '22px', textAlign: 'center' }}
          >
            <h3 className="font-display" style={{ fontSize: '1.15rem', color: '#ffdf8e', marginBottom: '10px' }}>
              {text.resetProgress}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#d9c2a7', marginBottom: '18px', lineHeight: 1.5 }}>
              {text.resetConfirm}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button className="btn-secondary" onClick={() => setShowResetConfirm(false)}>
                {text.cancel}
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  setShowResetConfirm(false);
                  resetAllProgress();
                }}
              >
                {text.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
