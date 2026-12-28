import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Edges, Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { MonumentId, TimeOfDay } from '../types/game';
import { useGameStore } from '../store/gameStore';
import { NewariTownspeople } from './NewariTownspeople';
import { getIsometricPlazaTextures } from './isometricSprites';
import { GuardianCharacter } from './GuardianCharacter';
import { WorldNPCs } from './WorldNPCs';
import { ResourceNodes } from './ResourceNodes';
import { NewariCityDetails } from './NewariCityDetails';
import { ValleyPerimeter } from './ValleyPerimeter';
import { MonumentModel } from './MonumentModel';
import { NewariLightingEnv } from './NewariLightingEnv';
import { getNewariTextures } from './textures';
import { followPlayerRef, playerMovingRef, playerPositionRef } from './worldRefs';

export interface WardPin {
  id: 'ward1' | 'ward2' | 'ward3' | 'ward4' | 'ward5' | 'ward6' | 'ward7' | 'ward8';
  label: { en: string; ne: string };
  shortLabel: { en: string; ne: string };
  /** 3D world position (x, z) for camera flight & floating 3D ward label */
  worldPos: [number, number, number];
  /** 2D percentage coordinates for BhaktapurMapModal */
  x: number;
  y: number;
  zoom: number;
}

/** Authentic West-to-East Bhaktapur Wards 1–8 in 3D World Space & Map Modal */
export const BHAKTAPUR_WARDS: WardPin[] = [
  { id: 'ward1', label: { en: 'Ward 1: Dudhpati', ne: 'वडा १: दूधपाटी' }, shortLabel: { en: 'W1 Dudhpati', ne: 'वडा १' }, worldPos: [-42, 0, 9.5], x: 15, y: 63, zoom: 26 },
  { id: 'ward2', label: { en: 'Ward 2: Byasi', ne: 'वडा २: ब्यासी' }, shortLabel: { en: 'W2 Byasi', ne: 'वडा २' }, worldPos: [-36, 0, -19], x: 17, y: 22, zoom: 26 },
  { id: 'ward3', label: { en: 'Ward 3: Durbar Sq.', ne: 'वडा ३: दरबार क्षेत्र' }, shortLabel: { en: 'W3 Durbar', ne: 'वडा ३' }, worldPos: [-22, 0, -9.5], x: 34, y: 39, zoom: 28 },
  { id: 'ward4', label: { en: 'Ward 4: Pottery Sq.', ne: 'वडा ४: कुमाले टोल' }, shortLabel: { en: 'W4 Pottery', ne: 'वडा ४' }, worldPos: [-15, 0, 17.5], x: 34, y: 82, zoom: 30 },
  { id: 'ward5', label: { en: 'Ward 5: Taumadhi Sq.', ne: 'वडा ५: तौमढी चोक' }, shortLabel: { en: 'W5 Taumadhi', ne: 'वडा ५' }, worldPos: [3.5, 0, -5.5], x: 54, y: 52, zoom: 28 },
  { id: 'ward6', label: { en: 'Ward 6: Inacho', ne: 'वडा ६: इनाचो' }, shortLabel: { en: 'W6 Inacho', ne: 'वडा ६' }, worldPos: [18.5, 0, -4.5], x: 68, y: 34, zoom: 26 },
  { id: 'ward7', label: { en: 'Ward 7: Dattatraya Sq.', ne: 'वडा ७: दत्तात्रेय चोक' }, shortLabel: { en: 'W7 Dattatraya', ne: 'वडा ७' }, worldPos: [30.5, 0, -4.0], x: 79, y: 60, zoom: 30 },
  { id: 'ward8', label: { en: 'Ward 8: Chyamasingh', ne: 'वडा ८: च्यामासिंह' }, shortLabel: { en: 'W8 Chyamasingh', ne: 'वडा ८' }, worldPos: [42, 0, 7.5], x: 89, y: 74, zoom: 26 },
];

/** 2D percentage coordinates for BhaktapurMapModal */
export const MAP_LANDMARK_COORDS: Record<MonumentId, { x: number; y: number }> = {
  nyatapola: { x: 51.5, y: 25 },
  bhairavnath: { x: 57.5, y: 39.5 },
  palace55: { x: 25, y: 30 },
  golden_gate: { x: 36.5, y: 23.5 },
  dattatreya: { x: 79, y: 44 },
  pottery_square: { x: 34, y: 72 },
};

/** Solid grounded 3D placement for all 6 Bhaktapur monuments (zero billboards!) */
const WORLD_MONUMENT_TRANSFORMS: Record<
  MonumentId,
  { pos: [number, number, number]; rotY: number; scale: number }
> = {
  nyatapola: { pos: [-2.5, 0, -9.5], rotY: 0.0, scale: 0.9 },
  bhairavnath: { pos: [10.5, 0, -4.5], rotY: -0.22, scale: 0.85 },
  palace55: { pos: [-27.5, 0, -12.5], rotY: 0.08, scale: 0.85 },
  golden_gate: { pos: [-16.5, 0, -9.2], rotY: 0.12, scale: 0.9 },
  dattatreya: { pos: [30.5, 0, -4.5], rotY: -0.42, scale: 0.88 },
  pottery_square: { pos: [-15.0, 0, 17.5], rotY: 0.0, scale: 0.86 },
};

/** Ward 1: Dudhpati Siddha Pokhari Pond embedded cleanly into pavement */
const SiddhaPokhariPond: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const waterRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.emissiveIntensity = 0.08 + Math.sin(clock.getElapsedTime() * 1.8) * 0.04;
    }
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[10.4, 0.34, 8.2]} />
        <meshStandardMaterial color="#a64b2e" roughness={0.88} />
        <Edges threshold={25} color="#4a2212" />
      </mesh>
      <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.4, 7.2]} />
        <meshStandardMaterial
          ref={waterRef}
          color="#5c989e"
          emissive="#3b7680"
          emissiveIntensity={0.08}
          roughness={0.25}
          metalness={0.18}
        />
      </mesh>
    </group>
  );
};

/** Ward 8: Chyamasingh Hanumante River & Arched Brick Bridge aligned to East Dhoka Gate */
const HanumanteRiver: React.FC = () => (
  <group position={[51.0, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
      <planeGeometry args={[4.8, 67]} />
      <meshStandardMaterial color="#5c96a3" roughness={0.28} metalness={0.15} />
    </mesh>
    <mesh position={[-2.6, 0.08, 0]} receiveShadow>
      <boxGeometry args={[0.42, 0.22, 67]} />
      <meshStandardMaterial color="#8f8377" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.22, 2.0]} castShadow receiveShadow>
      <boxGeometry args={[6.8, 0.52, 3.4]} />
      <meshStandardMaterial color="#b35334" roughness={0.86} />
      <Edges threshold={25} color="#4a2212" />
    </mesh>
  </group>
);

/** Ornate golden-roofed Newari stone street lantern with solid plinth base */
const PagodaStreetLantern: React.FC<{ position: [number, number, number]; isDark: boolean }> = ({
  position,
  isDark,
}) => (
  <group position={position}>
    <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.42, 0.24, 0.42]} />
      <meshStandardMaterial color="#7d7266" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.62, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.16, 0.92, 6]} />
      <meshStandardMaterial color="#8f8172" roughness={0.88} />
    </mesh>
    <mesh position={[0, 1.2, 0]}>
      <boxGeometry args={[0.26, 0.28, 0.26]} />
      <meshStandardMaterial
        color="#ffe082"
        emissive="#ff9f1c"
        emissiveIntensity={isDark ? 2.4 : 0.95}
      />
    </mesh>
    <mesh position={[0, 1.46, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.34, 0.28, 4]} />
      <meshStandardMaterial color="#d4a14a" metalness={0.65} roughness={0.3} />
    </mesh>
  </group>
);

/** Lush courtyard tree seated inside a brick Newari Chautara planter */
const CourtyardTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.68, 0.74, 0.26, 10]} />
      <meshStandardMaterial color="#a64b2e" roughness={0.88} />
    </mesh>
    <mesh position={[0, 0.22, 0]} receiveShadow>
      <cylinderGeometry args={[0.58, 0.58, 0.06, 10]} />
      <meshStandardMaterial color="#5e472d" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.98, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.28, 1.75, 8]} />
      <meshStandardMaterial color="#593a24" roughness={0.92} />
    </mesh>
    <mesh position={[0, 2.38, 0]} castShadow>
      <dodecahedronGeometry args={[1.3, 1]} />
      <meshStandardMaterial color="#598a3b" roughness={0.86} />
    </mesh>
    <mesh position={[0.62, 2.04, 0.38]} castShadow>
      <dodecahedronGeometry args={[0.82, 1]} />
      <meshStandardMaterial color="#6ea149" roughness={0.86} />
    </mesh>
  </group>
);

/** Fluttering Himalayan prayer flags */
const PrayerFlagLine: React.FC<{ start: [number, number, number]; end: [number, number, number] }> = ({
  start,
  end,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const colors = ['#2b6cb0', '#f7fafc', '#c53030', '#2f855a', '#ecc94b'];

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      child.rotation.z = Math.sin(t * 2.4 + idx * 0.5) * 0.14;
    });
  });

  const flags = useMemo(() => {
    const count = 12;
    const list: { pos: [number, number, number]; color: string }[] = [];
    for (let i = 1; i < count; i++) {
      const f = i / count;
      const sag = Math.sin(f * Math.PI) * 0.65;
      list.push({
        pos: [
          start[0] + (end[0] - start[0]) * f,
          start[1] + (end[1] - start[1]) * f - sag,
          start[2] + (end[2] - start[2]) * f,
        ],
        color: colors[i % colors.length],
      });
    }
    return list;
  }, [start, end]);

  return (
    <group ref={groupRef}>
      {flags.map((fl, i) => (
        <mesh key={i} position={fl.pos}>
          <planeGeometry args={[0.38, 0.45]} />
          <meshStandardMaterial color={fl.color} side={THREE.DoubleSide} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
};

/** Bulletproof zoom-aware orthographic camera bounds guard keeping the viewport inside Bhaktapur */
const WardCameraRig: React.FC<{
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  minZoom: number;
  maxZoom: number;
}> = ({ controlsRef, minZoom, maxZoom }) => {
  const { camera, size } = useThree();
  const activeDistrict = useGameStore((s) => s.activeDistrict);
  const cameraTargetGoal = useGameStore((s) => s.cameraTargetGoal);
  const cameraDistanceGoal = useGameStore((s) => s.cameraDistanceGoal);
  const cameraActionSeq = useGameStore((s) => s.cameraActionSeq);
  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const prevTargetVec = useMemo(() => new THREE.Vector3(), []);
  const offsetVec = useMemo(() => new THREE.Vector3(), []);
  const animatingRef = useRef(false);
  const lastSeqRef = useRef(0);

  const getPanLimits = (camZoom: number) => {
    const visHalfW = (size.width / Math.max(1, camZoom)) * 0.5;
    const visHalfH = (size.height / Math.max(1, camZoom)) * 0.5;
    return {
      maxPanX: Math.max(44, 54.5 - visHalfW * 0.35),
      maxPanZ: Math.max(22, 32.5 - visHalfH * 0.55),
    };
  };

  const clampInsideCity = (controls: OrbitControlsImpl) => {
    let camZoom = minZoom;
    if (camera instanceof THREE.OrthographicCamera) {
      if (camera.zoom < minZoom) {
        camera.zoom = minZoom;
        camera.updateProjectionMatrix();
      } else if (camera.zoom > maxZoom) {
        camera.zoom = maxZoom;
        camera.updateProjectionMatrix();
      }
      camZoom = camera.zoom;
    }

    const { maxPanX, maxPanZ } = getPanLimits(camZoom);

    prevTargetVec.copy(controls.target);
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -maxPanX, maxPanX);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -maxPanZ, maxPanZ);
    controls.target.y = 0.8;

    const dx = controls.target.x - prevTargetVec.x;
    const dy = controls.target.y - prevTargetVec.y;
    const dz = controls.target.z - prevTargetVec.z;
    if (dx !== 0 || dy !== 0 || dz !== 0) {
      camera.position.x += dx;
      camera.position.y += dy;
      camera.position.z += dz;
    }

    // Keep camera offset distance strictly inside fog/frustum bounds
    offsetVec.copy(camera.position).sub(controls.target);
    const dist = offsetVec.length();
    if (dist < 32 || dist > 85 || !Number.isFinite(dist)) {
      if (dist > 0.0001 && Number.isFinite(dist)) {
        offsetVec.multiplyScalar(THREE.MathUtils.clamp(dist, 32, 85) / dist);
      } else {
        offsetVec.set(34, 33.2, 34);
      }
      camera.position.copy(controls.target).add(offsetVec);
    }
  };

  useEffect(() => {
    if (cameraActionSeq !== lastSeqRef.current) {
      lastSeqRef.current = cameraActionSeq;
      animatingRef.current = true;
      followPlayerRef.enabled = false;
    }
  }, [cameraActionSeq]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stopAnim = () => {
      animatingRef.current = false;
      followPlayerRef.enabled = false;
    };
    const onChange = () => clampInsideCity(controls);
    controls.addEventListener('start', stopAnim);
    controls.addEventListener('change', onChange);
    // Clamp immediately on mount/resize
    clampInsideCity(controls);
    return () => {
      controls.removeEventListener('start', stopAnim);
      controls.removeEventListener('change', onChange);
    };
  });

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const step = Math.min(1, delta * 5.2);
    const camZoom = camera instanceof THREE.OrthographicCamera ? camera.zoom : minZoom;
    const { maxPanX, maxPanZ } = getPanLimits(camZoom);

    if (followPlayerRef.enabled && playerMovingRef.moving) {
      animatingRef.current = false;
      targetVec.set(
        THREE.MathUtils.clamp(playerPositionRef.x, -maxPanX, maxPanX),
        0.8,
        THREE.MathUtils.clamp(playerPositionRef.z, -maxPanZ, maxPanZ)
      );
      prevTargetVec.copy(controls.target);
      controls.target.lerp(targetVec, Math.min(1, delta * 6.5));
      camera.position.x += controls.target.x - prevTargetVec.x;
      camera.position.y += controls.target.y - prevTargetVec.y;
      camera.position.z += controls.target.z - prevTargetVec.z;
      clampInsideCity(controls);
      controls.update();
      return;
    }

    if (animatingRef.current) {
      if (activeDistrict === 'overview' && cameraTargetGoal) {
        targetVec.set(cameraTargetGoal[0], 0.8, cameraTargetGoal[2]);
      } else {
        const ward = BHAKTAPUR_WARDS.find((w) => w.id === activeDistrict);
        if (ward) {
          targetVec.set(ward.worldPos[0], 0.8, ward.worldPos[2]);
        } else {
          targetVec.set(0, 0.8, 0);
        }
      }

      // Clamp target goal before lerping so target never fights clampInsideCity
      targetVec.x = THREE.MathUtils.clamp(targetVec.x, -maxPanX, maxPanX);
      targetVec.z = THREE.MathUtils.clamp(targetVec.z, -maxPanZ, maxPanZ);
      targetVec.y = 0.8;

      prevTargetVec.copy(controls.target);
      controls.target.lerp(targetVec, step);
      camera.position.x += controls.target.x - prevTargetVec.x;
      camera.position.y += controls.target.y - prevTargetVec.y;
      camera.position.z += controls.target.z - prevTargetVec.z;
      const targetDone = controls.target.distanceTo(targetVec) < 0.12;

      let zoomDone = true;
      if (cameraDistanceGoal != null && camera instanceof THREE.OrthographicCamera) {
        const desiredZoom = THREE.MathUtils.clamp(68 - cameraDistanceGoal * 1.55, minZoom, maxZoom);
        if (Math.abs(camera.zoom - desiredZoom) > 0.18) {
          camera.zoom = THREE.MathUtils.lerp(camera.zoom, desiredZoom, step);
          camera.updateProjectionMatrix();
          zoomDone = false;
        }
      }

      clampInsideCity(controls);
      controls.update();

      if (targetDone && zoomDone) {
        animatingRef.current = false;
      }
    } else {
      clampInsideCity(controls);
    }
  });

  return null;
};

const LIGHTING_PRESETS: Record<
  TimeOfDay,
  {
    bg: string;
    hemiSky: string;
    hemiGround: string;
    hemiInt: number;
    sunColor: string;
    sunInt: number;
    sunPos: [number, number, number];
    rimInt: number;
    rimColor: string;
  }
> = {
  morning: {
    bg: '#a8c28c',
    hemiSky: '#fff1d6',
    hemiGround: '#876346',
    hemiInt: 1.05,
    sunColor: '#ffe1b5',
    sunInt: 1.5,
    sunPos: [36, 26, 20],
    rimInt: 0.35,
    rimColor: '#ffd2a6',
  },
  afternoon: {
    bg: '#8fb05c',
    hemiSky: '#fff8ea',
    hemiGround: '#7d5b3e',
    hemiInt: 1.2,
    sunColor: '#fff1d6',
    sunInt: 1.75,
    sunPos: [28, 42, 24],
    rimInt: 0.42,
    rimColor: '#ffd9a8',
  },
  sunset: {
    bg: '#6d4a3d',
    hemiSky: '#f5a97f',
    hemiGround: '#4a2b20',
    hemiInt: 0.78,
    sunColor: '#ff9e5e',
    sunInt: 1.35,
    sunPos: [-32, 16, 18],
    rimInt: 0.45,
    rimColor: '#ff8a5b',
  },
  night: {
    bg: '#192038',
    hemiSky: '#5c6fa6',
    hemiGround: '#241a24',
    hemiInt: 0.52,
    sunColor: '#9cb5f0',
    sunInt: 0.62,
    sunPos: [-20, 34, -18],
    rimInt: 0.25,
    rimColor: '#7b93c9',
  },
};

const WorldSceneContent: React.FC<{ interactive: boolean }> = ({ interactive }) => {
  const { size } = useThree();
  const plazaTextures = useMemo(() => getIsometricPlazaTextures(), []);
  const pbrTextures = useMemo(() => getNewariTextures(), []);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const outerGroundRef = useRef<THREE.Mesh>(null);
  const language = useGameStore((s) => s.language);
  const activeDistrict = useGameStore((s) => s.activeDistrict);
  const focusDistrict = useGameStore((s) => s.focusDistrict);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const progress = useGameStore((s) => s.progress);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const openMonument = useGameStore((s) => s.openMonument);

  const preset = LIGHTING_PRESETS[timeOfDay];
  const isDark = timeOfDay === 'sunset' || timeOfDay === 'night';

  useEffect(() => {
    if (outerGroundRef.current) {
      const noop = () => null;
      outerGroundRef.current.raycast = noop as unknown as THREE.Object3D['raycast'];
    }
  }, []);

  const effectiveMinZoom = useMemo(
    () => Math.max(20, Math.ceil(Math.max(size.width / 78, size.height / 46))),
    [size.width, size.height]
  );
  const effectiveMaxZoom = useMemo(
    () => Math.max(64, effectiveMinZoom + 36),
    [effectiveMinZoom]
  );

  const lanterns: [number, number, number][] = [
    [-34, 0, -0.5],
    [-25, 0, -0.5],
    [-19, 0, 4.5],
    [-11, 0, -0.5],
    [-4, 0, 4.5],
    [1, 0, -0.5],
    [7, 0, 4.5],
    [15, 0, -0.5],
    [25, 0, 4.5],
    [35, 0, -0.5],
    [-18, 0, 12],
    [41, 0, 4.5],
  ];

  return (
    <>
      <color attach="background" args={[preset.bg]} />
      <fog attach="fog" args={[preset.bg, 105, 210]} />
      <NewariLightingEnv />

      <hemisphereLight args={[preset.hemiSky, preset.hemiGround, preset.hemiInt]} />
      <directionalLight
        position={preset.sunPos}
        intensity={preset.sunInt}
        color={preset.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-72}
        shadow-camera-right={72}
        shadow-camera-top={54}
        shadow-camera-bottom={-54}
      />
      <directionalLight position={[-20, 16, -16]} intensity={preset.rimInt} color={preset.rimColor} />

      {isDark && (
        <>
          <pointLight position={[3.5, 3.4, -3.5]} color="#ffab40" intensity={timeOfDay === 'night' ? 9 : 4.5} distance={26} decay={1.5} />
          <pointLight position={[-22, 3.2, -6]} color="#ffab40" intensity={timeOfDay === 'night' ? 8 : 4} distance={24} decay={1.5} />
          <pointLight position={[30.5, 3.2, -3]} color="#ffab40" intensity={timeOfDay === 'night' ? 8 : 4} distance={22} decay={1.5} />
          <pointLight position={[-15, 3.0, 16]} color="#ff9e40" intensity={timeOfDay === 'night' ? 8 : 4} distance={22} decay={1.5} />
          <pointLight position={[-42, 3.0, 9.5]} color="#ffab40" intensity={timeOfDay === 'night' ? 7 : 3.5} distance={20} decay={1.5} />
        </>
      )}

      {/* Outer valley floor (strictly non-clickable, covered by terraces & foothills) */}
      <mesh ref={outerGroundRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.26, 0]} receiveShadow>
        <planeGeometry args={[300, 240]} />
        <meshStandardMaterial map={plazaTextures.flowerGrass} roughness={0.95} />
      </mesh>

      {/* Scenic non-clickable brick city walls, 4 Dhoka gates, rice terraces, farmhouses & 360° foothills */}
      <ValleyPerimeter />

      {/* Expanded 112x68 Bhaktapur terracotta brick city ground firmly at y=0.00 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} receiveShadow>
        <planeGeometry args={[112, 68]} />
        <meshStandardMaterial
          map={pbrTextures.plazaBrick}
          bumpMap={pbrTextures.plazaBrickBump}
          bumpScale={0.05}
          roughness={0.88}
        />
      </mesh>

      {/* Historic Flagstone Squares (Durbar, Taumadhi, Dattatreya, Pottery) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-22, 0.008, -9.0]} receiveShadow>
        <planeGeometry args={[24, 19]} />
        <meshStandardMaterial
          map={pbrTextures.stonePlaza}
          bumpMap={pbrTextures.stonePlazaBump}
          bumpScale={0.04}
          roughness={0.85}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.5, 0.008, -5.5]} receiveShadow>
        <planeGeometry args={[25, 20]} />
        <meshStandardMaterial
          map={pbrTextures.stonePlaza}
          bumpMap={pbrTextures.stonePlazaBump}
          bumpScale={0.04}
          roughness={0.85}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30.5, 0.008, -3.5]} receiveShadow>
        <planeGeometry args={[20, 17]} />
        <meshStandardMaterial
          map={pbrTextures.stonePlaza}
          bumpMap={pbrTextures.stonePlazaBump}
          bumpScale={0.04}
          roughness={0.85}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15.0, 0.008, 17.5]} receiveShadow>
        <planeGeometry args={[19, 15]} />
        <meshStandardMaterial
          map={pbrTextures.stonePlaza}
          bumpMap={pbrTextures.stonePlazaBump}
          bumpScale={0.04}
          roughness={0.85}
        />
      </mesh>

      {/* Connecting Flagstone Heritage Boulevards & Cross-Lanes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 2.0]} receiveShadow>
        <planeGeometry args={[104, 4.6]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-22, 0.005, 0]} receiveShadow>
        <planeGeometry args={[3.6, 64]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, 0.005, 0]} receiveShadow>
        <planeGeometry args={[3.6, 64]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[22, 0.005, 0]} receiveShadow>
        <planeGeometry args={[3.4, 60]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.88} />
      </mesh>

      {/* Painted Lotus Mandala Courtyard Inlays */}
      {[
        [-22, 0.016, -4.5],
        [3.5, 0.016, -1.5],
        [30.5, 0.016, 1.5],
        [-15.0, 0.016, 11.5],
      ].map((pos, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={pos as [number, number, number]}>
          <planeGeometry args={[4.6, 4.6]} />
          <meshBasicMaterial map={plazaTextures.mandalaInlay} transparent opacity={0.78} />
        </mesh>
      ))}

      {/* Ward 1: Dudhpati Pond & Ward 8: Hanumante River */}
      <SiddhaPokhariPond position={[-42, 0, 9.5]} />
      <HanumanteRiver />

      {/* Grounded Ornate Golden Street Lanterns & Brick-Planter Trees */}
      {lanterns.map((pos, i) => (
        <PagodaStreetLantern key={i} position={pos} isDark={isDark} />
      ))}
      {[
        [-49.5, 0, -2],
        [-34.5, 0, 14.5],
        [-42, 0, 19.5],
        [-39, 0, -13.5],
        [-27, 0, 14.5],
        [-7.5, 0, 16.5],
        [8.5, 0, 16.5],
        [17, 0, -20],
        [27, 0, 18],
        [41.5, 0, -1.5],
        [40, 0, 15.5],
        [-48, 0, -22],
      ].map((pos, i) => (
        <CourtyardTree key={i} position={pos as [number, number, number]} scale={0.95 + (i % 3) * 0.12} />
      ))}

      {/* Fluttering Prayer Flags spanning monuments */}
      <PrayerFlagLine start={[-16.5, 4.6, -9.2]} end={[-2.5, 5.8, -9.5]} />
      <PrayerFlagLine start={[-2.5, 5.8, -9.5]} end={[10.5, 4.8, -4.5]} />

      {/* REAL-TIME ANIMATED 3D CITIZENS, 26 GROUNDED 3D NEWARI BUILDINGS, NPCs, RESOURCES & GUARDIAN */}
      <NewariTownspeople />
      <NewariCityDetails />
      <ResourceNodes interactive={interactive} />
      <WorldNPCs interactive={interactive} />
      <GuardianCharacter interactive={interactive} />

      {/* ALL 6 MONUMENTS RENDERED AS REAL, SOLID, GROUNDED 3D ARCHITECTURE */}
      {MONUMENT_ORDER.map((id) => {
        const tf = WORLD_MONUMENT_TRANSFORMS[id];
        const prog = progress[id];
        const isUnlocked = unlockedMonuments.includes(id);
        return (
          <group
            key={id}
            position={tf.pos}
            rotation={[0, tf.rotY, 0]}
            scale={[tf.scale, tf.scale, tf.scale]}
          >
            <MonumentModel
              monument={MONUMENTS[id]}
              placedPartIds={prog.placedPartIds}
              mode="world"
              language={language}
              isUnlocked={isUnlocked}
              isCompleted={prog.completed}
              interactive={interactive}
              onClickWorldMonument={() => openMonument(id)}
            />
          </group>
        );
      })}

      {/* Clean Interactive 3D Ward 1–8 Labels */}
      {interactive &&
        BHAKTAPUR_WARDS.map((ward) => {
          const isSelected = activeDistrict === ward.id;
          return (
            <Html key={ward.id} position={[ward.worldPos[0], 0.4, ward.worldPos[2] + 3.2]} center zIndexRange={[8, 0]}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  focusDistrict(ward.id);
                }}
                style={{
                  padding: '2px 8px',
                  borderRadius: '999px',
                  border: isSelected ? '1.5px solid #ffd166' : '1px solid rgba(110, 69, 34, 0.65)',
                  background: isSelected ? 'rgba(77, 38, 18, 0.92)' : 'rgba(250, 240, 218, 0.88)',
                  color: isSelected ? '#ffdf8e' : '#3d2210',
                  fontSize: '10px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 2px 8px rgba(20,10,4,0.3)',
                  fontFamily: 'inherit',
                }}
              >
                {ward.label[language]}
              </button>
            </Html>
          );
        })}

      <WardCameraRig
        controlsRef={controlsRef}
        minZoom={effectiveMinZoom}
        maxZoom={effectiveMaxZoom}
      />

      <OrbitControls
        ref={controlsRef}
        enabled={interactive}
        enableZoom={interactive}
        enablePan={interactive}
        enableRotate={interactive}
        screenSpacePanning={false}
        minZoom={effectiveMinZoom}
        maxZoom={effectiveMaxZoom}
        maxPolarAngle={Math.PI / 2.45}
        minPolarAngle={0.48}
        autoRotate={!interactive}
        autoRotateSpeed={0.32}
        target={[0, 0.8, 0]}
      />
    </>
  );
};

export const BhaktapurWorld: React.FC<{ interactive?: boolean }> = ({ interactive = true }) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100dvh',
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: interactive ? 'auto' : 'none',
      }}
    >
      <Canvas
        shadows
        orthographic
        camera={{ position: [34, 34, 34], zoom: 26, near: -200, far: 360 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <WorldSceneContent interactive={interactive} />
      </Canvas>
    </div>
  );
};
