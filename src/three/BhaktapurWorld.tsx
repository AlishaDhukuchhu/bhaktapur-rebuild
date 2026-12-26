import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard, Edges, Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { MonumentId } from '../types/game';
import { useGameStore } from '../store/gameStore';
import { NewariTownspeople } from './NewariTownspeople';
import { getIsometricPlazaTextures, loadIsometricSprite } from './isometricSprites';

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
  { id: 'ward1', label: { en: 'Ward 1: Dudhpati', ne: 'वडा १: दूधपाटी' }, shortLabel: { en: 'W1 Dudhpati', ne: 'वडा १' }, worldPos: [-26, 0, 4], x: 15, y: 63, zoom: 34 },
  { id: 'ward2', label: { en: 'Ward 2: Byasi', ne: 'वडा २: ब्यासी' }, shortLabel: { en: 'W2 Byasi', ne: 'वडा २' }, worldPos: [-21, 0, -12], x: 17, y: 22, zoom: 34 },
  { id: 'ward3', label: { en: 'Ward 3: Durbar Sq.', ne: 'वडा ३: दरबार क्षेत्र' }, shortLabel: { en: 'W3 Durbar', ne: 'वडा ३' }, worldPos: [-14, 0, -5], x: 34, y: 39, zoom: 36 },
  { id: 'ward4', label: { en: 'Ward 4: Pottery Sq.', ne: 'वडा ४: कुमाले टोल' }, shortLabel: { en: 'W4 Pottery', ne: 'वडा ४' }, worldPos: [-9.5, 0, 9.5], x: 34, y: 82, zoom: 38 },
  { id: 'ward5', label: { en: 'Ward 5: Taumadhi Sq.', ne: 'वडा ५: तौमढी चोक' }, shortLabel: { en: 'W5 Taumadhi', ne: 'वडा ५' }, worldPos: [1, 0, -3], x: 54, y: 52, zoom: 36 },
  { id: 'ward6', label: { en: 'Ward 6: Inacho', ne: 'वडा ६: इनाचो' }, shortLabel: { en: 'W6 Inacho', ne: 'वडा ६' }, worldPos: [11, 0, -4], x: 68, y: 34, zoom: 34 },
  { id: 'ward7', label: { en: 'Ward 7: Dattatraya Sq.', ne: 'वडा ७: दत्तात्रेय चोक' }, shortLabel: { en: 'W7 Dattatraya', ne: 'वडा ७' }, worldPos: [18, 0, -1], x: 79, y: 60, zoom: 38 },
  { id: 'ward8', label: { en: 'Ward 8: Chyamasingh', ne: 'वडा ८: च्यामासिंह' }, shortLabel: { en: 'W8 Chyamasingh', ne: 'वडा ८' }, worldPos: [26, 0, 5], x: 89, y: 74, zoom: 34 },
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

/** 3D World positions & hand-painted sprite dimensions for all 6 Bhaktapur monuments */
const MONUMENT_WORLD_PLACEMENT: Record<
  MonumentId,
  { pos: [number, number, number]; width: number; height: number; sprite: string }
> = {
  nyatapola: { pos: [-1.5, 0, -5.5], width: 8.6, height: 8.6, sprite: './sprites/nyatapola.jpg' },
  bhairavnath: { pos: [5.5, 0, -2.5], width: 7.4, height: 6.4, sprite: './sprites/bhairavnath.jpg' },
  palace55: { pos: [-16.5, 0, -7.2], width: 8.8, height: 6.8, sprite: './sprites/palace55.jpg' },
  golden_gate: { pos: [-10.5, 0, -5.2], width: 5.6, height: 5.4, sprite: './sprites/golden_gate.jpg' },
  dattatreya: { pos: [18, 0, -2.2], width: 7.4, height: 7.4, sprite: './sprites/dattatreya.jpg' },
  pottery_square: { pos: [-9.5, 0, 9.5], width: 8.4, height: 6.4, sprite: './sprites/pottery_square.jpg' },
};

/** Hand-painted 2.5D Isometric Monument standing in 3D space with real 3D bamboo scaffolding & shadow */
const Illustrated3DMonument: React.FC<{
  id: MonumentId;
  interactive: boolean;
}> = ({ id, interactive }) => {
  const placement = MONUMENT_WORLD_PLACEMENT[id];
  const monument = MONUMENTS[id];
  const language = useGameStore((s) => s.language);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const progress = useGameStore((s) => s.progress);
  const openMonument = useGameStore((s) => s.openMonument);

  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  const [hovered, setHovered] = useState(false);

  const prog = progress[id];
  const isUnlocked = unlockedMonuments.includes(id);
  const isCompleted = prog.completed;

  useEffect(() => {
    let mounted = true;
    loadIsometricSprite(placement.sprite)
      .then((t) => {
        if (mounted) setTex(t);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [placement.sprite]);

  return (
    <group position={placement.pos}>
      {/* Soft grounded 3D shadow pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[placement.width * 0.42, 24]} />
        <meshBasicMaterial
          color={isCompleted ? '#3d2a16' : '#2a1c12'}
          transparent
          opacity={hovered ? 0.42 : 0.28}
        />
      </mesh>

      {/* Hand-painted Isometric Monument Cutout facing the 3D camera */}
      {tex && (
        <Billboard follow lockX={false} lockY={false} lockZ={false} position={[0, placement.height * 0.44, 0]}>
          <mesh
            onClick={(e) => {
              if (!interactive || !isUnlocked) return;
              e.stopPropagation();
              openMonument(id);
            }}
            onPointerOver={(e) => {
              if (!interactive || !isUnlocked) return;
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }}
          >
            <planeGeometry args={[placement.width, placement.height]} />
            <meshBasicMaterial
              map={tex}
              transparent
              alphaTest={0.05}
              color={isCompleted ? '#ffffff' : isUnlocked ? (hovered ? '#fff7e0' : '#e8dcc8') : '#b5a899'}
            />
          </mesh>
        </Billboard>
      )}

      {/* Real 3D Bamboo Scaffolding framing all 4 corners around unrestored monuments */}
      {!isCompleted && (
        <group position={[0, 0, 0]}>
          {[
            [-placement.width * 0.27, 2.0, 1.75],
            [placement.width * 0.27, 2.0, 1.75],
            [-placement.width * 0.27, 2.0, -1.75],
            [placement.width * 0.27, 2.0, -1.75],
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]} castShadow>
              <cylinderGeometry args={[0.055, 0.065, 4.0, 6]} />
              <meshStandardMaterial color="#c49b59" roughness={0.85} />
            </mesh>
          ))}
          {[1.1, 2.3, 3.4].map((y, i) => (
            <group key={i} position={[0, y, 0]}>
              <mesh position={[0, 0, 1.75]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.04, 0.04, placement.width * 0.56, 6]} />
                <meshStandardMaterial color="#b58c4b" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0, -1.75]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.04, 0.04, placement.width * 0.56, 6]} />
                <meshStandardMaterial color="#b58c4b" roughness={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Floating Rounded Gold "Restore" / "Restored" Badge */}
      {interactive && (
        <Html position={[0, placement.height * 0.9, 0]} center zIndexRange={[10, 0]}>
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
              padding: '4px 12px',
              borderRadius: '999px',
              border: isCompleted
                ? '1.5px solid #ffd166'
                : isUnlocked
                ? '1.5px solid #f2c96b'
                : '1px solid rgba(255,255,255,0.32)',
              background: isCompleted
                ? 'linear-gradient(180deg, #2b693f 0%, #194226 100%)'
                : isUnlocked
                ? 'linear-gradient(180deg, #99491d 0%, #5c260c 100%)'
                : 'rgba(42, 28, 20, 0.84)',
              color: isUnlocked ? '#fff8e7' : '#cbb8a3',
              fontSize: '11px',
              fontWeight: 800,
              cursor: isUnlocked ? 'pointer' : 'not-allowed',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 14px rgba(24, 10, 4, 0.5)',
              fontFamily: 'inherit',
            }}
          >
            <span>
              {isCompleted
                ? `★ ${monument.name[language]}`
                : isUnlocked
                ? language === 'en'
                  ? `Restore • ${monument.name.en}`
                  : `पुनर्निर्माण • ${monument.name.ne}`
                : `🔒 ${monument.name[language]}`}
            </span>
          </button>
        </Html>
      )}
    </group>
  );
};

/** Hand-painted Newari Townhouse standing in 3D space */
const IllustratedNewariHouse: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let mounted = true;
    loadIsometricSprite('./sprites/newari_house.jpg')
      .then((t) => {
        if (mounted) setTex(t);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  if (!tex) return null;
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[2.1 * scale, 16]} />
        <meshBasicMaterial color="#2b1a0e" transparent opacity={0.24} />
      </mesh>
      <Billboard position={[0, 2.3 * scale, 0]}>
        <mesh>
          <planeGeometry args={[5.2 * scale, 5.2 * scale]} />
          <meshBasicMaterial map={tex} transparent alphaTest={0.05} />
        </mesh>
      </Billboard>
    </group>
  );
};

/** Ward 1: Dudhpati Siddha Pokhari Pond with gently shimmering 3D water */
const SiddhaPokhariPond: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const waterRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.emissiveIntensity = 0.08 + Math.sin(clock.getElapsedTime() * 1.8) * 0.04;
    }
  });
  return (
    <group position={position}>
      {/* Brick-rimmed pond walls */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.24, 6.8]} />
        <meshStandardMaterial color="#a64b2e" roughness={0.88} />
        <Edges threshold={25} color="#4a2212" />
      </mesh>
      {/* Shimmering turquoise-teal pond water */}
      <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.4, 5.8]} />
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

/** Ward 8: Chyamasingh Hanumante River & Arched Brick Bridge */
const HanumanteRiver: React.FC = () => (
  <group position={[29, 0, 4]} rotation={[0, -0.35, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
      <planeGeometry args={[4.8, 36]} />
      <meshStandardMaterial color="#5c96a3" roughness={0.28} metalness={0.15} />
    </mesh>
    {/* Traditional arched brick footbridge */}
    <mesh position={[0, 0.35, 1.5]} castShadow receiveShadow>
      <boxGeometry args={[5.8, 0.42, 2.2]} />
      <meshStandardMaterial color="#b35334" roughness={0.86} />
      <Edges threshold={25} color="#4a2212" />
    </mesh>
  </group>
);

/** Ornate golden-roofed Newari stone street lantern */
const PagodaStreetLantern: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.5, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.16, 1.0, 6]} />
      <meshStandardMaterial color="#8f8172" roughness={0.88} />
    </mesh>
    <mesh position={[0, 1.12, 0]}>
      <boxGeometry args={[0.26, 0.28, 0.26]} />
      <meshStandardMaterial color="#ffe082" emissive="#f59e0b" emissiveIntensity={0.95} />
    </mesh>
    <mesh position={[0, 1.38, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.34, 0.28, 4]} />
      <meshStandardMaterial color="#d4a14a" metalness={0.65} roughness={0.3} />
    </mesh>
  </group>
);

/** Lush courtyard tree */
const CourtyardTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.9, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.28, 1.8, 8]} />
      <meshStandardMaterial color="#593a24" roughness={0.92} />
    </mesh>
    <mesh position={[0, 2.3, 0]} castShadow>
      <dodecahedronGeometry args={[1.3, 1]} />
      <meshStandardMaterial color="#598a3b" roughness={0.86} />
    </mesh>
    <mesh position={[0.62, 1.95, 0.38]} castShadow>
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

/** Smoothly flies Orthographic Isometric Camera ONLY when requested, immediately yielding to user pan/zoom */
const WardCameraRig: React.FC<{ controlsRef: React.RefObject<OrbitControlsImpl | null> }> = ({
  controlsRef,
}) => {
  const { camera } = useThree();
  const activeDistrict = useGameStore((s) => s.activeDistrict);
  const cameraDistanceGoal = useGameStore((s) => s.cameraDistanceGoal);
  const cameraActionSeq = useGameStore((s) => s.cameraActionSeq);
  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const animatingRef = useRef(false);
  const lastSeqRef = useRef(0);

  // Start camera animation ONLY when a new UI camera command occurs
  useEffect(() => {
    if (cameraActionSeq !== lastSeqRef.current) {
      lastSeqRef.current = cameraActionSeq;
      animatingRef.current = true;
    }
  }, [cameraActionSeq]);

  // Immediately yield control back to the player when they manually pan/orbit/zoom
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stopAnim = () => {
      animatingRef.current = false;
    };
    controls.addEventListener('start', stopAnim);
    return () => {
      controls.removeEventListener('start', stopAnim);
    };
  }, [controlsRef]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !animatingRef.current) return;
    const step = Math.min(1, delta * 5.2);

    const ward = BHAKTAPUR_WARDS.find((w) => w.id === activeDistrict);
    if (ward) {
      targetVec.set(ward.worldPos[0], 1.2, ward.worldPos[2]);
    } else {
      targetVec.set(0, 1.2, 0);
    }

    controls.target.lerp(targetVec, step);
    const targetDone = controls.target.distanceTo(targetVec) < 0.12;

    let zoomDone = true;
    if (cameraDistanceGoal != null && camera instanceof THREE.OrthographicCamera) {
      const desiredZoom = THREE.MathUtils.clamp(62 - cameraDistanceGoal * 1.25, 16, 54);
      if (Math.abs(camera.zoom - desiredZoom) > 0.18) {
        camera.zoom = THREE.MathUtils.lerp(camera.zoom, desiredZoom, step);
        camera.updateProjectionMatrix();
        zoomDone = false;
      }
    }

    controls.update();

    if (targetDone && zoomDone) {
      animatingRef.current = false;
    }
  });

  return null;
};

const WorldSceneContent: React.FC<{ interactive: boolean }> = ({ interactive }) => {
  const plazaTextures = useMemo(() => getIsometricPlazaTextures(), []);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const language = useGameStore((s) => s.language);
  const activeDistrict = useGameStore((s) => s.activeDistrict);
  const focusDistrict = useGameStore((s) => s.focusDistrict);

  const houses: { pos: [number, number, number]; scale: number }[] = [
    { pos: [-22, 0, -13], scale: 1.0 },
    { pos: [-16, 0, -14], scale: 0.95 },
    { pos: [-8, 0, -13], scale: 1.0 },
    { pos: [4, 0, -13], scale: 1.05 },
    { pos: [12, 0, -11], scale: 1.0 },
    { pos: [22, 0, -10], scale: 0.95 },
    { pos: [11, 0, 7], scale: 0.95 },
    { pos: [22, 0, 8], scale: 1.0 },
    { pos: [-21, 0, 12], scale: 0.95 },
    { pos: [1, 0, 12], scale: 1.0 },
  ];

  const lanterns: [number, number, number][] = [
    [-12, 0, -1],
    [-4, 0, 1],
    [4, 0, 1],
    [13, 0, -1],
    [-14, 0, 6],
    [22, 0, 2],
  ];

  return (
    <>
      <color attach="background" args={['#8fb05c']} />

      <hemisphereLight args={['#fff8ea', '#7d5b3e', 1.2]} />
      <directionalLight
        position={[28, 42, 24]}
        intensity={1.75}
        color="#fff1d6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
      />
      <directionalLight position={[-20, 16, -16]} intensity={0.42} color="#ffd9a8" />

      {/* Outer Golden-Green Terraced Rice Fields & Farmland */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]} receiveShadow>
        <planeGeometry args={[160, 120]} />
        <meshStandardMaterial map={plazaTextures.flowerGrass} roughness={0.95} />
      </mesh>

      {/* Golden Rice Paddy Terraces along Upper & Eastern Edges */}
      {[
        { pos: [-18, -0.11, -21], size: [22, 10] },
        { pos: [12, -0.11, -21], size: [26, 10] },
        { pos: [36, -0.11, 2], size: [12, 26] },
      ].map((f, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={f.pos as [number, number, number]} receiveShadow>
          <planeGeometry args={f.size as [number, number]} />
          <meshStandardMaterial color="#d4b857" roughness={0.94} />
        </mesh>
      ))}

      {/* Warm Terracotta Brick Ancient City Footprint spanning Wards 1–8 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[64, 34]} />
        <meshStandardMaterial map={plazaTextures.brickWalkway} roughness={0.9} />
      </mesh>

      {/* Pale Flagstone Historic Squares (Durbar, Taumadhi, Dattatreya) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-13, -0.04, -4]} receiveShadow>
        <planeGeometry args={[14, 12]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.86} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.04, -2]} receiveShadow>
        <planeGeometry args={[15, 13]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.86} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[18, -0.04, -1]} receiveShadow>
        <planeGeometry args={[11, 10]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.86} />
      </mesh>

      {/* Painted Lotus Mandala Courtyard Inlays */}
      {[
        [-13, -0.02, -3],
        [1, -0.02, -1],
        [18, -0.02, 1],
      ].map((pos, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={pos as [number, number, number]}>
          <planeGeometry args={[3.6, 3.6]} />
          <meshBasicMaterial map={plazaTextures.mandalaInlay} transparent opacity={0.78} />
        </mesh>
      ))}

      {/* Ward 1: Dudhpati Water Tank & Ward 8: Hanumante River */}
      <SiddhaPokhariPond position={[-26, 0, 4]} />
      <HanumanteRiver />

      {/* Hand-Painted Newari Townhouses across Wards 1–8 */}
      {houses.map((h, i) => (
        <IllustratedNewariHouse key={i} position={h.pos} scale={h.scale} />
      ))}

      {/* Ornate Golden Street Lanterns & Trees */}
      {lanterns.map((pos, i) => (
        <PagodaStreetLantern key={i} position={pos} />
      ))}
      {[
        [-29, 0, 0],
        [-22, 0, 8],
        [-5, 0, 13],
        [14, 0, 11],
        [24, 0, -5],
        [-26, 0, -9],
      ].map((pos, i) => (
        <CourtyardTree key={i} position={pos as [number, number, number]} scale={0.95 + (i % 3) * 0.12} />
      ))}

      {/* Fluttering Prayer Flags */}
      <PrayerFlagLine start={[-10.5, 5.2, -5.2]} end={[-1.5, 6.4, -5.5]} />
      <PrayerFlagLine start={[-1.5, 6.4, -5.5]} end={[5.5, 5.4, -2.5]} />

      {/* REAL-TIME ANIMATED 3D NEWARI PEOPLE WALKING, WORKING, SPINNING POTTERY, FLYING KITES, BUTTERFLIES & PIGEONS */}
      <NewariTownspeople />

      {/* All 6 Hand-Painted Isometric Monuments Standing in 3D with Bamboo Scaffolding */}
      {MONUMENT_ORDER.map((id) => (
        <Illustrated3DMonument key={id} id={id} interactive={interactive} />
      ))}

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

      <WardCameraRig controlsRef={controlsRef} />

      <OrbitControls
        ref={controlsRef}
        enablePan={true}
        minZoom={16}
        maxZoom={56}
        maxPolarAngle={Math.PI / 2.5}
        minPolarAngle={0.48}
        autoRotate={!interactive}
        autoRotateSpeed={0.32}
        target={[0, 1.2, 0]}
      />
    </>
  );
};

export const BhaktapurWorld: React.FC<{ interactive?: boolean }> = ({ interactive = true }) => {
  return (
    <div style={{ width: '100%', height: '100dvh', position: 'fixed', inset: 0, zIndex: 1 }}>
      <Canvas
        shadows
        orthographic
        camera={{ position: [28, 28, 28], zoom: 24, near: -120, far: 260 }}
        dpr={[1, 2]}
        gl={{ antialias: true, toneMappingExposure: 1.06 }}
      >
        <WorldSceneContent interactive={interactive} />
      </Canvas>
    </div>
  );
};
