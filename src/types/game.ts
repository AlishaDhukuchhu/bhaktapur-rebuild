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
  | 'stepped_plinth'
  | 'brick_core'
  | 'pagoda_roof'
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
}
