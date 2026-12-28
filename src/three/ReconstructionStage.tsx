import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { MonumentConfig, MonumentPart, PartRotation, RestorationStageNum } from '../types/game';
import { getIsometricPlazaTextures, loadIsometricSprite } from './isometricSprites';
import { RestorationWorkshopEnv } from './RestorationWorkshopEnv';
import { InteractivePuzzleStage } from './InteractivePuzzleStage';
import { NewariLightingEnv } from './NewariLightingEnv';

const MONUMENT_SPRITES: Record<string, string> = {
  nyatapola: './sprites/nyatapola.jpg',
  bhairavnath: './sprites/bhairavnath.jpg',
  palace55: './sprites/palace55.jpg',
  dattatreya: './sprites/dattatreya.jpg',
  golden_gate: './sprites/golden_gate.jpg',
  pottery_square: './sprites/pottery_square.jpg',
};

interface LayerSlice {
  part: MonumentPart;
  vMin: number;
  vMax: number;
  yCenter: number;
  bandHeight: number;
  zOffset: number;
}

function buildLayerSlices(parts: MonumentPart[], totalHeight: number): LayerSlice[] {
  const ordered = parts.slice().sort((a, b) => a.order - b.order);
  const count = ordered.length;
  return ordered.map((part, idx) => {
    const vMin = idx / count;
    const vMax = (idx + 1) / count;
    const bandHeight = totalHeight / count;
    const yCenter = bandHeight * (idx + 0.5) + 0.15;
    return { part, vMin, vMax, yCenter, bandHeight, zOffset: idx * 0.012 };
  });
}

const ArchitecturalBand: React.FC<{
  texture: THREE.CanvasTexture;
  slice: LayerSlice;
  planeWidth: number;
  isPlaced: boolean;
  isHinted: boolean;
  isWrongFlash: boolean;
  mode: 'build' | 'before' | 'after';
  onSelectSlot?: (slotId: string) => void;
}> = ({ texture, slice, planeWidth, isPlaced, isHinted, isWrongFlash, mode, onSelectSlot }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(planeWidth, slice.bandHeight);
    const uv = geo.attributes.uv;
    uv.setXY(0, 0, slice.vMax);
    uv.setXY(1, 1, slice.vMax);
    uv.setXY(2, 0, slice.vMin);
    uv.setXY(3, 1, slice.vMin);
    uv.needsUpdate = true;
    return geo;
  }, [planeWidth, slice.bandHeight, slice.vMin, slice.vMax]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isPlaced || mode !== 'build') return;
    e.stopPropagation();
    onSelectSlot?.(slice.part.id);
  };

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        position={[0, slice.yCenter, slice.zOffset]}
        onClick={handleClick}
      >
        <meshBasicMaterial
          map={texture}
          color={
            isPlaced
              ? '#ffffff'
              : mode === 'before'
              ? '#7a6957'
              : isWrongFlash
              ? '#ff7878'
              : isHinted
              ? '#ffe082'
              : '#c9a675'
          }
          transparent
          opacity={isPlaced ? 1 : mode === 'before' ? 0.42 : 0.34}
          alphaTest={0.04}
          side={THREE.DoubleSide}
          depthWrite={isPlaced}
        />
      </mesh>
      {!isPlaced && mode === 'build' && (
        <Html position={[planeWidth * 0.38, slice.yCenter, slice.zOffset + 0.08]} center>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelectSlot?.(slice.part.id);
            }}
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              background: isHinted ? '#f59e0b' : 'rgba(54, 31, 19, 0.9)',
              border: '1.5px solid #ffd166',
              color: '#fff8e7',
              fontSize: '10px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {slice.part.order}
          </div>
        </Html>
      )}
    </group>
  );
};

/** Continuous golden sparkles rising around the completed monument */
const RevealSparkles: React.FC<{ active: boolean }> = ({ active }) => {
  const groupRef = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        angle: (i / 28) * Math.PI * 2,
        radius: 2.5 + (i % 4) * 1.1,
        speed: 0.55 + (i % 5) * 0.14,
        yOffset: (i % 6) * 1.25,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const s = seeds[i];
      const a = s.angle + t * s.speed;
      const y = (s.yOffset + t * 1.55) % 8.4;
      child.position.set(Math.cos(a) * s.radius, y, Math.sin(a) * s.radius);
      child.rotation.set(t * 2, t * 1.5, 0);
    });
  });

  if (!active) return null;
  return (
    <group ref={groupRef}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={1.6} />
        </mesh>
      ))}
    </group>
  );
};

interface ReconstructionStageProps {
  monument: MonumentConfig;
  placedPartIds: string[];
  mode: 'build' | 'before' | 'after';
  renderMode?: '3d' | 'art';
  activeStage?: RestorationStageNum;
  partRotation?: PartRotation;
  cinematicReveal?: boolean;
  selectedPartId?: string | null;
  draggingPartId?: string | null;
  hoveredSlotId?: string | null;
  hintPartId?: string | null;
  wrongSlotId?: string | null;
  inspectedIds?: string[];
  lastSnapBurst?: { pos: [number, number, number]; seq: number } | null;
  autoRotate?: boolean;
  onSelectPart?: (partId: string) => void;
  onSelectSlot?: (slotId: string) => void;
  onHoverSlot?: (slotId: string | null) => void;
  onDropOnSlot?: (partId: string, slotId: string) => void;
  onCancelDrag?: () => void;
  onInspectHotspot?: (hotspotId: string) => void;
  onDirectSnap?: (partId: string) => void;
}

const StageContent: React.FC<ReconstructionStageProps> = ({
  monument,
  placedPartIds,
  mode,
  renderMode = '3d',
  activeStage = 2,
  partRotation = 0,
  cinematicReveal = false,
  selectedPartId = null,
  hintPartId = null,
  wrongSlotId = null,
  inspectedIds = [],
  lastSnapBurst = null,
  autoRotate = false,
  onSelectPart,
  onSelectSlot,
  onInspectHotspot,
  onDirectSnap,
}) => {
  const plazaTextures = useMemo(() => getIsometricPlazaTextures(), []);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [spriteTex, setSpriteTex] = useState<THREE.CanvasTexture | null>(null);
  const [dragging3D, setDragging3D] = useState(false);

  useEffect(() => {
    let active = true;
    const url = MONUMENT_SPRITES[monument.id] ?? './sprites/nyatapola.jpg';
    loadIsometricSprite(url)
      .then((tex) => {
        if (active) setSpriteTex(tex);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [monument.id]);

  const totalHeight = 6.2;
  const planeWidth = 7.4;
  const slices = useMemo(() => buildLayerSlices(monument.parts, totalHeight), [monument.parts]);
  const effectivePlaced = useMemo(() => {
    if (mode === 'after' || cinematicReveal) return monument.parts.map((p) => p.id);
    if (mode === 'before') return [];
    return placedPartIds;
  }, [mode, cinematicReveal, monument.parts, placedPartIds]);

  const isFullyRestored = effectivePlaced.length >= monument.parts.length;
  const is3D = renderMode === '3d';

  return (
    <>
      {is3D ? (
        <>
          <NewariLightingEnv />
          <RestorationWorkshopEnv
            isRestored={isFullyRestored && mode === 'after'}
            cinematicReveal={cinematicReveal}
          />
          <InteractivePuzzleStage
            monument={monument}
            placedPartIds={placedPartIds}
            activeStage={activeStage}
            mode={mode}
            cinematicReveal={cinematicReveal}
            selectedPartId={selectedPartId}
            hintPartId={hintPartId}
            wrongSlotId={wrongSlotId}
            partRotation={partRotation}
            inspectedIds={inspectedIds}
            lastSnapBurst={lastSnapBurst}
            onSelectPart={(id) => onSelectPart?.(id)}
            onSelectSlot={(id) => onSelectSlot?.(id)}
            onInspectHotspot={(hid) => onInspectHotspot?.(hid)}
            onDragChange={setDragging3D}
            onDirectSnap={(id) => onDirectSnap?.(id)}
          />
        </>
      ) : (
        <>
          <color attach="background" args={['#d8b68c']} />
          <fog attach="fog" args={['#d8b68c', 18, 42]} />
          <hemisphereLight args={['#fff6d6', '#7a4d2f', 1.2]} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
            <circleGeometry args={[18, 48]} />
            <meshStandardMaterial map={plazaTextures.brickWalkway} roughness={0.9} />
          </mesh>
          {spriteTex && (
            <group position={[0, 0.05, 0]}>
              {slices.map((slice) => (
                <ArchitecturalBand
                  key={slice.part.id}
                  texture={spriteTex}
                  slice={slice}
                  planeWidth={planeWidth}
                  isPlaced={effectivePlaced.includes(slice.part.id)}
                  isHinted={hintPartId === slice.part.id}
                  isWrongFlash={wrongSlotId === slice.part.id}
                  mode={cinematicReveal ? 'after' : mode}
                  onSelectSlot={onSelectSlot}
                />
              ))}
            </group>
          )}
        </>
      )}

      <RevealSparkles active={cinematicReveal || (isFullyRestored && mode === 'after')} />

      <OrbitControls
        ref={controlsRef}
        enabled={!dragging3D}
        enablePan={true}
        autoRotate={autoRotate || cinematicReveal}
        autoRotateSpeed={cinematicReveal ? 2.8 : 0.85}
        minDistance={is3D ? 5.8 : 6.2}
        maxDistance={is3D ? 22 : 16}
        minAzimuthAngle={is3D ? -Infinity : -0.55}
        maxAzimuthAngle={is3D ? Infinity : 0.55}
        minPolarAngle={0.35}
        maxPolarAngle={1.48}
        target={is3D ? monument.cameraTarget : [0, 3.1, 0]}
      />
    </>
  );
};

export const ReconstructionStage: React.FC<ReconstructionStageProps> = (props) => {
  const is3D = (props.renderMode ?? '3d') === '3d';
  const camPos = is3D ? props.monument.cameraPosition : ([0, 3.8, 9.6] as [number, number, number]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        key={`${props.monument.id}_${is3D ? '3d' : 'art'}`}
        shadows
        camera={{ position: camPos, fov: 44 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <StageContent {...props} />
      </Canvas>
    </div>
  );
};
