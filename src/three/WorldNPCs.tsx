import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useGameStore } from '../store/gameStore';
import { QUEST_DEFS, WORLD_NPCS } from '../data/gameContent';
import { NpcDef } from '../types/game';

const NpcActor: React.FC<{ npc: NpcDef; interactive: boolean }> = ({ npc, interactive }) => {
  const language = useGameStore((s) => s.language);
  const quests = useGameStore((s) => s.quests);
  const openNpc = useGameStore((s) => s.openNpc);
  const playerLevel = useGameStore((s) => s.playerLevel);

  const groupRef = useRef<THREE.Group>(null);
  const markerRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Check if this NPC has a ready-to-claim or unlocked active quest
  const npcQuests = QUEST_DEFS.filter(
    (q) => q.giverNpcId === npc.id && q.unlockLevel <= playerLevel
  );
  const hasClaimable = npcQuests.some((q) => quests[q.id]?.completed && !quests[q.id]?.claimed);
  const hasActive = npcQuests.some((q) => !quests[q.id]?.completed);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 2.2 + npc.worldPos[0]) * 0.025;
    }
    if (markerRef.current) {
      markerRef.current.position.y = 1.75 + Math.sin(t * 4 + npc.worldPos[2]) * 0.09;
      markerRef.current.rotation.y = t * 1.8;
    }
  });

  return (
    <group position={npc.worldPos} rotation={[0, npc.rotationY, 0]}>
      <group
        ref={groupRef}
        onClick={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          openNpc(npc.id);
        }}
        onPointerOver={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Ground shadow & warm golden highlight ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
          <circleGeometry args={[0.38, 16]} />
          <meshBasicMaterial color="#1e1108" transparent opacity={0.38} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
          <ringGeometry args={[0.42, 0.52, 24]} />
          <meshBasicMaterial
            color={hasClaimable ? '#7bf1a8' : hovered ? '#fff0a6' : '#ffd166'}
            transparent
            opacity={hovered || hasClaimable ? 0.9 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Legs */}
        <mesh position={[-0.09, 0.26, 0]} castShadow>
          <boxGeometry args={[0.12, 0.46, 0.12]} />
          <meshStandardMaterial color="#362c27" roughness={0.85} />
        </mesh>
        <mesh position={[0.09, 0.26, 0]} castShadow>
          <boxGeometry args={[0.12, 0.46, 0.12]} />
          <meshStandardMaterial color="#362c27" roughness={0.85} />
        </mesh>

        {/* Traditional Newari Garment */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[0.36, 0.52, 0.22]} />
          <meshStandardMaterial color={npc.outfitColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[0.39, 0.09, 0.25]} />
          <meshStandardMaterial color={npc.sashColor} roughness={0.65} />
        </mesh>

        {/* Arms */}
        <mesh position={[-0.24, 0.72, 0]} castShadow>
          <boxGeometry args={[0.09, 0.4, 0.09]} />
          <meshStandardMaterial color={npc.outfitColor} roughness={0.82} />
        </mesh>
        <mesh position={[0.24, 0.72, 0]} castShadow>
          <boxGeometry args={[0.09, 0.4, 0.09]} />
          <meshStandardMaterial color={npc.outfitColor} roughness={0.82} />
        </mesh>

        {/* Head & Topi */}
        <mesh position={[0, 1.14, 0]} castShadow>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#d6a078" roughness={0.74} />
        </mesh>
        <mesh position={[0, 1.29, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.16, 0.12, 10]} />
          <meshStandardMaterial color={npc.hatColor} roughness={0.8} />
        </mesh>
      </group>

      {/* Floating Quest Diamond / Craft Indicator */}
      <mesh ref={markerRef} position={[0, 1.75, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color={hasClaimable ? '#6ee7a0' : hasActive ? '#ffd166' : '#f0b860'}
          emissive={hasClaimable ? '#22c55e' : '#f59e0b'}
          emissiveIntensity={hasClaimable ? 1.4 : 0.9}
        />
      </mesh>

      {interactive && (
        <Html position={[0, 2.25, 0]} center zIndexRange={[9, 0]}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openNpc(npc.id);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 8px',
              borderRadius: '999px',
              border: hasClaimable
                ? '1.5px solid #7bf1a8'
                : hovered
                ? '1.5px solid #ffe082'
                : '1px solid rgba(212, 161, 74, 0.72)',
              background: hasClaimable
                ? 'rgba(24, 72, 42, 0.94)'
                : 'rgba(42, 24, 14, 0.9)',
              color: hasClaimable ? '#b9f6ca' : '#ffdf8e',
              fontSize: '10px',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              boxShadow: '0 3px 10px rgba(0,0,0,0.4)',
              fontFamily: 'inherit',
            }}
          >
            <span>{npc.avatarEmoji}</span>
            <span>{npc.name[language]}</span>
            {hasClaimable && <span>★</span>}
            {!hasClaimable && hasActive && <span style={{ color: '#ffd166' }}>!</span>}
          </button>
        </Html>
      )}
    </group>
  );
};

export const WorldNPCs: React.FC<{ interactive: boolean }> = ({ interactive }) => {
  return (
    <group>
      {WORLD_NPCS.map((npc) => (
        <NpcActor key={npc.id} npc={npc} interactive={interactive} />
      ))}
    </group>
  );
};
