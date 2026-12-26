import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { MonumentConfig, MonumentPart } from '../types/game';
import { getIsometricPlazaTextures, loadIsometricSprite } from './isometricSprites';

/** Maps each MonumentId to its hand-painted studio isometric illustration */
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
    const yCenter = -totalHeight / 2 + bandHeight * (idx + 0.5) + totalHeight / 2 + 0.15;
    return {
      part,
      vMin,
      vMax,
      yCenter,
      bandHeight,
      zOffset: idx * 0.012,
    };
  });
}

/** Single architectural horizontal band sliced cleanly from the hand-painted monument artwork */
const ArchitecturalBand: React.FC<{
  texture: THREE.CanvasTexture;
  slice: LayerSlice;
  planeWidth: number;
  isPlaced: boolean;
  isHighlighted: boolean;
  isHinted: boolean;
  isWrongFlash: boolean;
  isClickable: boolean;
  mode: 'build' | 'before' | 'after';
  onSelectSlot?: (slotId: string) => void;
  onHoverSlot?: (slotId: string | null) => void;
}> = ({
  texture,
  slice,
  planeWidth,
  isPlaced,
  isHighlighted,
  isHinted,
  isWrongFlash,
  isClickable,
  mode,
  onSelectSlot,
  onHoverSlot,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const animRef = useRef(isPlaced && mode === 'build' ? 0.05 : 1);

  // Create UV-mapped PlaneGeometry cropped strictly to [vMin, vMax] of the monument artwork
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(planeWidth, slice.bandHeight);
    const uv = geo.attributes.uv;
    // PlaneGeometry default UVs: top-left (0,1), top-right (1,1), bottom-left (0,0), bottom-right (1,0)
    uv.setXY(0, 0, slice.vMax);
    uv.setXY(1, 1, slice.vMax);
    uv.setXY(2, 0, slice.vMin);
    uv.setXY(3, 1, slice.vMin);
    uv.needsUpdate = true;
    return geo;
  }, [planeWidth, slice.bandHeight, slice.vMin, slice.vMax]);

  const borderGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(planeWidth * 0.72, slice.bandHeight * 0.88, 0.08);
    return new THREE.EdgesGeometry(box);
  }, [planeWidth, slice.bandHeight]);

  useEffect(() => {
    if (isPlaced && mode === 'build') {
      animRef.current = 0.05;
    }
  }, [isPlaced, mode]);

  useFrame(({ clock }, delta) => {
    if (!meshRef.current) return;
    if (isPlaced) {
      if (animRef.current < 1) {
        animRef.current = Math.min(1, animRef.current + delta * 3.4);
        const t = animRef.current;
        const ease = 1 - Math.pow(1 - t, 3);
        const bounce = 1 + Math.sin(t * Math.PI) * 0.07;
        meshRef.current.scale.set(bounce, ease * bounce, 1);
        meshRef.current.position.y = slice.yCenter + (1 - ease) * 0.65;
      } else {
        meshRef.current.scale.set(1, 1, 1);
        meshRef.current.position.y = slice.yCenter;
      }
    } else {
      const pulse = 1 + Math.sin(clock.getElapsedTime() * (isHinted ? 6 : 2.8)) * 0.015;
      meshRef.current.scale.set(pulse, pulse, 1);
      meshRef.current.position.y = slice.yCenter;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isPlaced || mode !== 'build') return;
    e.stopPropagation();
    onSelectSlot?.(slice.part.id);
  };

  // Visual style per state:
  // - Placed / After: Full vibrant hand-painted artwork
  // - Before: Weathered sepia faded ghost
  // - Unplaced slot in Build mode: Translucent golden blueprint + crisp pulsing architectural outline
  const tintColor = isPlaced
    ? '#ffffff'
    : mode === 'before'
    ? '#7a6957'
    : isWrongFlash
    ? '#ff7878'
    : isHinted
    ? '#ffe082'
    : isHighlighted
    ? '#ffd166'
    : '#c9a675';

  const opacity = isPlaced
    ? 1
    : mode === 'before'
    ? 0.42
    : isWrongFlash
    ? 0.68
    : isHinted
    ? 0.58
    : isHighlighted
    ? 0.52
    : 0.28;

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        position={[0, slice.yCenter, slice.zOffset]}
        userData={!isPlaced && mode === 'build' ? { slotId: slice.part.id } : undefined}
        onClick={handleClick}
        onPointerOver={(e) => {
          if (isPlaced || mode !== 'build') return;
          e.stopPropagation();
          onHoverSlot?.(slice.part.id);
          if (isClickable) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          if (isPlaced || mode !== 'build') return;
          onHoverSlot?.(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <meshBasicMaterial
          map={texture}
          color={tintColor}
          transparent
          opacity={opacity}
          alphaTest={0.04}
          side={THREE.DoubleSide}
          depthWrite={isPlaced}
        />
      </mesh>

      {/* Glowing golden architectural blueprint frame + subtle tier badge for unplaced slots */}
      {!isPlaced && mode === 'build' && (
        <>
          <lineSegments
            geometry={borderGeo}
            position={[0, slice.yCenter, slice.zOffset + 0.06]}
          >
            <lineBasicMaterial
              color={isWrongFlash ? '#ff5252' : isHinted || isHighlighted ? '#ffe082' : '#d4a14a'}
              transparent
              opacity={isHinted || isHighlighted || isWrongFlash ? 0.95 : 0.5}
            />
          </lineSegments>
          <Html
            position={[planeWidth * 0.38, slice.yCenter, slice.zOffset + 0.08]}
            center
            zIndexRange={[10, 0]}
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                onSelectSlot?.(slice.part.id);
              }}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: isWrongFlash
                  ? '#dc2626'
                  : isHinted || isHighlighted
                  ? '#f59e0b'
                  : 'rgba(54, 31, 19, 0.88)',
                border: '1.5px solid #ffd166',
                color: '#fff8e7',
                fontSize: '11px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 3px 10px rgba(0,0,0,0.4)',
              }}
              title={slice.part.name.en}
            >
              {slice.part.order}
            </div>
          </Html>
        </>
      )}
    </group>
  );
};

/** Bamboo scaffolding frame around damaged/uncompleted monuments */
const RestorationScaffolding: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const hw = width * 0.36;
  const rungs = [height * 0.22, height * 0.48, height * 0.74];
  return (
    <group position={[0, 0.15, 0.22]}>
      {[-hw, hw].map((x, i) => (
        <mesh key={i} position={[x, height * 0.46, 0]}>
          <cylinderGeometry args={[0.045, 0.055, height * 0.92, 6]} />
          <meshStandardMaterial color="#c49b59" roughness={0.85} />
        </mesh>
      ))}
      {rungs.map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, hw * 2.15, 6]} />
          <meshStandardMaterial color="#b58c4b" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
};

interface DragDropRaycasterProps {
  draggingPartId: string | null;
  onHoverSlot: (slotId: string | null) => void;
  onDropOnSlot: (partId: string, slotId: string) => void;
  onCancelDrag: () => void;
}

const DragDropRaycaster: React.FC<DragDropRaycasterProps> = ({
  draggingPartId,
  onHoverSlot,
  onDropOnSlot,
  onCancelDrag,
}) => {
  const { camera, scene, gl } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointer = useMemo(() => new THREE.Vector2(), []);
  const hoveredRef = useRef<string | null>(null);

  useEffect(() => {
    if (!draggingPartId) {
      hoveredRef.current = null;
      return;
    }

    const pickSlot = (clientX: number, clientY: number): string | null => {
      const rect = gl.domElement.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        return null;
      }
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const hit of hits) {
        const slotId = hit.object.userData?.slotId as string | undefined;
        if (slotId) return slotId;
      }
      return null;
    };

    const handleMove = (e: PointerEvent) => {
      const slot = pickSlot(e.clientX, e.clientY);
      if (slot !== hoveredRef.current) {
        hoveredRef.current = slot;
        onHoverSlot(slot);
      }
    };

    const handleUp = (e: PointerEvent) => {
      const slot = pickSlot(e.clientX, e.clientY);
      if (slot) {
        onDropOnSlot(draggingPartId, slot);
      } else {
        onCancelDrag();
      }
      hoveredRef.current = null;
      onHoverSlot(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [draggingPartId, camera, scene, gl, raycaster, pointer, onHoverSlot, onDropOnSlot, onCancelDrag]);

  return null;
};

interface ReconstructionStageProps {
  monument: MonumentConfig;
  placedPartIds: string[];
  mode: 'build' | 'before' | 'after';
  selectedPartId?: string | null;
  draggingPartId?: string | null;
  hoveredSlotId?: string | null;
  hintPartId?: string | null;
  wrongSlotId?: string | null;
  autoRotate?: boolean;
  onSelectSlot?: (slotId: string) => void;
  onHoverSlot?: (slotId: string | null) => void;
  onDropOnSlot?: (partId: string, slotId: string) => void;
  onCancelDrag?: () => void;
}

const StageContent: React.FC<ReconstructionStageProps> = ({
  monument,
  placedPartIds,
  mode,
  selectedPartId,
  draggingPartId,
  hoveredSlotId,
  hintPartId,
  wrongSlotId,
  autoRotate = false,
  onSelectSlot,
  onHoverSlot,
  onDropOnSlot,
  onCancelDrag,
}) => {
  const plazaTextures = useMemo(() => getIsometricPlazaTextures(), []);
  const [spriteTex, setSpriteTex] = useState<THREE.CanvasTexture | null>(null);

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
    if (mode === 'after') return monument.parts.map((p) => p.id);
    if (mode === 'before') return [];
    return placedPartIds;
  }, [mode, monument.parts, placedPartIds]);

  const isFullyRestored = effectivePlaced.length >= monument.parts.length;
  const activePart = draggingPartId || selectedPartId;

  return (
    <>
      {/* Warm golden sunlit parchment-sky atmosphere */}
      <color attach="background" args={['#e8d9bc']} />
      <fog attach="fog" args={['#e8d9bc', 18, 42]} />

      <hemisphereLight args={['#fff9eb', '#8c6947', 1.2]} />
      <directionalLight position={[10, 18, 12]} intensity={1.3} color="#fff0d1" />

      {/* Hand-painted Bhaktapur Stone Courtyard Floor & Mandala */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[18, 48]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[6.4, 6.4]} />
        <meshBasicMaterial map={plazaTextures.mandalaInlay} transparent opacity={0.65} />
      </mesh>

      {/* Layered Hand-Painted Isometric Monument */}
      {spriteTex && (
        <group position={[0, 0.05, 0]}>
          {slices.map((slice) => {
            const isPlaced = effectivePlaced.includes(slice.part.id);
            return (
              <ArchitecturalBand
                key={slice.part.id}
                texture={spriteTex}
                slice={slice}
                planeWidth={planeWidth}
                isPlaced={isPlaced}
                isHighlighted={hoveredSlotId === slice.part.id}
                isHinted={hintPartId === slice.part.id}
                isWrongFlash={wrongSlotId === slice.part.id}
                isClickable={!!activePart}
                mode={mode}
                onSelectSlot={onSelectSlot}
                onHoverSlot={onHoverSlot}
              />
            );
          })}

          {/* Show bamboo restoration scaffolding until fully restored */}
          {!isFullyRestored && <RestorationScaffolding width={planeWidth} height={totalHeight} />}
        </group>
      )}

      {mode === 'build' && onHoverSlot && onDropOnSlot && onCancelDrag && (
        <DragDropRaycaster
          draggingPartId={draggingPartId ?? null}
          onHoverSlot={onHoverSlot}
          onDropOnSlot={onDropOnSlot}
          onCancelDrag={onCancelDrag}
        />
      )}

      <OrbitControls
        enabled={!draggingPartId}
        enablePan={true}
        autoRotate={autoRotate}
        autoRotateSpeed={0.8}
        minDistance={6.2}
        maxDistance={15}
        minAzimuthAngle={-0.55}
        maxAzimuthAngle={0.55}
        minPolarAngle={0.85}
        maxPolarAngle={1.48}
        target={[0, 3.1, 0]}
      />
    </>
  );
};

export const ReconstructionStage: React.FC<ReconstructionStageProps> = (props) => {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        key={props.monument.id}
        camera={{ position: [0, 3.8, 9.6], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, toneMappingExposure: 1.04 }}
      >
        <StageContent {...props} />
      </Canvas>
    </div>
  );
};
