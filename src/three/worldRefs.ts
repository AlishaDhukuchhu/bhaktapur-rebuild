export interface NearbyInteractable {
  type: 'npc' | 'monument';
  id: string;
  label: string;
}

/** Mutable high-frequency refs shared across 3D components without React/Zustand re-renders */
export const playerPositionRef = { x: -2.0, z: 2.5 };
export const playerRotationRef = { y: 0 };
export const playerMovingRef = { moving: false, sprinting: false };
export const followPlayerRef = { enabled: true };
export const touchMoveRef = { x: 0, y: 0 };
export const nearbyInteractableRef: { current: NearbyInteractable | null } = { current: null };
export const worldModalOpenRef = { open: false };

/** Triggered by HUD touch button or E/Space key to interact with nearest NPC/monument */
export const pendingInteractRef: { callback: (() => void) | null } = { callback: null };
