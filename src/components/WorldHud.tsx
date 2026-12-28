import React, { useEffect, useState } from 'react';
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
  Sunrise,
  Sunset,
  Moon,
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
  Wrench,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { LEVEL_CONFIGS, QUEST_DEFS, RESOURCE_META, RESOURCE_TYPES } from '../data/gameContent';
import { t } from '../data/i18n';
import { BhaktapurMapModal } from './BhaktapurMapModal';
import { Minimap } from './Minimap';
import { QuestModal } from './QuestModal';
import { BHAKTAPUR_WARDS } from '../three/BhaktapurWorld';
import {
  followPlayerRef,
  pendingInteractRef,
  playerPositionRef,
  touchMoveRef,
  worldModalOpenRef,
} from '../three/worldRefs';

export const WorldHud: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const progress = useGameStore((s) => s.progress);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const resources = useGameStore((s) => s.resources);
  const xp = useGameStore((s) => s.xp);
  const playerLevel = useGameStore((s) => s.playerLevel);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const quests = useGameStore((s) => s.quests);
  const achievements = useGameStore((s) => s.achievements);
  const musicMuted = useGameStore((s) => s.musicMuted);
  const sfxMuted = useGameStore((s) => s.sfxMuted);
  const activeDistrict = useGameStore((s) => s.activeDistrict);
  const photoMode = useGameStore((s) => s.photoMode);
  const questDismissed = useGameStore((s) => s.questDismissed);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const activeMiniGame = useGameStore((s) => s.activeMiniGame);
  const showWorkshopsHub = useGameStore((s) => s.showWorkshopsHub);

  const setScreen = useGameStore((s) => s.setScreen);
  const openMonument = useGameStore((s) => s.openMonument);
  const openNpc = useGameStore((s) => s.openNpc);
  const openWorkshopsHub = useGameStore((s) => s.openWorkshopsHub);
  const cycleTimeOfDay = useGameStore((s) => s.cycleTimeOfDay);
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
  const [journalTab, setJournalTab] = useState<'quests' | 'levels' | 'inventory' | 'achievements' | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(true);

  const text = t(language);

  // Sync modal state so Guardian WASD movement pauses when any overlay modal is open
  useEffect(() => {
    worldModalOpenRef.open = !!(
      showMap ||
      showOrders ||
      journalTab ||
      showSettings ||
      showResetConfirm ||
      activeNpcId ||
      activeMiniGame ||
      showWorkshopsHub
    );
    return () => {
      worldModalOpenRef.open = false;
    };
  }, [showMap, showOrders, journalTab, showSettings, showResetConfirm, activeNpcId, activeMiniGame, showWorkshopsHub]);

  const completedCount = MONUMENT_ORDER.filter((id) => progress[id].completed).length;
  const readyToRestore = MONUMENT_ORDER.filter(
    (id) => unlockedMonuments.includes(id) && !progress[id].completed
  );
  const nextActiveMonumentId = readyToRestore[0] ?? 'nyatapola';
  const nextMonument = MONUMENTS[nextActiveMonumentId];

  const currentLevelCfg = LEVEL_CONFIGS.find((c) => c.level === playerLevel) ?? LEVEL_CONFIGS[0];
  const nextLevelCfg = LEVEL_CONFIGS.find((c) => c.level === playerLevel + 1);
  const xpProgressPct = nextLevelCfg
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((xp - currentLevelCfg.xpRequired) /
              (nextLevelCfg.xpRequired - currentLevelCfg.xpRequired)) *
              100
          )
        )
      )
    : 100;

  const claimableCount = QUEST_DEFS.filter(
    (q) => quests[q.id]?.completed && !quests[q.id]?.claimed
  ).length;

  const activeMainQuest = QUEST_DEFS.find(
    (q) => q.category === 'main' && q.unlockLevel <= playerLevel && !quests[q.id]?.claimed
  );
  const activeSideQuest = QUEST_DEFS.find(
    (q) => q.category === 'side' && q.unlockLevel <= playerLevel && !quests[q.id]?.claimed
  );

  const wardTabs = [
    { id: 'overview' as const, label: { en: 'All Wards', ne: 'सबै वडा' } },
    ...BHAKTAPUR_WARDS.map((w) => ({ id: w.id, label: w.shortLabel })),
  ];

  const TimeIcon =
    timeOfDay === 'morning'
      ? Sunrise
      : timeOfDay === 'afternoon'
      ? Sun
      : timeOfDay === 'sunset'
      ? Sunset
      : Moon;

  const timeLabel =
    timeOfDay === 'morning'
      ? text.dayTimeMorning
      : timeOfDay === 'afternoon'
      ? text.dayTimeAfternoon
      : timeOfDay === 'sunset'
      ? text.dayTimeSunset
      : text.dayTimeNight;

  const centerOnGuardian = () => {
    followPlayerRef.enabled = true;
    focusDistrict('overview', [playerPositionRef.x, 1.0, playerPositionRef.z], 20);
  };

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
      {/* TOP-CENTER: Carved Wood Level/XP/Resources Bar + Ward Tabs */}
      <div className="world-top-hud">
        <div
          className="wood-panel"
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            padding: '5px 10px',
            borderRadius: '999px',
            flexWrap: 'nowrap',
            justifyContent: 'center',
            maxWidth: '100%',
            overflowX: 'auto',
          }}
        >
          {/* Golden Level Medallion */}
          <button
            onClick={() => setJournalTab('levels')}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 30%, #ffe699, #c98f28)',
              border: '2px solid #fff0c2',
              color: '#3a1e0d',
              fontWeight: 800,
              fontSize: '0.96rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              cursor: 'pointer',
              flexShrink: 0,
            }}
            title={`${text.level} ${playerLevel}: ${currentLevelCfg.title[language]}`}
          >
            {playerLevel}
          </button>

          {/* Compact XP Progress */}
          <div className="hide-mobile" style={{ display: 'flex', flexDirection: 'column', minWidth: '72px' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#ffdf8e' }}>
              {xp} XP • {completedCount}/6
            </div>
            <div
              style={{
                width: '72px',
                height: '5px',
                borderRadius: '99px',
                background: 'rgba(0,0,0,0.45)',
                border: '1px solid rgba(212,161,74,0.4)',
                overflow: 'hidden',
                marginTop: '2px',
              }}
            >
              <div
                style={{
                  width: `${xpProgressPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #e07a38, #ffd166)',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>

          {/* 5 Collectible Resource Counters */}
          {RESOURCE_TYPES.map((rk) => (
            <button
              key={rk}
              onClick={() => setJournalTab('inventory')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 9px',
                borderRadius: '999px',
                background: 'rgba(20, 10, 5, 0.58)',
                border: '1px solid rgba(212, 161, 74, 0.35)',
                color: rk === 'coins' ? '#ffd166' : '#fff5e1',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
              }}
              title={RESOURCE_META[rk].label[language]}
            >
              <span>{RESOURCE_META[rk].icon}</span>
              <span>{resources[rk]}</span>
            </button>
          ))}

          {/* Settings Gear */}
          <button
            onClick={() => setShowSettings((v) => !v)}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: '1px solid rgba(212,161,74,0.45)',
              background: 'rgba(20,10,5,0.55)',
              color: '#ffdf8e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
            title="Settings"
          >
            <Settings size={16} />
          </button>
        </div>

        {/* Row 2: Live Day/Night Toggle + Audio Mute + Scrollable Ward 1-8 Camera Tabs */}
        <div className="ward-strip">
          <button
            className="wood-pill"
            onClick={cycleTimeOfDay}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: '#ffdf8e',
              cursor: 'pointer',
              flexShrink: 0,
            }}
            title="Cycle Time of Day"
          >
            <TimeIcon size={13} color="#ffd166" />
            <span>{timeLabel}</span>
          </button>

          <button
            className="wood-pill"
            onClick={() => {
              toggleMusic();
              toggleSfx();
            }}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: musicMuted && sfxMuted ? '#9c8672' : '#ffdf8e',
              flexShrink: 0,
            }}
            title="Toggle Audio"
          >
            {musicMuted && sfxMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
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
                  padding: '3px 8px',
                  borderRadius: '999px',
                  border: isActive ? '1.5px solid #ffd166' : '1px solid rgba(212,161,74,0.45)',
                  background: isActive
                    ? 'linear-gradient(180deg, #8c4420 0%, #5c2810 100%)'
                    : 'rgba(42, 25, 16, 0.88)',
                  color: isActive ? '#fff7e6' : '#e8d5bc',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <span>{w.label[language]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TOP-LEFT: Compact Active Quest Tracker */}
      {(activeMainQuest || activeSideQuest) && (
        <div
          className="wood-panel hide-mobile"
          style={{
            position: 'fixed',
            top: '94px',
            left: '14px',
            zIndex: 26,
            width: '216px',
            borderRadius: '14px',
            padding: '8px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <button
            onClick={() => setTrackerOpen((o) => !o)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#ffd166',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              fontSize: '0.72rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            <span>📜 {text.quests}</span>
            {trackerOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          {trackerOpen &&
            [activeMainQuest, activeSideQuest].filter(Boolean).map((q) => {
              const qp = quests[q!.id];
              const pct = qp ? Math.round((qp.progress / q!.goal) * 100) : 0;
              return (
                <button
                  key={q!.id}
                  onClick={() => setJournalTab('quests')}
                  style={{
                    textAlign: 'left',
                    background: qp?.completed ? 'rgba(34, 92, 56, 0.55)' : 'rgba(22, 12, 8, 0.45)',
                    border: qp?.completed ? '1px solid #7bf1a8' : '1px solid rgba(212,161,74,0.28)',
                    borderRadius: '9px',
                    padding: '6px 8px',
                    cursor: 'pointer',
                    color: '#fff5e1',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: qp?.completed ? '#86efac' : '#ffdf8e' }}>
                    {q!.category === 'main' ? '★ ' : '• '}
                    {q!.title[language]}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                    <div style={{ flex: 1, height: '4px', borderRadius: '99px', background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: '#ffd166' }} />
                    </div>
                    <span style={{ fontSize: '0.62rem', color: '#d4bea4' }}>
                      {qp?.completed ? '✓' : `${qp?.progress ?? 0}/${q!.goal}`}
                    </span>
                  </div>
                </button>
              );
            })}
        </div>
      )}

      {/* TOP-RIGHT: Interactive Live Minimap */}
      <div style={{ position: 'fixed', top: '94px', right: '14px', zIndex: 26 }}>
        <Minimap onExpand={() => setShowMap(true)} />
      </div>

      {/* BOTTOM-LEFT: Master Shilpakar Parchment Mentor Card */}
      {!questDismissed && (
        <div className="parchment-card elder-quest-card animate-fade-in">
          <img
            src="./sprites/elder_portrait.jpg"
            alt="Master Shilpakar"
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2.5px solid #6e4522',
              flexShrink: 0,
            }}
          />

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#8f3b18', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {language === 'en' ? 'Master Shilpakar' : 'गुरु शिल्पकार'}
            </div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, lineHeight: 1.32, color: '#331c0e' }}>
              {completedCount === MONUMENT_ORDER.length
                ? language === 'en'
                  ? 'Bhaktapur shines again! Enjoy our living heritage.'
                  : 'भक्तपुर पुनः चम्कियो!'
                : language === 'en'
                ? 'Walk with WASD/Arrows, gather materials, and restore each monument!'
                : 'WASD ले हिँड्नुहोस्, सामग्री संकलन गरी सम्पदा पुनर्निर्माण गर्नुहोस्!'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
              {completedCount < MONUMENT_ORDER.length && (
                <button
                  onClick={() => openMonument(nextActiveMonumentId)}
                  style={{
                    padding: '3px 9px',
                    borderRadius: '7px',
                    border: '1px solid #6e4522',
                    background: '#a63e20',
                    color: '#fff5e4',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {language === 'en' ? `Restore ${nextMonument.name.en}` : `${nextMonument.name.ne} सुरु`}
                </button>
              )}
              <button
                onClick={() => openNpc('shilpakar')}
                style={{
                  padding: '3px 8px',
                  borderRadius: '7px',
                  border: '1px solid #6e4522',
                  background: '#e6d3ad',
                  color: '#4a230e',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {text.talk}
              </button>
              <button
                onClick={dismissQuest}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#7a5230',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  marginLeft: 'auto',
                }}
              >
                {language === 'en' ? 'Hide' : 'लुकाउनुहोस्'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RIGHT SIDE: Vertical Floating Circular Wood-and-Gold Utility Dock */}
      <div className="world-right-dock">
        <button className="circle-wood-btn" onClick={centerOnGuardian} title={text.guardianCenter}>
          <Crosshair size={18} />
        </button>

        <button
          className="circle-wood-btn"
          onClick={() => setShowMap(true)}
          title={text.minimapTitle}
          style={{ borderColor: '#ffe082', background: 'linear-gradient(180deg, #8c4420 0%, #4d220e 100%)' }}
        >
          <MapIcon size={18} />
        </button>

        <button className="circle-wood-btn" onClick={togglePhotoMode} title="Clean Photo View">
          <Camera size={18} />
        </button>

        <button className="circle-wood-btn" onClick={() => adjustZoom(-5)} title="Zoom In">
          <Plus size={18} />
        </button>

        <button className="circle-wood-btn" onClick={() => adjustZoom(5)} title="Zoom Out">
          <Minus size={18} />
        </button>
      </div>

      {/* MOBILE TOUCH D-PAD */}
      <div className="touch-dpad">
        <div />
        <button
          className="dpad-btn"
          onPointerDown={() => { touchMoveRef.y = 1; }}
          onPointerUp={() => { touchMoveRef.y = 0; }}
          onPointerLeave={() => { touchMoveRef.y = 0; }}
        >
          ▲
        </button>
        <div />
        <button
          className="dpad-btn"
          onPointerDown={() => { touchMoveRef.x = -1; }}
          onPointerUp={() => { touchMoveRef.x = 0; }}
          onPointerLeave={() => { touchMoveRef.x = 0; }}
        >
          ◀
        </button>
        <button
          className="dpad-btn"
          style={{ background: '#8c4420', color: '#ffd166' }}
          onClick={() => pendingInteractRef.callback?.()}
        >
          E
        </button>
        <button
          className="dpad-btn"
          onPointerDown={() => { touchMoveRef.x = 1; }}
          onPointerUp={() => { touchMoveRef.x = 0; }}
          onPointerLeave={() => { touchMoveRef.x = 0; }}
        >
          ▶
        </button>
        <div />
        <button
          className="dpad-btn"
          onPointerDown={() => { touchMoveRef.y = -1; }}
          onPointerUp={() => { touchMoveRef.y = 0; }}
          onPointerLeave={() => { touchMoveRef.y = 0; }}
        >
          ▼
        </button>
        <div />
      </div>

      {/* BOTTOM-CENTER: Subtle Controls Hint + Carved Wood Action Dock */}
      <div className="world-bottom-dock" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
        <div
          className="hide-mobile"
          style={{
            padding: '2px 10px',
            borderRadius: '999px',
            background: 'rgba(30, 16, 8, 0.72)',
            color: '#e8d5bc',
            fontSize: '0.68rem',
            fontWeight: 600,
          }}
        >
          {text.walkTip}
        </div>
        <div
          className="wood-panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            padding: '5px 8px',
            borderRadius: '18px',
          }}
        >
          <button className="dock-item" onClick={() => setJournalTab('quests')}>
            <ScrollText size={19} color="#ffdf8e" />
            <span>{text.quests}</span>
            {claimableCount > 0 && <span className="notif-badge">{claimableCount}</span>}
          </button>

          <button className="dock-item" onClick={openWorkshopsHub}>
            <Wrench size={19} color="#ffdf8e" />
            <span>{text.workshops}</span>
          </button>

          <button className="dock-item" onClick={() => openMonument(nextActiveMonumentId)}>
            <Hammer size={19} color="#ffdf8e" />
            <span>{language === 'en' ? 'Build' : 'निर्माण'}</span>
          </button>

          <button className="dock-item" onClick={() => setShowOrders(true)}>
            <MapIcon size={19} color="#ffdf8e" />
            <span>{language === 'en' ? 'Sites' : 'सम्पदा'}</span>
            {readyToRestore.length > 0 && <span className="notif-badge">{readyToRestore.length}</span>}
          </button>

          <button className="dock-item" onClick={() => setScreen('gallery')}>
            <Landmark size={19} color="#ffdf8e" />
            <span>{language === 'en' ? 'Gallery' : 'ग्यालरी'}</span>
          </button>

          <button className="dock-item" onClick={() => setJournalTab('achievements')}>
            <BookOpen size={19} color="#ffdf8e" />
            <span>{language === 'en' ? 'Journal' : 'डायरी'}</span>
            {achievements.length > 0 && (
              <span className="notif-badge" style={{ background: '#b8761c' }}>
                {achievements.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* MODALS */}
      {showMap && <BhaktapurMapModal onClose={() => setShowMap(false)} />}

      {journalTab && (
        <QuestModal initialTab={journalTab} onClose={() => setJournalTab(null)} />
      )}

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
