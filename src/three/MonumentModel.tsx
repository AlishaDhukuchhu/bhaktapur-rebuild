import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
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

/** Fallen Newari bricks and broken timber beams shown when a monument is damaged */
const DamagedRubble: React.FC<{ intensity: number }> = ({ intensity }) => {
  const textures = useMemo(() => getNewariTextures(), []);
  const pieces = useMemo(
    () => [
      { pos: [-2.1, 0.18, 1.8], rot: [0.2, 0.5, 0.1], size: [0.65, 0.32, 0.45], wood: false },
      { pos: [1.9, 0.16, 2.0], rot: [0.1, -0.4, 0.25], size: [0.8, 0.28, 0.5], wood: false },
      { pos: [-1.4, 0.14, -1.9], rot: [0.3, 0.8, 0.1], size: [1.3, 0.16, 0.18], wood: true },
      { pos: [2.2, 0.15, -1.3], rot: [-0.2, 0.3, 0.2], size: [0.7, 0.3, 0.55], wood: false },
      { pos: [0.4, 0.15, 2.3], rot: [0.1, 1.1, -0.15], size: [1.1, 0.15, 0.16], wood: true },
      { pos: [-2.5, 0.14, -0.3], rot: [0.15, -0.7, 0.2], size: [0.55, 0.26, 0.45], wood: false },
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

/** Traditional bamboo restoration scaffolding around damaged monuments */
const BambooScaffolding: React.FC = () => {
  const poles = [
    [-2.4, 2.1, 2.2],
    [2.4, 2.1, 2.2],
    [-2.4, 2.1, -2.2],
    [2.4, 2.1, -2.2],
    [0, 2.1, 2.2],
  ];
  const crossbarsY = [1.0, 2.2, 3.4];

  return (
    <group>
      {poles.map((pos, i) => (
        <mesh key={`p_${i}`} position={pos as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 4.2, 6]} />
          <meshStandardMaterial color="#b58d52" roughness={0.85} />
        </mesh>
      ))}
      {crossbarsY.map((y, i) => (
        <group key={`c_${i}`} position={[0, y, 0]}>
          <mesh position={[0, 0, 2.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 5.0, 6]} />
            <meshStandardMaterial color="#c49c5e" roughness={0.85} />
          </mesh>
          <mesh position={[2.4, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 4.6, 6]} />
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
  selectedPartId = null,
  draggingPartId = null,
  hoveredSlotId = null,
  hintPartId = null,
  wrongSlotId = null,
  onSelectSlot,
  onHoverSlot,
  onClickWorldMonument,
}) => {
  const effectivePlacedIds = useMemo(() => {
    if (mode === 'after') return monument.parts.map((p) => p.id);
    if (mode === 'before') return [];
    return placedPartIds;
  }, [mode, monument.parts, placedPartIds]);

  const unplacedParts = useMemo(
    () => monument.parts.filter((p) => !effectivePlacedIds.includes(p.id)),
    [monument.parts, effectivePlacedIds]
  );

  const damageRatio = unplacedParts.length / monument.parts.length;
  const activePart = draggingPartId || selectedPartId;

  return (
    <group
      onClick={(e) => {
        if (mode === 'world' && onClickWorldMonument) {
          e.stopPropagation();
          onClickWorldMonument();
        }
      }}
      onPointerOver={() => {
        if (mode === 'world' && isUnlocked) {
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        if (mode === 'world') {
          document.body.style.cursor = 'auto';
        }
      }}
    >
      {/* Stone ground foundation pad */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 4.6, 0.1, 24]} />
        <meshStandardMaterial
          color={isCompleted || mode === 'after' ? '#8c694a' : '#5e4637'}
          roughness={0.92}
        />
      </mesh>

      {/* Placed architectural parts */}
      {monument.parts
        .filter((p) => effectivePlacedIds.includes(p.id))
        .map((part) => (
          <PartMesh key={part.id} part={part} animateIn={mode === 'build'} />
        ))}

      {/* Damaged rubble & bamboo scaffolding when incomplete */}
      {(mode === 'before' || (mode === 'world' && damageRatio > 0) || (mode === 'build' && damageRatio > 0.2)) && (
        <DamagedRubble intensity={mode === 'before' ? 1 : damageRatio} />
      )}
      {mode === 'world' && !isCompleted && <BambooScaffolding />}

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

      {/* World-mode floating architectural marker (reference-inspired warm wood & gold Restore pill) */}
      {mode === 'world' && (
        <Html position={[0, isCompleted ? 7.6 : 4.9, 0]} center distanceFactor={23}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isUnlocked && onClickWorldMonument) onClickWorldMonument();
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              padding: isCompleted ? '5px 12px' : '5px 14px',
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
                : 'rgba(38, 28, 22, 0.82)',
              color: isUnlocked ? '#fff7e6' : '#b8a898',
              cursor: isUnlocked ? 'pointer' : 'not-allowed',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
              fontFamily: 'inherit',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.02em' }}>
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
