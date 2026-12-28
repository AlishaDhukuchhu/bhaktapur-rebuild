import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  InspectionHotspot,
  MonumentConfig,
  MonumentPart,
  PartRotation,
  RestorationStageNum,
} from '../types/game';
import { PartMesh } from './PartMesh';
import { useGameStore } from '../store/gameStore';

/** Glowing 3D inspection orb on the damaged monument during Stage 1 */
const HotspotOrb: React.FC<{
  hotspot: InspectionHotspot;
  inspected: boolean;
  onInspect: () => void;
}> = ({ hotspot, inspected, onInspect }) => {
  const orbRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const language = useGameStore((s) => s.language);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (orbRef.current) {
      orbRef.current.scale.setScalar(1 + Math.sin(t * 4) * 0.14);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.4;
      ringRef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.18);
    }
  });

  return (
    <group position={hotspot.position}>
      <mesh
        ref={orbRef}
        onClick={(e) => {
          e.stopPropagation();
          onInspect();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.32, 16, 16]} />
        <meshStandardMaterial
          color={inspected ? '#6ee7a0' : '#ffd166'}
          emissive={inspected ? '#22c55e' : '#f59e0b'}
          emissiveIntensity={inspected ? 1.0 : 1.7}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.56, 20]} />
        <meshBasicMaterial
          color={inspected ? '#6ee7a0' : '#ffd166'}
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Html position={[0, 0.72, 0]} center zIndexRange={[12, 0]}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onInspect();
          }}
          style={{
            padding: '3px 9px',
            borderRadius: '999px',
            border: inspected ? '1.5px solid #6ee7a0' : '1.5px solid #ffd166',
            background: inspected ? 'rgba(24, 72, 42, 0.92)' : 'rgba(54, 28, 12, 0.92)',
            color: inspected ? '#a7f3d0' : '#ffdf8e',
            fontSize: '10px',
            fontWeight: 800,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontFamily: 'inherit',
            boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
          }}
        >
          {inspected ? '✓ ' : '🔍 '}
          {hotspot.title[language]}
        </button>
      </Html>
    </group>
  );
};

/** Golden magnetic particle burst triggered whenever a piece snaps into place */
const SnapBurstParticles: React.FC<{ burst: { pos: [number, number, number]; seq: number } | null }> = ({
  burst,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const ageRef = useRef(99);
  const lastSeqRef = useRef(0);
  const dirs = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const elev = ((i % 3) - 1) * 0.6;
        return new THREE.Vector3(Math.cos(a) * 2.2, 1.2 + elev, Math.sin(a) * 2.2);
      }),
    []
  );

  useEffect(() => {
    if (burst && burst.seq !== lastSeqRef.current) {
      lastSeqRef.current = burst.seq;
      ageRef.current = 0;
    }
  }, [burst]);

  useFrame((_, delta) => {
    if (!groupRef.current || !burst) return;
    ageRef.current += delta;
    const t = ageRef.current;
    const visible = t < 0.9;
    groupRef.current.visible = visible;
    if (!visible) return;
    groupRef.current.children.forEach((c, i) => {
      const d = dirs[i];
      c.position.set(d.x * t * 1.4, d.y * t * 1.4 - t * t * 1.6, d.z * t * 1.4);
      const s = Math.max(0.01, 1 - t / 0.9);
      c.scale.setScalar(s);
    });
  });

  if (!burst) return null;
  return (
    <group ref={groupRef} position={burst.pos}>
      {dirs.map((_, i) => (
        <mesh key={i}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={1.8} />
        </mesh>
      ))}
    </group>
  );
};

/** Interactive floating exploded 3D architectural piece supporting drag, rotate, nudge & snap */
const FloatingExplodedPiece: React.FC<{
  part: MonumentPart;
  isSelected: boolean;
  isHinted: boolean;
  partRotation: PartRotation;
  onSelect: () => void;
  onDragChange: (dragging: boolean) => void;
  onSnapAttempt: () => void;
}> = ({ part, isSelected, isHinted, partRotation, onSelect, onDragChange, onSnapAttempt }) => {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3(...part.explodedOffset));
  const currentYaw = useRef(((isSelected ? partRotation : 90) * Math.PI) / 180);
  const draggingRef = useRef(false);
  const dragPlane = useMemo(() => new THREE.Plane(), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointer = useMemo(() => new THREE.Vector2(), []);
  const hitPoint = useMemo(() => new THREE.Vector3(), []);
  const [nearSlot, setNearSlot] = useState(false);

  // Smoothly allow dragging in 3D space across a camera-facing plane through the piece
  useEffect(() => {
    if (!isSelected) return;

    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const rect = gl.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
        // Magnetic pull when within 1.85 units of target slot
        const target = new THREE.Vector3(...part.position);
        const dist = hitPoint.distanceTo(target);
        if (dist < 1.85) {
          currentPos.current.lerp(target, 0.55);
          setNearSlot(true);
        } else {
          currentPos.current.copy(hitPoint);
          setNearSlot(false);
        }
      }
    };

    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      onDragChange(false);
      const target = new THREE.Vector3(...part.position);
      if (currentPos.current.distanceTo(target) < 2.2) {
        onSnapAttempt();
      }
      setNearSlot(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isSelected, camera, gl, dragPlane, raycaster, pointer, hitPoint, part.position, onDragChange, onSnapAttempt]);

  // Subtle keyboard 3D nudge when selected (WASD / Arrows move toward/around target)
  useEffect(() => {
    if (!isSelected) return;
    const onKey = (e: KeyboardEvent) => {
      const step = 0.55;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') currentPos.current.x -= step;
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') currentPos.current.x += step;
      else if (e.code === 'ArrowUp' || e.code === 'KeyW') currentPos.current.y += step;
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') currentPos.current.y -= step;
      else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onSnapAttempt();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSelected, onSnapAttempt]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    // Glide back smoothly to explodedOffset when not dragging & not near target
    if (!draggingRef.current) {
      const rest = new THREE.Vector3(
        part.explodedOffset[0],
        part.explodedOffset[1] + Math.sin(t * 1.9 + part.order) * 0.16,
        part.explodedOffset[2]
      );
      if (!isSelected) {
        currentPos.current.lerp(rest, Math.min(1, delta * 3.5));
      } else if (nearSlot) {
        currentPos.current.lerp(new THREE.Vector3(...part.position), Math.min(1, delta * 6));
      }
    }

    groupRef.current.position.copy(currentPos.current);

    // Smooth damped rotation
    const targetYaw = isSelected ? (partRotation * Math.PI) / 180 : t * 0.28 + part.order;
    let diff = targetYaw - currentYaw.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    currentYaw.current += diff * Math.min(1, delta * (isSelected ? 12 : 3));
    groupRef.current.rotation.y = currentYaw.current;
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!isSelected) {
      onSelect();
      return;
    }
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), currentPos.current);
    draggingRef.current = true;
    onDragChange(true);
  };

  const scale = isSelected ? 0.86 : 0.62;
  const aligned = partRotation === 0;

  return (
    <group
      ref={groupRef}
      scale={[scale, scale, scale]}
      onPointerDown={handlePointerDown}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = isSelected ? 'grab' : 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Glowing selection ring beneath floating piece */}
      {(isSelected || isHinted) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -part.size[1] * 0.56, 0]}>
          <ringGeometry args={[Math.max(part.size[0], part.size[2]) * 0.55, Math.max(part.size[0], part.size[2]) * 0.66, 28]} />
          <meshBasicMaterial
            color={aligned && isSelected ? '#4ade80' : '#ffd166'}
            transparent
            opacity={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      <PartMesh part={part} skipPosition />
    </group>
  );
};

interface InteractivePuzzleStageProps {
  monument: MonumentConfig;
  placedPartIds: string[];
  activeStage: RestorationStageNum;
  mode: 'build' | 'before' | 'after';
  cinematicReveal: boolean;
  selectedPartId: string | null;
  hintPartId: string | null;
  wrongSlotId: string | null;
  partRotation: PartRotation;
  inspectedIds: string[];
  lastSnapBurst: { pos: [number, number, number]; seq: number } | null;
  onSelectPart: (partId: string) => void;
  onSelectSlot: (slotId: string) => void;
  onInspectHotspot: (hotspotId: string) => void;
  onDragChange: (dragging: boolean) => void;
  onDirectSnap: (partId: string) => void;
}

export const InteractivePuzzleStage: React.FC<InteractivePuzzleStageProps> = ({
  monument,
  placedPartIds,
  activeStage,
  mode,
  cinematicReveal,
  selectedPartId,
  hintPartId,
  wrongSlotId,
  partRotation,
  inspectedIds,
  lastSnapBurst,
  onSelectPart,
  onSelectSlot,
  onInspectHotspot,
  onDragChange,
  onDirectSnap,
}) => {
  const effectivePlacedIds = useMemo(() => {
    if (mode === 'after' || cinematicReveal) return monument.parts.map((p) => p.id);
    if (mode === 'before') return [];
    return placedPartIds;
  }, [mode, cinematicReveal, monument.parts, placedPartIds]);

  const stageParts = useMemo(
    () =>
      mode === 'build' && !cinematicReveal && activeStage >= 2
        ? monument.parts.filter((p) => p.stage === activeStage && !effectivePlacedIds.includes(p.id))
        : [],
    [mode, cinematicReveal, activeStage, monument.parts, effectivePlacedIds]
  );

  // Subtle damaged foundation preview during Stage 1 inspection
  const showInspectionGhost = mode === 'build' && !cinematicReveal && activeStage === 1;

  return (
    <group>
      {/* Stone ground foundation pad */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <cylinderGeometry args={[4.6, 4.8, 0.08, 28]} />
        <meshStandardMaterial color={mode === 'after' || cinematicReveal ? '#8f6c4c' : '#5e4637'} roughness={0.9} />
      </mesh>

      {/* Solid Placed Architectural Pieces */}
      {monument.parts
        .filter((p) => effectivePlacedIds.includes(p.id))
        .map((part) => (
          <PartMesh key={part.id} part={part} animateIn={mode === 'build'} />
        ))}

      {/* Stage 1: Weathered damaged silhouette + glowing clickable 3D Inspection Hotspots */}
      {showInspectionGhost && (
        <group>
          {monument.parts.map((p) => (
            <PartMesh key={`ig_${p.id}`} part={p} ghostMode="slot" />
          ))}
          {monument.inspectionHotspots.map((hs) => (
            <HotspotOrb
              key={hs.id}
              hotspot={hs}
              inspected={inspectedIds.includes(hs.id)}
              onInspect={() => onInspectHotspot(hs.id)}
            />
          ))}
        </group>
      )}

      {/* Stages 2–5: Translucent Target Ghost Outlines + Floating Interactive Exploded 3D Pieces */}
      {stageParts.map((part) => {
        const isSelected = selectedPartId === part.id;
        const isWrong = wrongSlotId === part.id;
        const isHint = hintPartId === part.id;
        const ghostState = isWrong
          ? 'wrong'
          : isSelected && partRotation === 0
          ? 'ready'
          : 'slot';

        return (
          <group key={part.id}>
            {/* Clickable translucent ghost silhouette at target slot */}
            <group
              onClick={(e) => {
                e.stopPropagation();
                onSelectSlot(part.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <PartMesh part={part} ghostMode={isHint ? 'ready' : ghostState} />
            </group>

            {/* Real floating 3D architectural piece positioned in exploded view */}
            <FloatingExplodedPiece
              part={part}
              isSelected={isSelected}
              isHinted={isHint}
              partRotation={partRotation}
              onSelect={() => onSelectPart(part.id)}
              onDragChange={onDragChange}
              onSnapAttempt={() => onDirectSnap(part.id)}
            />
          </group>
        );
      })}

      {/* Magnetic Snap Particle Burst */}
      <SnapBurstParticles burst={lastSnapBurst} />
    </group>
  );
};
