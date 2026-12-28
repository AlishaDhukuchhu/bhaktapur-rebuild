import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { Language, MonumentConfig, MonumentPart } from '../types/game';
import { PartMesh } from './PartMesh';
import { getNewariTextures } from './textures';

interface BlueprintSlotProps {
  part: MonumentPart;
  isHighlighted: boolean;
  isHinted: boolean;
  isClickable: boolean;
  isWrongFlash: boolean;
  onSelectSlot: (slotId: string) => void;
  onHoverSlot: (slotId: string | null) => void;
}

const BlueprintSlot: React.FC<BlueprintSlotProps> = ({
  part,
  isHighlighted,
  isHinted,
  isClickable,
  isWrongFlash,
  onSelectSlot,
  onHoverSlot,
}) => {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const wireRef = useRef<THREE.LineSegments>(null);

  const boxGeo = useMemo(() => new THREE.BoxGeometry(...part.size), [part.size]);
  const edgesGeo = useMemo(() => new THREE.EdgesGeometry(boxGeo), [boxGeo]);

  useFrame(({ clock }) => {
    const pulse = 0.5 + 0.5 * Math.sin(clock.getElapsedTime() * (isHinted ? 6 : 3));
    if (matRef.current) {
      if (isWrongFlash) {
        matRef.current.color.set('#ef4444');
        matRef.current.emissive.set('#dc2626');
        matRef.current.opacity = 0.45;
      } else if (isHinted) {
        matRef.current.color.set('#ffd166');
        matRef.current.emissive.set('#f59e0b');
        matRef.current.opacity = 0.25 + pulse * 0.28;
      } else if (isHighlighted) {
        matRef.current.color.set('#ffcf6e');
        matRef.current.emissive.set('#e59835');
        matRef.current.opacity = 0.34;
      } else {
        matRef.current.color.set('#e5b352');
        matRef.current.emissive.set('#8f5e1a');
        matRef.current.opacity = 0.1 + pulse * 0.08;
      }
    }
    if (wireRef.current) {
      const lineMat = wireRef.current.material as THREE.LineBasicMaterial;
      lineMat.color.set(isWrongFlash ? '#ff6b6b' : isHinted || isHighlighted ? '#ffe082' : '#d9a441');
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectSlot(part.id);
  };

  return (
    <group position={part.position}>
      <mesh
        geometry={boxGeo}
        userData={{ slotId: part.id }}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHoverSlot(part.id);
          if (isClickable) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHoverSlot(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <meshStandardMaterial
          ref={matRef}
          transparent
          opacity={0.14}
          depthWrite={false}
          roughness={0.4}
        />
      </mesh>
      <lineSegments ref={wireRef} geometry={edgesGeo}>
        <lineBasicMaterial color="#e5b352" transparent opacity={isHinted || isHighlighted ? 0.95 : 0.55} />
      </lineSegments>
    </group>
  );
};

/** Fallen Newari bricks and broken timber beams grounded firmly at y=0.00 */
const DamagedRubble: React.FC<{ intensity: number }> = ({ intensity }) => {
  const textures = useMemo(() => getNewariTextures(), []);
  const pieces = useMemo(
    () => [
      { pos: [-2.6, 0.14, 2.2], rot: [0.08, 0.5, 0.05], size: [0.7, 0.3, 0.45], wood: false },
      { pos: [2.4, 0.13, 2.4], rot: [0.05, -0.4, 0.08], size: [0.85, 0.28, 0.5], wood: false },
      { pos: [-2.1, 0.08, -2.3], rot: [0, 0.8, 0], size: [1.35, 0.18, 0.2], wood: true },
      { pos: [2.7, 0.13, -1.8], rot: [-0.04, 0.3, 0.05], size: [0.72, 0.28, 0.55], wood: false },
      { pos: [0.6, 0.08, 2.9], rot: [0, 1.1, 0], size: [1.15, 0.18, 0.18], wood: true },
      { pos: [-3.0, 0.12, -0.3], rot: [0.04, -0.7, 0.04], size: [0.6, 0.26, 0.46], wood: false },
    ],
    []
  );

  if (intensity <= 0) return null;
  const visibleCount = Math.max(2, Math.ceil(pieces.length * intensity));

  return (
    <group>
      {pieces.slice(0, visibleCount).map((p, idx) => (
        <mesh
          key={idx}
          position={p.pos as [number, number, number]}
          rotation={p.rot as [number, number, number]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={p.size as [number, number, number]} />
          {p.wood ? (
            <meshStandardMaterial color="#422617" roughness={0.85} />
          ) : (
            <meshStandardMaterial map={textures.brick} roughness={0.92} />
          )}
        </mesh>
      ))}
    </group>
  );
};

/** Traditional bamboo restoration scaffolding firmly grounded from y=0.00 */
const BambooScaffolding: React.FC<{ halfSpanX: number; halfSpanZ: number; height: number }> = ({
  halfSpanX,
  halfSpanZ,
  height,
}) => {
  const poles: [number, number, number][] = [
    [-halfSpanX, height * 0.5, halfSpanZ],
    [halfSpanX, height * 0.5, halfSpanZ],
    [-halfSpanX, height * 0.5, -halfSpanZ],
    [halfSpanX, height * 0.5, -halfSpanZ],
  ];
  const crossbarsY = [height * 0.28, height * 0.58, height * 0.86];

  return (
    <group>
      {poles.map((pos, i) => (
        <mesh key={`p_${i}`} position={pos} castShadow>
          <cylinderGeometry args={[0.06, 0.075, height + 0.08, 6]} />
          <meshStandardMaterial color="#b58d52" roughness={0.85} />
        </mesh>
      ))}
      {crossbarsY.map((y, i) => (
        <group key={`c_${i}`} position={[0, y, 0]}>
          <mesh position={[0, 0, halfSpanZ]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, halfSpanX * 2 + 0.25, 6]} />
            <meshStandardMaterial color="#c49c5e" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, -halfSpanZ]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, halfSpanX * 2 + 0.25, 6]} />
            <meshStandardMaterial color="#c49c5e" roughness={0.85} />
          </mesh>
          <mesh position={[halfSpanX, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, halfSpanZ * 2 + 0.25, 6]} />
            <meshStandardMaterial color="#c49c5e" roughness={0.85} />
          </mesh>
          <mesh position={[-halfSpanX, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, halfSpanZ * 2 + 0.25, 6]} />
            <meshStandardMaterial color="#c49c5e" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

interface MonumentModelProps {
  monument: MonumentConfig;
  placedPartIds: string[];
  mode: 'world' | 'build' | 'before' | 'after';
  language?: Language;
  isUnlocked?: boolean;
  isCompleted?: boolean;
  interactive?: boolean;
  selectedPartId?: string | null;
  draggingPartId?: string | null;
  hoveredSlotId?: string | null;
  hintPartId?: string | null;
  wrongSlotId?: string | null;
  onSelectSlot?: (slotId: string) => void;
  onHoverSlot?: (slotId: string | null) => void;
  onClickWorldMonument?: () => void;
}

export const MonumentModel: React.FC<MonumentModelProps> = ({
  monument,
  placedPartIds,
  mode,
  language = 'en',
  isUnlocked = true,
  isCompleted = false,
  interactive = true,
  selectedPartId = null,
  draggingPartId = null,
  hoveredSlotId = null,
  hintPartId = null,
  wrongSlotId = null,
  onSelectSlot,
  onHoverSlot,
  onClickWorldMonument,
}) => {
  const textures = useMemo(() => getNewariTextures(), []);

  // In world mode, always show at least foundational & core lower tiers so unrestored sites read as real grounded damaged 3D temples
  const effectivePlacedIds = useMemo(() => {
    if (mode === 'after' || (mode === 'world' && isCompleted)) {
      return monument.parts.map((p) => p.id);
    }
    if (mode === 'before') return [];
    if (mode === 'world') {
      const visible = new Set(placedPartIds);
      for (const p of monument.parts) {
        if (p.stage === 2 || p.order <= 3) visible.add(p.id);
      }
      return Array.from(visible);
    }
    return placedPartIds;
  }, [mode, isCompleted, monument.parts, placedPartIds]);

  const unplacedParts = useMemo(
    () => monument.parts.filter((p) => !effectivePlacedIds.includes(p.id)),
    [monument.parts, effectivePlacedIds]
  );

  // Measure monument base footprint & height so plinth, scaffolding, and badge fit accurately
  const bounds = useMemo(() => {
    let maxX = 2.6;
    let maxZ = 2.6;
    let maxY = 4.2;
    for (const p of monument.parts) {
      maxX = Math.max(maxX, Math.abs(p.position[0]) + p.size[0] * 0.5);
      maxZ = Math.max(maxZ, Math.abs(p.position[2]) + p.size[2] * 0.5);
      maxY = Math.max(maxY, p.position[1] + p.size[1] * 0.5);
    }
    return { maxX, maxZ, maxY };
  }, [monument.parts]);

  const damageRatio = unplacedParts.length / monument.parts.length;
  const activePart = draggingPartId || selectedPartId;

  return (
    <group
      onClick={(e) => {
        if (mode === 'world' && interactive && isUnlocked && onClickWorldMonument) {
          e.stopPropagation();
          onClickWorldMonument();
        }
      }}
      onPointerOver={() => {
        if (mode === 'world' && interactive && isUnlocked) {
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        if (mode === 'world') {
          document.body.style.cursor = 'auto';
        }
      }}
    >
      {/* Solid contact shadow pad strictly flush on y=0.012 */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[bounds.maxX * 2 + 1.8, bounds.maxZ * 2 + 1.8]} />
        <meshBasicMaterial
          color="#211309"
          transparent
          opacity={isCompleted || mode === 'after' ? 0.24 : 0.3}
        />
      </mesh>

      {/* Solid grounded rectangular stone foundation plinth embedded from y=-0.12 to y=0.08 */}
      <mesh position={[0, -0.02, 0]} receiveShadow castShadow>
        <boxGeometry args={[bounds.maxX * 2 + 0.9, 0.2, bounds.maxZ * 2 + 0.9]} />
        <meshStandardMaterial map={textures.stone} roughness={0.92} />
        <Edges threshold={25} color="#40352c" />
      </mesh>

      {/* Placed architectural parts — all grounded cleanly on the plinth/each other */}
      {monument.parts
        .filter((p) => effectivePlacedIds.includes(p.id))
        .map((part) => (
          <PartMesh key={part.id} part={part} animateIn={mode === 'build'} />
        ))}

      {/* Damaged rubble & grounded bamboo scaffolding when incomplete */}
      {(mode === 'before' || (mode === 'world' && !isCompleted) || (mode === 'build' && damageRatio > 0.2)) && (
        <DamagedRubble intensity={mode === 'before' ? 1 : Math.max(0.45, damageRatio)} />
      )}
      {mode === 'world' && !isCompleted && (
        <BambooScaffolding
          halfSpanX={Math.min(4.6, bounds.maxX + 0.35)}
          halfSpanZ={Math.min(4.2, bounds.maxZ + 0.35)}
          height={Math.max(3.6, bounds.maxY * 0.72)}
        />
      )}

      {/* Interactive Blueprint Slots in Reconstruction mode */}
      {mode === 'build' &&
        unplacedParts.map((part) => (
          <BlueprintSlot
            key={part.id}
            part={part}
            isHighlighted={hoveredSlotId === part.id || (!!activePart && hoveredSlotId === part.id)}
            isHinted={hintPartId === part.id}
            isClickable={!!activePart}
            isWrongFlash={wrongSlotId === part.id}
            onSelectSlot={(slotId) => onSelectSlot?.(slotId)}
            onHoverSlot={(slotId) => onHoverSlot?.(slotId)}
          />
        ))}

      {/* World-mode floating architectural marker */}
      {mode === 'world' && interactive && (
        <Html position={[0, bounds.maxY + 0.95, 0]} center zIndexRange={[10, 0]}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isUnlocked && onClickWorldMonument) onClickWorldMonument();
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 12px',
              borderRadius: '999px',
              border: isCompleted
                ? '1.5px solid #ffd166'
                : isUnlocked
                ? '1.5px solid #e8c068'
                : '1px solid rgba(255,255,255,0.28)',
              background: isCompleted
                ? 'linear-gradient(180deg, #2d5a3b 0%, #1d3d27 100%)'
                : isUnlocked
                ? 'linear-gradient(180deg, #7c3f1d 0%, #4d2410 100%)'
                : 'rgba(38, 28, 22, 0.84)',
              color: isUnlocked ? '#fff7e6' : '#b8a898',
              cursor: isUnlocked ? 'pointer' : 'not-allowed',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
              fontFamily: 'inherit',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.02em',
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
