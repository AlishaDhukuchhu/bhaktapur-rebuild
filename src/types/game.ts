export type Language = 'en' | 'ne';

export type Screen =
  | 'loading'
  | 'welcome'
  | 'tutorial'
  | 'world'
  | 'reconstruct'
  | 'complete'
  | 'gallery';

export type MonumentId =
  | 'nyatapola'
  | 'bhairavnath'
  | 'palace55'
  | 'dattatreya'
  | 'golden_gate'
  | 'pottery_square';

export type PartGeometryKind =
  | 'stone_foundation'
  | 'stepped_plinth'
  | 'brick_core'
  | 'wooden_pillars'
  | 'carved_windows'
  | 'pagoda_roof'
  | 'roof_ornaments'
  | 'gajur_pinnacle'
  | 'guardian_stairs'
  | 'carved_balcony'
  | 'palace_wings'
  | 'golden_arch'
  | 'torana_tympanum'
  | 'golden_roof'
  | 'pottery_kiln'
  | 'terracotta_rows'
  | 'potter_pavilion'
  | 'garuda_pillar'
  | 'bhairav_sanctum'
  | 'rectangular_roof';

export type PartMaterial = 'stone' | 'brick' | 'wood' | 'terracotta' | 'gold' | 'clay';

export type RestorationStageNum = 1 | 2 | 3 | 4 | 5;

export type UniquePuzzleKind =
  | 'nyatapola_balance'
  | 'bhairav_pillars'
  | 'palace_lattice'
  | 'dattatreya_identify'
  | 'goldengate_symmetry'
  | 'pottery_glaze';

export interface InspectionHotspot {
  id: string;
  position: [number, number, number];
  title: LocalizedText;
  note: LocalizedText;
}

export interface MonumentArtifact {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  icon: string;
}

export interface LocalizedText {
  en: string;
  ne: string;
}

export interface MonumentPart {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  kind: PartGeometryKind;
  /** Target local position on the monument */
  position: [number, number, number];
  /** Dimensions / scale hint for geometry & slot wireframe */
  size: [number, number, number];
  /** Optional structural dependency (part IDs that should be placed first for authentic bottom-up building, though optional or softly guided) */
  requires?: string[];
  /** Visual accent color for tray badge */
  accentColor: string;
  /** Tier / layer index for ordering */
  order: number;
  /** Which restoration stage (2-5) this piece belongs to */
  stage: 2 | 3 | 4 | 5;
  /** Primary authentic architectural material */
  material: PartMaterial;
  /** Floating exploded view starting position around the monument */
  explodedOffset: [number, number, number];
}

export interface MonumentConfig {
  id: MonumentId;
  levelNumber: number;
  name: LocalizedText;
  subtitle: LocalizedText;
  location: LocalizedText;
  era: LocalizedText;
  patron: LocalizedText;
  style: LocalizedText;
  summary: LocalizedText;
  history: LocalizedText;
  architecturalHighlights: {
    en: string[];
    ne: string[];
  };
  /** Position in the 3D Bhaktapur ancient city plaza */
  worldPosition: [number, number, number];
  worldRotationY: number;
  /** Camera defaults for reconstruction view */
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  basePoints: number;
  parts: MonumentPart[];
  inspectionHotspots: InspectionHotspot[];
  uniquePuzzle: UniquePuzzleKind;
  uniquePuzzleStage: 3 | 4 | 5;
  artifact: MonumentArtifact;
}

export interface AchievementDef {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  icon: string;
}

export interface LevelProgress {
  completed: boolean;
  placedPartIds: string[];
  mistakes: number;
  hintsUsed: number;
  bestScore: number;
  stars: number; // 0-3
  completedAt?: string;
}

export interface PlacementFeedback {
  type: 'correct' | 'incorrect' | 'hint' | 'info';
  message: string;
  slotId?: string;
  timestamp: number;
  missingResources?: Partial<ResourceBag>;
}

export type ResourceType = 'bricks' | 'timber' | 'clay' | 'stone' | 'coins';

export type ResourceBag = Record<ResourceType, number>;

export type TimeOfDay = 'morning' | 'afternoon' | 'sunset' | 'night';

export type MiniGameId =
  | 'bricklaying'
  | 'chariot'
  | 'woodcarving'
  | 'artifacts'
  | 'arch_puzzle'
  | 'pottery';

export type NpcId =
  | 'shilpakar'
  | 'kanchha'
  | 'prajapati'
  | 'sita'
  | 'haribhakta'
  | 'ratna';

export type QuestCategory = 'main' | 'side';

export type QuestObjectiveType =
  | 'talk_npc'
  | 'collect_resource'
  | 'play_minigame'
  | 'restore_monument'
  | 'place_parts'
  | 'experience_night';

export type PartRotation = 0 | 90 | 180 | 270;

export interface QuestDef {
  id: string;
  category: QuestCategory;
  unlockLevel: number;
  title: LocalizedText;
  description: LocalizedText;
  giverNpcId: NpcId;
  objectiveType: QuestObjectiveType;
  targetId?: string;
  goal: number;
  xpReward: number;
  resourceReward: Partial<ResourceBag>;
}

export interface QuestProgress {
  accepted: boolean;
  progress: number;
  completed: boolean;
  claimed: boolean;
}

export interface NpcDef {
  id: NpcId;
  name: LocalizedText;
  role: LocalizedText;
  avatarEmoji: string;
  portraitUrl?: string;
  worldPos: [number, number, number];
  rotationY: number;
  outfitColor: string;
  sashColor: string;
  hatColor: string;
  linkedMiniGame?: MiniGameId;
  isMerchant?: boolean;
  greeting: LocalizedText;
  storyLines: {
    en: string[];
    ne: string[];
  };
}

export interface LevelConfig {
  level: number;
  xpRequired: number;
  title: LocalizedText;
  unlocksMonumentId: MonumentId;
  unlocksMiniGameId: MiniGameId;
  unlockSummary: LocalizedText;
  reward: Partial<ResourceBag>;
}

export interface WorldResourceNodeDef {
  id: string;
  resource: ResourceType;
  amount: number;
  pos: [number, number, number];
  ward: string;
}

export interface MiniGameDef {
  id: MiniGameId;
  title: LocalizedText;
  subtitle: LocalizedText;
  icon: string;
  unlockLevel: number;
  primaryReward: ResourceType;
  linkedNpcId: NpcId;
  accentColor: string;
}

export interface RewardToast {
  id: string;
  kind: 'xp' | 'coin' | 'resource' | 'levelup' | 'achievement' | 'stage' | 'info';
  title: string;
  subtitle?: string;
  icon: string;
  timestamp: number;
}
