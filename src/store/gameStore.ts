import { create } from 'zustand';
import {
  Language,
  LevelProgress,
  MonumentId,
  PlacementFeedback,
  Screen,
} from '../types/game';
import { MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { audioEngine } from '../utils/audio';

const STORAGE_KEY = 'bhaktapur_heritage_save_v1';

interface SavedData {
  language: Language;
  musicMuted: boolean;
  sfxMuted: boolean;
  unlockedMonuments: MonumentId[];
  progress: Record<MonumentId, LevelProgress>;
  totalScore: number;
  achievements: string[];
  hasSeenTutorial: boolean;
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

function loadSavedData(): Partial<SavedData> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<SavedData>;
  } catch {
    return {};
  }
}

function persistData(data: SavedData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota issues
  }
}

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

  activeMonumentId: MonumentId;
  selectedPartId: string | null;
  draggingPartId: string | null;
  hoveredSlotId: string | null;
  hintPartId: string | null;
  feedback: PlacementFeedback | null;
  viewMode: 'build' | 'before' | 'after';
  lastLevelScore: number;
  lastLevelStars: number;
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

  openMonument: (id: MonumentId) => void;
  selectPart: (partId: string | null) => void;
  setDraggingPart: (partId: string | null) => void;
  setHoveredSlot: (slotId: string | null) => void;
  setViewMode: (mode: 'build' | 'before' | 'after') => void;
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
}

const saved = loadSavedData();
const initialProgress = {
  ...createInitialProgress(),
  ...(saved.progress ?? {}),
};

// Ensure at least Nyatapola is unlocked
const initialUnlocked: MonumentId[] =
  saved.unlockedMonuments && saved.unlockedMonuments.length > 0
    ? saved.unlockedMonuments
    : ['nyatapola'];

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
    });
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

    activeMonumentId: 'nyatapola',
    selectedPartId: null,
    draggingPartId: null,
    hoveredSlotId: null,
    hintPartId: null,
    feedback: null,
    viewMode: 'build',
    lastLevelScore: 0,
    lastLevelStars: 0,
    activeDistrict: 'overview',
    cameraTargetGoal: null,
    cameraDistanceGoal: null,
    cameraActionSeq: 0,
    photoMode: false,
    questDismissed: false,

    setScreen: (screen) => {
      audioEngine.playClick();
      if (screen !== 'loading' && !get().musicMuted) {
        audioEngine.startMusic();
      }
      set({ screen, feedback: null, hintPartId: null, selectedPartId: null, draggingPartId: null });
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

    openMonument: (id) => {
      const state = get();
      if (!state.unlockedMonuments.includes(id)) return;
      audioEngine.playClick();
      if (!state.musicMuted) {
        audioEngine.startMusic();
      }
      set({
        activeMonumentId: id,
        screen: 'reconstruct',
        selectedPartId: null,
        draggingPartId: null,
        hoveredSlotId: null,
        hintPartId: null,
        feedback: null,
        viewMode: 'build',
        newlyUnlockedAchievements: [],
      });
    },

    selectPart: (partId) => {
      audioEngine.playClick();
      set({ selectedPartId: partId });
    },

    setDraggingPart: (partId) => {
      set({ draggingPartId: partId, ...(partId ? { selectedPartId: partId } : {}) });
    },

    setHoveredSlot: (slotId) => set({ hoveredSlotId: slotId }),

    setViewMode: (mode) => {
      audioEngine.playClick();
      set({ viewMode: mode });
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

      // Check slot match
      if (partId !== targetSlotId) {
        audioEngine.playWrong();
        const updatedProg: LevelProgress = {
          ...prog,
          mistakes: prog.mistakes + 1,
        };
        set({
          progress: { ...state.progress, [state.activeMonumentId]: updatedProg },
          feedback: {
            type: 'incorrect',
            message:
              lang === 'en'
                ? 'Incorrect placement! Match the architectural piece to its glowing silhouette.'
                : 'गलत स्थान! वास्तुकलाको भागलाई मिल्ने चम्किरहेको नक्सामा राख्नुहोस्।',
            slotId: targetSlotId,
            timestamp: Date.now(),
          },
          draggingPartId: null,
        });
        saveSnapshot();
        return false;
      }

      // Check structural order (foundation before roof)
      if (part.requires && part.requires.length > 0) {
        const missingReq = part.requires.find((reqId) => !prog.placedPartIds.includes(reqId));
        if (missingReq) {
          audioEngine.playWrong();
          const reqPart = monument.parts.find((p) => p.id === missingReq);
          const reqName = reqPart ? reqPart.name[lang] : '';
          set({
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

      // Correct placement!
      audioEngine.playCorrect();
      const newPlaced = [...prog.placedPartIds, partId];
      const isComplete = newPlaced.length >= monument.parts.length;

      let updatedAchievements = [...state.achievements];
      const newlyUnlocked: string[] = [];

      const unlockAch = (achId: string) => {
        if (!updatedAchievements.includes(achId)) {
          updatedAchievements.push(achId);
          newlyUnlocked.push(achId);
        }
      };

      // Achievement: First Stone
      unlockAch('first_stone');

      let updatedUnlocked = [...state.unlockedMonuments];
      let nextTotalScore = state.totalScore;
      let earnedScore = 0;
      let earnedStars = prog.stars;

      const updatedProg: LevelProgress = {
        ...prog,
        placedPartIds: newPlaced,
      };

      if (isComplete) {
        // Compute score & stars
        const mistakePenalty = prog.mistakes * 35;
        const hintPenalty = prog.hintsUsed * 40;
        earnedScore = Math.max(150, monument.basePoints - mistakePenalty - hintPenalty);
        earnedStars = prog.mistakes === 0 && prog.hintsUsed === 0 ? 3 : prog.mistakes <= 2 ? 2 : 1;

        const scoreDiff = Math.max(0, earnedScore - prog.bestScore);
        nextTotalScore += scoreDiff;

        updatedProg.completed = true;
        updatedProg.bestScore = Math.max(prog.bestScore, earnedScore);
        updatedProg.stars = Math.max(prog.stars, earnedStars);
        updatedProg.completedAt = new Date().toISOString();

        // Unlock next monument
        const currentIdx = MONUMENT_ORDER.indexOf(state.activeMonumentId);
        if (currentIdx >= 0 && currentIdx + 1 < MONUMENT_ORDER.length) {
          const nextId = MONUMENT_ORDER[currentIdx + 1];
          if (!updatedUnlocked.includes(nextId)) {
            updatedUnlocked.push(nextId);
          }
        }

        // Check completion achievements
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

      set({
        progress: { ...state.progress, [state.activeMonumentId]: updatedProg },
        unlockedMonuments: updatedUnlocked,
        totalScore: nextTotalScore,
        achievements: updatedAchievements,
        newlyUnlockedAchievements: newlyUnlocked,
        selectedPartId: null,
        draggingPartId: null,
        hoveredSlotId: null,
        hintPartId: null,
        lastLevelScore: earnedScore,
        lastLevelStars: earnedStars,
        feedback: {
          type: 'correct',
          message:
            lang === 'en'
              ? `Restored: ${part.name.en}`
              : `पुनर्निर्मित: ${part.name.ne}`,
          slotId: targetSlotId,
          timestamp: Date.now(),
        },
      });

      saveSnapshot();

      if (isComplete) {
        window.setTimeout(() => {
          audioEngine.playLevelComplete();
          set({ screen: 'complete', viewMode: 'after' });
        }, 950);
      }

      return true;
    },

    useHint: () => {
      const state = get();
      const monument = MONUMENTS[state.activeMonumentId];
      const prog = state.progress[state.activeMonumentId];
      if (!monument || !prog) return;

      // Find the next unplaced part whose prerequisites are met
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
        feedback: {
          type: 'hint',
          message:
            state.language === 'en'
              ? `Hint: Place "${nextPart.name.en}" into the pulsing golden slot.`
              : `संकेत: "${nextPart.name.ne}" लाई चम्किरहेको सुनौलो स्थानमा राख्नुहोस्।`,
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
        selectedPartId: null,
        draggingPartId: null,
        hoveredSlotId: null,
        hintPartId: null,
        viewMode: 'build',
        feedback: null,
      });
      saveSnapshot();
    },

    resetAllProgress: () => {
      audioEngine.playClick();
      const fresh = createInitialProgress();
      set({
        unlockedMonuments: ['nyatapola'],
        progress: fresh,
        totalScore: 0,
        achievements: [],
        newlyUnlockedAchievements: [],
        activeMonumentId: 'nyatapola',
        selectedPartId: null,
        draggingPartId: null,
        hoveredSlotId: null,
        hintPartId: null,
        viewMode: 'build',
        feedback: null,
        activeDistrict: 'overview',
        cameraTargetGoal: null,
        cameraDistanceGoal: null,
        photoMode: false,
        questDismissed: false,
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
      const cfg = defaults[district] ?? { target: [0, 1.2, 0] as [number, number, number], dist: 22 };
      set((s) => ({
        activeDistrict: district,
        cameraTargetGoal: target ?? cfg.target,
        cameraDistanceGoal: distance ?? cfg.dist,
        cameraActionSeq: s.cameraActionSeq + 1,
      }));
    },

    adjustZoom: (delta) => {
      set((s) => {
        const current = s.cameraDistanceGoal ?? 28;
        const next = Math.max(10, Math.min(42, current + delta));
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
  };
});
