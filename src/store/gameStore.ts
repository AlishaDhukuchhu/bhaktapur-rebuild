import { create } from 'zustand';
import {
  Language,
  LevelProgress,
  MiniGameId,
  MonumentId,
  NpcId,
  PartRotation,
  PlacementFeedback,
  QuestObjectiveType,
  QuestProgress,
  ResourceBag,
  ResourceType,
  RestorationStageNum,
  RewardToast,
  Screen,
  TimeOfDay,
} from '../types/game';
import { ACHIEVEMENTS, MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import {
  computeLevelFromXp,
  LEVEL_CONFIGS,
  MINIGAME_DEFS,
  MONUMENT_XP_REWARDS,
  PART_INITIAL_ROTATIONS,
  PART_RESOURCE_COSTS,
  QUEST_DEFS,
  RESOURCE_META,
  STARTER_RESOURCES,
  WORLD_RESOURCE_NODES,
} from '../data/gameContent';
import { audioEngine } from '../utils/audio';

const STORAGE_KEY_V2 = 'bhaktapur_heritage_save_v2';
const STORAGE_KEY_V1 = 'bhaktapur_heritage_save_v1';

interface SavedDataV2 {
  language: Language;
  musicMuted: boolean;
  sfxMuted: boolean;
  unlockedMonuments: MonumentId[];
  progress: Record<MonumentId, LevelProgress>;
  totalScore: number;
  achievements: string[];
  hasSeenTutorial: boolean;
  resources: ResourceBag;
  xp: number;
  playerLevel: number;
  timeOfDay: TimeOfDay;
  quests: Record<string, QuestProgress>;
  completedMiniGames: MiniGameId[];
  inspectedHotspots: Record<MonumentId, string[]>;
  completedUniquePuzzles: Record<MonumentId, boolean>;
  unlockedArtifacts: string[];
  architecturalMasteryXp: number;
}

function createEmptyHotspots(): Record<MonumentId, string[]> {
  return {
    nyatapola: [],
    bhairavnath: [],
    palace55: [],
    dattatreya: [],
    golden_gate: [],
    pottery_square: [],
  };
}

function createEmptyUniquePuzzles(): Record<MonumentId, boolean> {
  return {
    nyatapola: false,
    bhairavnath: false,
    palace55: false,
    dattatreya: false,
    golden_gate: false,
    pottery_square: false,
  };
}

function createInitialProgress(): Record<MonumentId, LevelProgress> {
  const map = {} as Record<MonumentId, LevelProgress>;
  for (const id of MONUMENT_ORDER) {
    map[id] = {
      completed: false,
      placedPartIds: [],
      mistakes: 0,
      hintsUsed: 0,
      bestScore: 0,
      stars: 0,
    };
  }
  return map;
}

function createInitialQuests(): Record<string, QuestProgress> {
  const map: Record<string, QuestProgress> = {};
  for (const q of QUEST_DEFS) {
    map[q.id] = {
      accepted: q.unlockLevel <= 1,
      progress: 0,
      completed: false,
      claimed: false,
    };
  }
  return map;
}

function loadSavedData(): Partial<SavedDataV2> {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      return JSON.parse(rawV2) as Partial<SavedDataV2>;
    }
    const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as Partial<SavedDataV2>;
      // Grant XP based on previously completed monuments so migrating players aren't reset
      let migratedXp = 0;
      if (v1.progress) {
        for (const id of MONUMENT_ORDER) {
          if (v1.progress[id]?.completed) {
            migratedXp += MONUMENT_XP_REWARDS[id].xp;
          }
        }
      }
      return {
        ...v1,
        resources: { ...STARTER_RESOURCES },
        xp: migratedXp,
        playerLevel: computeLevelFromXp(migratedXp),
        timeOfDay: 'afternoon',
        quests: createInitialQuests(),
        completedMiniGames: [],
      };
    }
    return {};
  } catch {
    return {};
  }
}

function persistData(data: SavedDataV2) {
  try {
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(data));
  } catch {
    // ignore storage quota issues
  }
}

let toastCounter = 1;
let revealTimeoutId: number | null = null;

interface GameState {
  screen: Screen;
  language: Language;
  musicMuted: boolean;
  sfxMuted: boolean;
  hasSeenTutorial: boolean;

  unlockedMonuments: MonumentId[];
  progress: Record<MonumentId, LevelProgress>;
  totalScore: number;
  achievements: string[];
  newlyUnlockedAchievements: string[];

  // New adventure & progression state
  resources: ResourceBag;
  xp: number;
  playerLevel: number;
  timeOfDay: TimeOfDay;
  collectedNodeTimestamps: Record<string, number>;
  quests: Record<string, QuestProgress>;
  completedMiniGames: MiniGameId[];
  inspectedHotspots: Record<MonumentId, string[]>;
  completedUniquePuzzles: Record<MonumentId, boolean>;
  unlockedArtifacts: string[];
  consecutiveMistakes: number;
  architecturalMasteryXp: number;
  lastSnapBurst: { pos: [number, number, number]; seq: number } | null;
  activeNpcId: NpcId | null;
  activeMiniGame: MiniGameId | null;
  showWorkshopsHub: boolean;
  rewardToasts: RewardToast[];

  // Reconstruction state
  activeMonumentId: MonumentId;
  selectedPartId: string | null;
  draggingPartId: string | null;
  hoveredSlotId: string | null;
  hintPartId: string | null;
  feedback: PlacementFeedback | null;
  viewMode: 'build' | 'before' | 'after';
  partRotation: PartRotation;
  stageRenderMode: '3d' | 'art';
  cinematicRevealActive: boolean;
  lastLevelScore: number;
  lastLevelStars: number;
  lastXpEarned: number;
  lastCoinsEarned: number;

  // World & Camera state
  activeDistrict:
    | 'overview'
    | 'ward1'
    | 'ward2'
    | 'ward3'
    | 'ward4'
    | 'ward5'
    | 'ward6'
    | 'ward7'
    | 'ward8';
  cameraTargetGoal: [number, number, number] | null;
  cameraDistanceGoal: number | null;
  cameraActionSeq: number;
  photoMode: boolean;
  questDismissed: boolean;

  // Actions
  setScreen: (screen: Screen) => void;
  toggleLanguage: () => void;
  toggleMusic: () => void;
  toggleSfx: () => void;
  markTutorialSeen: () => void;

  // World / Adventure Actions
  setTimeOfDay: (tod: TimeOfDay) => void;
  cycleTimeOfDay: () => void;
  collectWorldNode: (nodeId: string) => boolean;
  buyResource: (resource: Exclude<ResourceType, 'coins'>, qty?: number) => boolean;
  addResources: (bundle: Partial<ResourceBag>, silent?: boolean) => void;
  addXp: (amount: number) => void;
  recordQuestEvent: (type: QuestObjectiveType, targetId?: string, amount?: number) => void;
  claimQuest: (questId: string) => void;
  openNpc: (id: NpcId) => void;
  closeNpc: () => void;
  openMiniGame: (id: MiniGameId) => void;
  closeMiniGame: () => void;
  openWorkshopsHub: () => void;
  closeWorkshopsHub: () => void;
  completeMiniGame: (
    id: MiniGameId,
    score: number,
    stars: number,
    bonusResources: Partial<ResourceBag>
  ) => void;
  pushRewardToast: (toast: Omit<RewardToast, 'id' | 'timestamp'>) => void;
  dismissRewardToast: (id: string) => void;

  // Reconstruction Actions
  openMonument: (id: MonumentId) => void;
  selectPart: (partId: string | null) => void;
  setDraggingPart: (partId: string | null) => void;
  setHoveredSlot: (slotId: string | null) => void;
  setViewMode: (mode: 'build' | 'before' | 'after') => void;
  rotatePart: (delta: 90 | -90) => void;
  setStageRenderMode: (mode: '3d' | 'art') => void;
  finishCinematicReveal: () => void;
  inspectHotspot: (monumentId: MonumentId, hotspotId: string) => void;
  skipInspection: (monumentId: MonumentId) => void;
  completeUniquePuzzle: (monumentId: MonumentId) => void;
  attemptPlacePart: (partId: string, targetSlotId: string) => boolean;
  useHint: () => void;
  restartActiveLevel: () => void;
  resetAllProgress: () => void;
  clearFeedback: () => void;
  showInfoFeedback: (message: string) => void;
  focusDistrict: (
    district:
      | 'overview'
      | 'ward1'
      | 'ward2'
      | 'ward3'
      | 'ward4'
      | 'ward5'
      | 'ward6'
      | 'ward7'
      | 'ward8',
    target?: [number, number, number],
    distance?: number
  ) => void;
  adjustZoom: (delta: number) => void;
  togglePhotoMode: () => void;
  dismissQuest: () => void;
  showQuestCard: () => void;
}

const saved = loadSavedData();
const initialProgress = {
  ...createInitialProgress(),
  ...(saved.progress ?? {}),
};
const initialQuests: Record<string, QuestProgress> = {
  ...createInitialQuests(),
  ...(saved.quests ?? {}),
};
// Ensure quests matching already completed monuments reflect completion
for (const q of QUEST_DEFS) {
  if (q.objectiveType === 'restore_monument' && q.targetId) {
    const mid = q.targetId as MonumentId;
    if (initialProgress[mid]?.completed && initialQuests[q.id]) {
      initialQuests[q.id] = {
        ...initialQuests[q.id],
        accepted: true,
        progress: q.goal,
        completed: true,
      };
    }
  }
}

const initialUnlocked: MonumentId[] =
  saved.unlockedMonuments && saved.unlockedMonuments.length > 0
    ? saved.unlockedMonuments
    : ['nyatapola'];

const initialResources: ResourceBag = {
  ...STARTER_RESOURCES,
  ...(saved.resources ?? {}),
};

const initialXp = saved.xp ?? 0;
const initialLevel = saved.playerLevel ?? computeLevelFromXp(initialXp);
const initialTimeOfDay: TimeOfDay = saved.timeOfDay ?? 'afternoon';

const TIME_ORDER: TimeOfDay[] = ['morning', 'afternoon', 'sunset', 'night'];

export function computeActiveStage(
  monumentId: MonumentId,
  placedPartIds: string[],
  inspectedIds: string[]
): RestorationStageNum {
  const m = MONUMENTS[monumentId];
  if (!m) return 2;
  // If any piece is already placed, skip inspection stage automatically
  if (placedPartIds.length === 0 && inspectedIds.length < m.inspectionHotspots.length) {
    return 1;
  }
  for (const st of [2, 3, 4, 5] as const) {
    const stageParts = m.parts.filter((p) => p.stage === st);
    if (stageParts.some((p) => !placedPartIds.includes(p.id))) {
      return st;
    }
  }
  return 5;
}

export const useGameStore = create<GameState>((set, get) => {
  const saveSnapshot = () => {
    const s = get();
    persistData({
      language: s.language,
      musicMuted: s.musicMuted,
      sfxMuted: s.sfxMuted,
      unlockedMonuments: s.unlockedMonuments,
      progress: s.progress,
      totalScore: s.totalScore,
      achievements: s.achievements,
      hasSeenTutorial: s.hasSeenTutorial,
      resources: s.resources,
      xp: s.xp,
      playerLevel: s.playerLevel,
      timeOfDay: s.timeOfDay,
      quests: s.quests,
      completedMiniGames: s.completedMiniGames,
      inspectedHotspots: s.inspectedHotspots,
      completedUniquePuzzles: s.completedUniquePuzzles,
      unlockedArtifacts: s.unlockedArtifacts,
      architecturalMasteryXp: s.architecturalMasteryXp,
    });
  };

  const unlockAchievementInternal = (achId: string) => {
    const s = get();
    if (s.achievements.includes(achId)) return false;
    const def = ACHIEVEMENTS.find((a) => a.id === achId);
    set({
      achievements: [...s.achievements, achId],
      newlyUnlockedAchievements: [...s.newlyUnlockedAchievements, achId],
    });
    if (def) {
      get().pushRewardToast({
        kind: 'achievement',
        icon: def.icon,
        title: s.language === 'en' ? `Badge: ${def.title.en}` : `उपलब्धि: ${def.title.ne}`,
        subtitle: def.description[s.language],
      });
    }
    saveSnapshot();
    return true;
  };

  return {
    screen: 'loading',
    language: saved.language ?? 'en',
    musicMuted: saved.musicMuted ?? false,
    sfxMuted: saved.sfxMuted ?? false,
    hasSeenTutorial: saved.hasSeenTutorial ?? false,

    unlockedMonuments: initialUnlocked,
    progress: initialProgress,
    totalScore: saved.totalScore ?? 0,
    achievements: saved.achievements ?? [],
    newlyUnlockedAchievements: [],

    resources: initialResources,
    xp: initialXp,
    playerLevel: initialLevel,
    timeOfDay: initialTimeOfDay,
    collectedNodeTimestamps: {},
    quests: initialQuests,
    completedMiniGames: saved.completedMiniGames ?? [],
    inspectedHotspots: {
      ...createEmptyHotspots(),
      ...(saved.inspectedHotspots ?? {}),
    },
    completedUniquePuzzles: {
      ...createEmptyUniquePuzzles(),
      ...(saved.completedUniquePuzzles ?? {}),
    },
    unlockedArtifacts: saved.unlockedArtifacts ?? [],
    consecutiveMistakes: 0,
    architecturalMasteryXp: saved.architecturalMasteryXp ?? 0,
    lastSnapBurst: null,
    activeNpcId: null,
    activeMiniGame: null,
    showWorkshopsHub: false,
    rewardToasts: [],

    activeMonumentId: 'nyatapola',
    selectedPartId: null,
    draggingPartId: null,
    hoveredSlotId: null,
    hintPartId: null,
    feedback: null,
    viewMode: 'build',
    partRotation: 0,
    stageRenderMode: '3d',
    cinematicRevealActive: false,
    lastLevelScore: 0,
    lastLevelStars: 0,
    lastXpEarned: 0,
    lastCoinsEarned: 0,

    activeDistrict: 'overview',
    cameraTargetGoal: null,
    cameraDistanceGoal: null,
    cameraActionSeq: 0,
    photoMode: false,
    questDismissed: false,

    setScreen: (screen) => {
      if (revealTimeoutId !== null) {
        window.clearTimeout(revealTimeoutId);
        revealTimeoutId = null;
      }
      audioEngine.playClick();
      if (screen !== 'loading' && !get().musicMuted) {
        audioEngine.startMusic();
      }
      set({
        screen,
        feedback: null,
        hintPartId: null,
        selectedPartId: null,
        draggingPartId: null,
        cinematicRevealActive: false,
        activeNpcId: null,
      });
    },

    toggleLanguage: () => {
      audioEngine.playClick();
      set((s) => ({ language: s.language === 'en' ? 'ne' : 'en' }));
      saveSnapshot();
    },

    toggleMusic: () => {
      const next = !get().musicMuted;
      audioEngine.setMusicMuted(next);
      set({ musicMuted: next });
      saveSnapshot();
    },

    toggleSfx: () => {
      const next = !get().sfxMuted;
      audioEngine.setSfxMuted(next);
      set({ sfxMuted: next });
      saveSnapshot();
    },

    markTutorialSeen: () => {
      set({ hasSeenTutorial: true });
      saveSnapshot();
    },

    pushRewardToast: (toast) => {
      const id = `toast_${toastCounter++}`;
      const entry: RewardToast = { ...toast, id, timestamp: Date.now() };
      set((s) => ({
        rewardToasts: [...s.rewardToasts.slice(-4), entry],
      }));
      const ttl = toast.kind === 'levelup' ? 4200 : 2800;
      window.setTimeout(() => {
        get().dismissRewardToast(id);
      }, ttl);
    },

    dismissRewardToast: (id) => {
      set((s) => ({
        rewardToasts: s.rewardToasts.filter((t) => t.id !== id),
      }));
    },

    setTimeOfDay: (tod) => {
      audioEngine.playClick();
      audioEngine.setTimeOfDay(tod);
      set({ timeOfDay: tod });
      if (tod === 'night') {
        get().recordQuestEvent('experience_night');
        unlockAchievementInternal('night_lantern_walker');
      }
      saveSnapshot();
    },

    cycleTimeOfDay: () => {
      const curr = get().timeOfDay;
      const next = TIME_ORDER[(TIME_ORDER.indexOf(curr) + 1) % TIME_ORDER.length];
      get().setTimeOfDay(next);
    },

    addResources: (bundle, silent = false) => {
      set((s) => {
        const next = { ...s.resources };
        for (const key of Object.keys(bundle) as ResourceType[]) {
          next[key] = Math.max(0, next[key] + (bundle[key] ?? 0));
        }
        return { resources: next };
      });
      if (!silent) {
        const lang = get().language;
        const parts: string[] = [];
        for (const key of Object.keys(bundle) as ResourceType[]) {
          const val = bundle[key] ?? 0;
          if (val > 0) parts.push(`+${val} ${RESOURCE_META[key].icon}`);
        }
        if (parts.length > 0) {
          get().pushRewardToast({
            kind: bundle.coins && Object.keys(bundle).length === 1 ? 'coin' : 'resource',
            icon: bundle.coins ? '🪙' : '📦',
            title: parts.join('  '),
            subtitle: lang === 'en' ? 'Added to inventory' : 'सामग्रीमा थपियो',
          });
        }
      }
      saveSnapshot();
    },

    addXp: (amount) => {
      if (amount <= 0) return;
      const s = get();
      const prevLevel = s.playerLevel;
      const nextXp = s.xp + amount;
      const nextLevel = computeLevelFromXp(nextXp);
      const lang = s.language;

      set({ xp: nextXp, playerLevel: nextLevel });

      if (nextLevel > prevLevel) {
        audioEngine.playLevelUp();
        let nextUnlocked = [...get().unlockedMonuments];
        const nextQuests = { ...get().quests };
        const rewardSum: Partial<ResourceBag> = {};

        for (let lv = prevLevel + 1; lv <= nextLevel; lv++) {
          const cfg = LEVEL_CONFIGS.find((c) => c.level === lv);
          if (!cfg) continue;
          if (!nextUnlocked.includes(cfg.unlocksMonumentId)) {
            nextUnlocked.push(cfg.unlocksMonumentId);
          }
          for (const k of Object.keys(cfg.reward) as ResourceType[]) {
            rewardSum[k] = (rewardSum[k] ?? 0) + (cfg.reward[k] ?? 0);
          }
          for (const q of QUEST_DEFS) {
            if (q.unlockLevel <= lv && nextQuests[q.id]) {
              nextQuests[q.id] = { ...nextQuests[q.id], accepted: true };
            }
          }
        }

        set({ unlockedMonuments: nextUnlocked, quests: nextQuests });
        if (Object.keys(rewardSum).length > 0) {
          get().addResources(rewardSum, true);
        }

        const levelCfg = LEVEL_CONFIGS.find((c) => c.level === nextLevel);
        get().pushRewardToast({
          kind: 'levelup',
          icon: '👑',
          title: lang === 'en' ? `Level ${nextLevel}!` : `तह ${nextLevel}!`,
          subtitle: levelCfg
            ? `${levelCfg.title[lang]} — ${levelCfg.unlockSummary[lang]}`
            : undefined,
        });
      }

      saveSnapshot();
    },

    collectWorldNode: (nodeId) => {
      const node = WORLD_RESOURCE_NODES.find((n) => n.id === nodeId);
      if (!node) return false;
      const now = Date.now();
      const last = get().collectedNodeTimestamps[nodeId] ?? 0;
      if (now - last < 45_000) return false;

      if (node.resource === 'coins') {
        audioEngine.playCoin();
      } else {
        audioEngine.playCollect();
      }

      set((s) => ({
        collectedNodeTimestamps: {
          ...s.collectedNodeTimestamps,
          [nodeId]: now,
        },
      }));

      get().addResources({ [node.resource]: node.amount }, false);
      get().addXp(10);
      get().recordQuestEvent('collect_resource', node.resource, 1);
      saveSnapshot();
      return true;
    },

    buyResource: (resource, qty = 2) => {
      const priceEach = RESOURCE_META[resource].priceCoins;
      const totalCost = priceEach * qty;
      const s = get();
      if (s.resources.coins < totalCost) {
        audioEngine.playWrong();
        return false;
      }
      audioEngine.playCoin();
      set({
        resources: {
          ...s.resources,
          coins: s.resources.coins - totalCost,
          [resource]: s.resources[resource] + qty,
        },
      });
      get().pushRewardToast({
        kind: 'resource',
        icon: RESOURCE_META[resource].icon,
        title: `+${qty} ${RESOURCE_META[resource].label[s.language]}`,
        subtitle: `-${totalCost} 🪙`,
      });
      saveSnapshot();
      return true;
    },

    recordQuestEvent: (type, targetId, amount = 1) => {
      const s = get();
      let changed = false;
      const nextQuests = { ...s.quests };
      for (const q of QUEST_DEFS) {
        const qp = nextQuests[q.id];
        if (!qp || qp.completed) continue;
        if (q.objectiveType !== type) continue;
        if (q.targetId && q.targetId !== targetId) continue;

        const nextProg = Math.min(q.goal, qp.progress + amount);
        const nowDone = nextProg >= q.goal;
        nextQuests[q.id] = {
          ...qp,
          accepted: true,
          progress: nextProg,
          completed: nowDone,
        };
        changed = true;

        if (nowDone) {
          get().pushRewardToast({
            kind: 'achievement',
            icon: '📜',
            title:
              s.language === 'en'
                ? `Quest Complete: ${q.title.en}`
                : `अभियान पूरा: ${q.title.ne}`,
            subtitle:
              s.language === 'en'
                ? 'Open Quests to claim your reward!'
                : 'पुरस्कार लिन अभियान खोल्नुहोस्!',
          });
        }
      }
      if (changed) {
        set({ quests: nextQuests });
        saveSnapshot();
      }
    },

    claimQuest: (questId) => {
      const q = QUEST_DEFS.find((d) => d.id === questId);
      const qp = get().quests[questId];
      if (!q || !qp || !qp.completed || qp.claimed) return;

      audioEngine.playLevelUp();
      set((s) => ({
        quests: {
          ...s.quests,
          [questId]: { ...qp, claimed: true },
        },
      }));
      if (Object.keys(q.resourceReward).length > 0) {
        get().addResources(q.resourceReward, false);
      }
      get().addXp(q.xpReward);
      saveSnapshot();
    },

    openNpc: (id) => {
      audioEngine.playClick();
      set({ activeNpcId: id, activeMiniGame: null, showWorkshopsHub: false });
    },

    closeNpc: () => {
      set({ activeNpcId: null });
    },

    openWorkshopsHub: () => {
      audioEngine.playClick();
      set({ showWorkshopsHub: true, activeNpcId: null });
    },

    closeWorkshopsHub: () => {
      set({ showWorkshopsHub: false });
    },

    openMiniGame: (id) => {
      audioEngine.playClick();
      set({ activeMiniGame: id, showWorkshopsHub: false, activeNpcId: null });
    },

    closeMiniGame: () => {
      set({ activeMiniGame: null });
    },

    completeMiniGame: (id, score, stars, bonusResources) => {
      const s = get();
      audioEngine.playStageComplete();
      const firstTime = !s.completedMiniGames.includes(id);
      const nextCompleted = firstTime
        ? [...s.completedMiniGames, id]
        : s.completedMiniGames;

      const xpGain = Math.max(40, 50 + stars * 15 + (firstTime ? 30 : 0));
      set({
        completedMiniGames: nextCompleted,
        totalScore: s.totalScore + Math.round(score / 5),
      });

      get().addResources(bonusResources, false);
      get().addXp(xpGain);
      get().recordQuestEvent('play_minigame', id, 1);

      // Mini-game achievements
      if (id === 'bricklaying') unlockAchievementInternal('brick_blitz');
      if (id === 'chariot') unlockAchievementInternal('chariot_builder');
      if (id === 'woodcarving') unlockAchievementInternal('carving_savant');
      if (id === 'artifacts') unlockAchievementInternal('relic_hunter');
      if (id === 'pottery') unlockAchievementInternal('master_potter');

      const def = MINIGAME_DEFS.find((d) => d.id === id);
      get().pushRewardToast({
        kind: 'xp',
        icon: def?.icon ?? '✨',
        title: `+${xpGain} XP`,
        subtitle: s.language === 'en' ? `${def?.title.en ?? 'Workshop'} Complete` : 'कार्यशाला सम्पन्न',
      });

      saveSnapshot();
    },

    openMonument: (id) => {
      const state = get();
      if (!state.unlockedMonuments.includes(id)) return;
      if (revealTimeoutId !== null) {
        window.clearTimeout(revealTimeoutId);
        revealTimeoutId = null;
      }
      audioEngine.playClick();
      if (!state.musicMuted) {
        audioEngine.startMusic();
      }
      // Sanitize saved placedPartIds to only valid IDs of this monument
      const validIds = new Set(MONUMENTS[id].parts.map((p) => p.id));
      const curProg = state.progress[id];
      const cleanedPlaced = curProg.placedPartIds.filter((pid) => validIds.has(pid));

      set({
        activeMonumentId: id,
        screen: 'reconstruct',
        selectedPartId: null,
        draggingPartId: null,
        hoveredSlotId: null,
        hintPartId: null,
        feedback: null,
        viewMode: 'build',
        partRotation: 0,
        consecutiveMistakes: 0,
        cinematicRevealActive: false,
        newlyUnlockedAchievements: [],
        activeNpcId: null,
        activeMiniGame: null,
        showWorkshopsHub: false,
        progress: {
          ...state.progress,
          [id]: { ...curProg, placedPartIds: cleanedPlaced },
        },
      });
    },

    inspectHotspot: (monumentId, hotspotId) => {
      const s = get();
      const existing = s.inspectedHotspots[monumentId] ?? [];
      if (existing.includes(hotspotId)) return;
      audioEngine.playInspect();
      const updated = [...existing, hotspotId];
      const total = MONUMENTS[monumentId].inspectionHotspots.length;
      set({
        inspectedHotspots: { ...s.inspectedHotspots, [monumentId]: updated },
        architecturalMasteryXp: s.architecturalMasteryXp + 10,
      });
      get().addXp(10);
      if (updated.length >= total) {
        audioEngine.playStageComplete();
        get().pushRewardToast({
          kind: 'stage',
          icon: '🔍',
          title:
            s.language === 'en'
              ? 'Stage 1 Complete: Ready to Repair Foundation!'
              : 'चरण १ पूरा: जग मर्मत सुरु गर्नुहोस्!',
        });
      }
      saveSnapshot();
    },

    skipInspection: (monumentId) => {
      audioEngine.playClick();
      const ids = MONUMENTS[monumentId].inspectionHotspots.map((h) => h.id);
      set((s) => ({
        inspectedHotspots: { ...s.inspectedHotspots, [monumentId]: ids },
      }));
      saveSnapshot();
    },

    completeUniquePuzzle: (monumentId) => {
      const s = get();
      if (s.completedUniquePuzzles[monumentId]) return;
      audioEngine.playStageComplete();
      set({
        completedUniquePuzzles: { ...s.completedUniquePuzzles, [monumentId]: true },
        architecturalMasteryXp: s.architecturalMasteryXp + 45,
      });
      get().addResources({ coins: 25 }, false);
      get().addXp(45);
      get().pushRewardToast({
        kind: 'achievement',
        icon: '🏛️',
        title:
          s.language === 'en'
            ? 'Architectural Puzzle Solved! +45 XP'
            : 'वास्तुकला पजल समाधान! +४५ XP',
      });
      saveSnapshot();
    },

    selectPart: (partId) => {
      audioEngine.playClick();
      const rot: PartRotation = partId ? PART_INITIAL_ROTATIONS[partId] ?? 90 : 0;
      set({ selectedPartId: partId, partRotation: rot });
    },

    setDraggingPart: (partId) => {
      if (partId) {
        const currentSel = get().selectedPartId;
        const rot: PartRotation =
          currentSel === partId
            ? get().partRotation
            : PART_INITIAL_ROTATIONS[partId] ?? 90;
        set({ draggingPartId: partId, selectedPartId: partId, partRotation: rot });
      } else {
        set({ draggingPartId: null });
      }
    },

    setHoveredSlot: (slotId) => set({ hoveredSlotId: slotId }),

    setViewMode: (mode) => {
      audioEngine.playClick();
      set({ viewMode: mode });
    },

    rotatePart: (delta) => {
      if (!get().selectedPartId) return;
      audioEngine.playRotate();
      set((s) => {
        const raw = (s.partRotation + delta + 360) % 360;
        return { partRotation: raw as PartRotation };
      });
    },

    setStageRenderMode: (mode) => {
      audioEngine.playClick();
      set({ stageRenderMode: mode });
    },

    finishCinematicReveal: () => {
      if (revealTimeoutId !== null) {
        window.clearTimeout(revealTimeoutId);
        revealTimeoutId = null;
      }
      audioEngine.playLevelComplete();
      set({ cinematicRevealActive: false, screen: 'complete', viewMode: 'after' });
    },

    attemptPlacePart: (partId, targetSlotId) => {
      const state = get();
      const monument = MONUMENTS[state.activeMonumentId];
      const prog = state.progress[state.activeMonumentId];
      if (!monument || !prog) return false;

      if (prog.placedPartIds.includes(targetSlotId)) return false;

      const part = monument.parts.find((p) => p.id === partId);
      if (!part) return false;

      const lang = state.language;

      // 1. Check slot match
      if (partId !== targetSlotId) {
        audioEngine.playWrong();
        const updatedProg: LevelProgress = {
          ...prog,
          mistakes: prog.mistakes + 1,
        };
        set({
          progress: { ...state.progress, [state.activeMonumentId]: updatedProg },
          consecutiveMistakes: state.consecutiveMistakes + 1,
          feedback: {
            type: 'incorrect',
            message:
              lang === 'en'
                ? 'Incorrect placement! Match the piece silhouette to its glowing ghost outline.'
                : 'गलत स्थान! भागलाई मिल्ने चम्किरहेको नक्सामा राख्नुहोस्।',
            slotId: targetSlotId,
            timestamp: Date.now(),
          },
          draggingPartId: null,
        });
        saveSnapshot();
        return false;
      }

      // 1b. Enforce sequential 5-stage order
      const inspectedIds = state.inspectedHotspots[state.activeMonumentId] ?? [];
      const activeStage = computeActiveStage(state.activeMonumentId, prog.placedPartIds, inspectedIds);
      if (activeStage === 1 || part.stage > activeStage) {
        audioEngine.playWrong();
        set({
          consecutiveMistakes: state.consecutiveMistakes + 1,
          feedback: {
            type: 'incorrect',
            message:
              lang === 'en'
                ? `Complete Stage ${activeStage} first before placing Stage ${part.stage} pieces.`
                : `पहिले चरण ${activeStage} पूरा गर्नुहोस्।`,
            slotId: targetSlotId,
            timestamp: Date.now(),
          },
          draggingPartId: null,
        });
        return false;
      }

      // 2. Check structural order (foundation before roof)
      if (part.requires && part.requires.length > 0) {
        const missingReq = part.requires.find((reqId) => !prog.placedPartIds.includes(reqId));
        if (missingReq) {
          audioEngine.playWrong();
          const reqPart = monument.parts.find((p) => p.id === missingReq);
          const reqName = reqPart ? reqPart.name[lang] : '';
          set({
            consecutiveMistakes: state.consecutiveMistakes + 1,
            feedback: {
              type: 'incorrect',
              message:
                lang === 'en'
                  ? `Build from the base upward! Place "${reqName}" first.`
                  : `जगबाट माथि निर्माण गर्नुहोस्! पहिले "${reqName}" राख्नुहोस्।`,
              slotId: targetSlotId,
              timestamp: Date.now(),
            },
            draggingPartId: null,
          });
          return false;
        }
      }

      // 3. Check 3D rotation alignment (strictly only in 3D mode, and don't penalize mistake counter)
      if (state.stageRenderMode === '3d' && state.partRotation !== 0) {
        audioEngine.playWrong();
        set({
          feedback: {
            type: 'hint',
            message:
              lang === 'en'
                ? `Almost! Rotate "${part.name.en}" with Q / E until it aligns (0°).`
                : `झण्डै मिल्यो! "${part.name.ne}" लाई Q / E थिचेर सही दिशामा (0°) घुमाउनुहोस्।`,
            slotId: targetSlotId,
            timestamp: Date.now(),
          },
          draggingPartId: null,
        });
        return false;
      }

      // 4. Check resource cost
      const cost = PART_RESOURCE_COSTS[partId] ?? {};
      const missing: Partial<ResourceBag> = {};
      for (const k of Object.keys(cost) as ResourceType[]) {
        const need = cost[k] ?? 0;
        if (state.resources[k] < need) {
          missing[k] = need - state.resources[k];
        }
      }
      if (Object.keys(missing).length > 0) {
        audioEngine.playWrong();
        const missingStr = (Object.keys(missing) as ResourceType[])
          .map((k) => `${missing[k]} ${RESOURCE_META[k].icon} ${RESOURCE_META[k].label[lang]}`)
          .join(', ');
        set({
          feedback: {
            type: 'incorrect',
            message:
              lang === 'en'
                ? `Need more materials: ${missingStr}.`
                : `थप सामग्री आवश्यक छ: ${missingStr}।`,
            slotId: targetSlotId,
            timestamp: Date.now(),
            missingResources: missing,
          },
          draggingPartId: null,
        });
        return false;
      }

      // Deduct resources & place part with material-specific audio feedback!
      const nextResources = { ...state.resources };
      for (const k of Object.keys(cost) as ResourceType[]) {
        nextResources[k] = Math.max(0, nextResources[k] - (cost[k] ?? 0));
      }

      if (part.material === 'stone' || part.material === 'brick' || part.material === 'terracotta') {
        audioEngine.playSnapStone();
      } else if (part.material === 'wood') {
        audioEngine.playSnapWood();
      } else if (part.material === 'gold') {
        audioEngine.playSnapGold();
      } else {
        audioEngine.playCorrect();
      }

      const newPlaced = [...prog.placedPartIds, partId];
      const isComplete = newPlaced.length >= monument.parts.length;

      // Stage transition feedback
      const prevStage = activeStage;
      const nextStage = computeActiveStage(state.activeMonumentId, newPlaced, inspectedIds);
      if (!isComplete && nextStage > prevStage) {
        audioEngine.playStageComplete();
        const stageNames: Record<number, { en: string; ne: string }> = {
          2: { en: 'Foundation', ne: 'जग / पेटी' },
          3: { en: 'Structure', ne: 'संरचना' },
          4: { en: 'Roof Tiers', ne: 'छाना तह' },
          5: { en: 'Final Crown', ne: 'अलङ्कार र गजुर' },
        };
        get().pushRewardToast({
          kind: 'stage',
          icon: '✨',
          title:
            lang === 'en'
              ? `Stage ${prevStage} Complete! → ${stageNames[nextStage].en}`
              : `चरण ${prevStage} पूरा! → ${stageNames[nextStage].ne}`,
        });
      }

      let updatedAchievements = [...state.achievements];
      const newlyUnlocked: string[] = [];
      const unlockAch = (achId: string) => {
        if (!updatedAchievements.includes(achId)) {
          updatedAchievements.push(achId);
          newlyUnlocked.push(achId);
        }
      };

      unlockAch('first_stone');

      let updatedUnlocked = [...state.unlockedMonuments];
      let nextTotalScore = state.totalScore;
      let earnedScore = 0;
      let earnedStars = prog.stars;
      let earnedXp = 30;
      let earnedCoins = 15;

      nextResources.coins += 15;

      const updatedProg: LevelProgress = {
        ...prog,
        placedPartIds: newPlaced,
      };

      if (isComplete) {
        const mistakePenalty = prog.mistakes * 35;
        const hintPenalty = prog.hintsUsed * 40;
        earnedScore = Math.max(150, monument.basePoints - mistakePenalty - hintPenalty);
        earnedStars =
          prog.mistakes === 0 && prog.hintsUsed === 0 ? 3 : prog.mistakes <= 2 ? 2 : 1;

        const scoreDiff = Math.max(0, earnedScore - prog.bestScore);
        nextTotalScore += scoreDiff;

        updatedProg.completed = true;
        updatedProg.bestScore = Math.max(prog.bestScore, earnedScore);
        updatedProg.stars = Math.max(prog.stars, earnedStars);
        updatedProg.completedAt = new Date().toISOString();

        const monReward = MONUMENT_XP_REWARDS[state.activeMonumentId];
        earnedXp += monReward.xp;
        earnedCoins += monReward.coins;
        nextResources.coins += monReward.coins;

        // Unlock next monument directly
        const currentIdx = MONUMENT_ORDER.indexOf(state.activeMonumentId);
        if (currentIdx >= 0 && currentIdx + 1 < MONUMENT_ORDER.length) {
          const nextId = MONUMENT_ORDER[currentIdx + 1];
          if (!updatedUnlocked.includes(nextId)) {
            updatedUnlocked.push(nextId);
          }
        }

        if (prog.mistakes === 0 && prog.hintsUsed === 0) {
          unlockAch('flawless_restorer');
        }
        if (
          (state.activeMonumentId === 'nyatapola' && state.progress.bhairavnath.completed) ||
          (state.activeMonumentId === 'bhairavnath' && state.progress.nyatapola.completed)
        ) {
          unlockAch('taumadhi_master');
        }
        if (state.activeMonumentId === 'palace55') {
          unlockAch('woodcarver_pride');
        }
        if (state.activeMonumentId === 'golden_gate') {
          unlockAch('golden_artisan');
        }

        const completedCount = MONUMENT_ORDER.filter((id) =>
          id === state.activeMonumentId ? true : state.progress[id].completed
        ).length;
        if (completedCount === MONUMENT_ORDER.length) {
          unlockAch('guardian_of_bhaktapur');
        }
      }

      const nextUnlockedArtifacts = isComplete && !state.unlockedArtifacts.includes(monument.artifact.id)
        ? [...state.unlockedArtifacts, monument.artifact.id]
        : state.unlockedArtifacts;

      set({
        resources: nextResources,
        progress: { ...state.progress, [state.activeMonumentId]: updatedProg },
        unlockedMonuments: updatedUnlocked,
        unlockedArtifacts: nextUnlockedArtifacts,
        architecturalMasteryXp: state.architecturalMasteryXp + earnedXp,
        consecutiveMistakes: 0,
        lastSnapBurst: { pos: part.position, seq: Date.now() },
        totalScore: nextTotalScore,
        achievements: updatedAchievements,
        newlyUnlockedAchievements: newlyUnlocked,
        selectedPartId: null,
        draggingPartId: null,
        hoveredSlotId: null,
        hintPartId: null,
        partRotation: 0,
        lastLevelScore: earnedScore,
        lastLevelStars: earnedStars,
        lastXpEarned: earnedXp,
        lastCoinsEarned: earnedCoins,
        cinematicRevealActive: isComplete,
        feedback: {
          type: 'correct',
          message:
            lang === 'en'
              ? `Snapped: ${part.name.en} (+30 XP, +15 🪙)`
              : `पुनर्निर्मित: ${part.name.ne} (+30 XP, +15 🪙)`,
          slotId: targetSlotId,
          timestamp: Date.now(),
        },
      });

      get().addXp(earnedXp);
      get().recordQuestEvent('place_parts', state.activeMonumentId, 1);

      if (isComplete) {
        audioEngine.playLevelComplete();
        get().recordQuestEvent('restore_monument', state.activeMonumentId, 1);
        get().pushRewardToast({
          kind: 'coin',
          icon: monument.artifact.icon,
          title: `+${earnedCoins} 🪙  +${earnedXp} XP`,
          subtitle:
            lang === 'en'
              ? `Artifact Unlocked: ${monument.artifact.name.en}`
              : `प्राप्त सम्पदा: ${monument.artifact.name.ne}`,
        });
        revealTimeoutId = window.setTimeout(() => {
          get().finishCinematicReveal();
        }, 4200);
      }

      saveSnapshot();
      return true;
    },

    useHint: () => {
      const state = get();
      const monument = MONUMENTS[state.activeMonumentId];
      const prog = state.progress[state.activeMonumentId];
      if (!monument || !prog) return;

      const nextPart = monument.parts
        .slice()
        .sort((a, b) => a.order - b.order)
        .find(
          (p) =>
            !prog.placedPartIds.includes(p.id) &&
            (!p.requires || p.requires.every((r) => prog.placedPartIds.includes(r)))
        );

      if (!nextPart) return;
      audioEngine.playHint();

      const updatedProg: LevelProgress = {
        ...prog,
        hintsUsed: prog.hintsUsed + 1,
      };

      set({
        progress: { ...state.progress, [state.activeMonumentId]: updatedProg },
        hintPartId: nextPart.id,
        selectedPartId: nextPart.id,
        partRotation: 0, // Hint aligns the part smoothly!
        feedback: {
          type: 'hint',
          message:
            state.language === 'en'
              ? `Hint: "${nextPart.name.en}" aligned! Place it in the pulsing golden slot.`
              : `संकेत: "${nextPart.name.ne}" मिल्यो! यसलाई चम्किरहेको सुनौलो स्थानमा राख्नुहोस्।`,
          slotId: nextPart.id,
          timestamp: Date.now(),
        },
      });
      saveSnapshot();
    },

    restartActiveLevel: () => {
      audioEngine.playClick();
      const state = get();
      const current = state.progress[state.activeMonumentId];
      set({
        progress: {
          ...state.progress,
          [state.activeMonumentId]: {
            ...current,
            placedPartIds: [],
            mistakes: 0,
            hintsUsed: 0,
          },
        },
        inspectedHotspots: {
          ...state.inspectedHotspots,
          [state.activeMonumentId]: [],
        },
        consecutiveMistakes: 0,
        selectedPartId: null,
        draggingPartId: null,
        hoveredSlotId: null,
        hintPartId: null,
        partRotation: 0,
        viewMode: 'build',
        cinematicRevealActive: false,
        feedback: null,
      });
      saveSnapshot();
    },

    resetAllProgress: () => {
      audioEngine.playClick();
      const fresh = createInitialProgress();
      const freshQuests = createInitialQuests();
      set({
        unlockedMonuments: ['nyatapola'],
        progress: fresh,
        quests: freshQuests,
        resources: { ...STARTER_RESOURCES },
        xp: 0,
        playerLevel: 1,
        timeOfDay: 'afternoon',
        collectedNodeTimestamps: {},
        completedMiniGames: [],
        inspectedHotspots: createEmptyHotspots(),
        completedUniquePuzzles: createEmptyUniquePuzzles(),
        unlockedArtifacts: [],
        consecutiveMistakes: 0,
        architecturalMasteryXp: 0,
        totalScore: 0,
        achievements: [],
        newlyUnlockedAchievements: [],
        activeMonumentId: 'nyatapola',
        selectedPartId: null,
        draggingPartId: null,
        hoveredSlotId: null,
        hintPartId: null,
        partRotation: 0,
        viewMode: 'build',
        cinematicRevealActive: false,
        feedback: null,
        activeDistrict: 'overview',
        cameraTargetGoal: null,
        cameraDistanceGoal: null,
        photoMode: false,
        questDismissed: false,
        activeNpcId: null,
        activeMiniGame: null,
        showWorkshopsHub: false,
        screen: 'welcome',
      });
      saveSnapshot();
    },

    clearFeedback: () => set({ feedback: null }),

    showInfoFeedback: (message) =>
      set({
        feedback: {
          type: 'info',
          message,
          timestamp: Date.now(),
        },
      }),

    focusDistrict: (district, target, distance) => {
      audioEngine.playClick();
      const defaults: Record<string, { target: [number, number, number]; dist: number }> = {
        overview: { target: [0, 1.2, 0], dist: 30 },
      };
      const cfg =
        defaults[district] ?? { target: [0, 1.2, 0] as [number, number, number], dist: 22 };
      set((s) => ({
        activeDistrict: district,
        cameraTargetGoal: target ?? cfg.target,
        cameraDistanceGoal: distance ?? cfg.dist,
        cameraActionSeq: s.cameraActionSeq + 1,
      }));
    },

    adjustZoom: (delta) => {
      set((s) => {
        const current = s.cameraDistanceGoal ?? 20;
        const next = Math.max(8, Math.min(30, current + delta));
        return {
          cameraDistanceGoal: next,
          cameraActionSeq: s.cameraActionSeq + 1,
        };
      });
    },

    togglePhotoMode: () => {
      audioEngine.playClick();
      set((s) => ({ photoMode: !s.photoMode }));
    },

    dismissQuest: () => {
      audioEngine.playClick();
      set({ questDismissed: true });
    },

    showQuestCard: () => {
      audioEngine.playClick();
      set({ questDismissed: false });
    },
  };
});
