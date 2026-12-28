import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../store/gameStore';
import { WORLD_RESOURCE_NODES } from '../data/gameContent';
import { WorldResourceNodeDef } from '../types/game';
import { playerPositionRef } from './worldRefs';

const ResourceNodeMesh: React.FC<{
  node: WorldResourceNodeDef;
  interactive: boolean;
}> = ({ node, interactive }) => {
  const collectWorldNode = useGameStore((s) => s.collectWorldNode);
  const collectedAt = useGameStore((s) => s.collectedNodeTimestamps[node.id] ?? 0);
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const isAvailable = Date.now() - collectedAt >= 45_000;

  useFrame(({ clock }) => {
    if (!isAvailable || !groupRef.current) return;
    const t = clock.getElapsedTime();
    // Solid materials stay firmly seated on the pavement; only coins gently float/spin
    groupRef.current.position.y =
      node.resource === 'coins' ? 0.14 + Math.sin(t * 3.0 + node.pos[0]) * 0.05 : 0;
    if (node.resource === 'coins') {
      groupRef.current.rotation.y = t * 1.6;
    }
    if (haloRef.current) {
      const s = (hovered ? 1.25 : 1) + Math.sin(t * 3.5 + node.pos[2]) * 0.08;
      haloRef.current.scale.set(s, s, 1);
    }

    // Auto-collect when Guardian walks close
    if (interactive) {
      const dist = Math.hypot(
        playerPositionRef.x - node.pos[0],
        playerPositionRef.z - node.pos[2]
      );
      if (dist < 1.85) {
        collectWorldNode(node.id);
      }
    }
  });

  if (!isAvailable) return null;

  const haloColor =
    node.resource === 'coins'
      ? '#ffd166'
      : node.resource === 'bricks'
      ? '#e07a5f'
      : node.resource === 'timber'
      ? '#c48f5a'
      : node.resource === 'clay'
      ? '#d98a62'
      : '#c2bdb8';

  return (
    <group
      position={node.pos}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        collectWorldNode(node.id);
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
      {/* Glowing ground pickup ring */}
      <mesh ref={haloRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[0.42, 0.56, 20]} />
        <meshBasicMaterial color={haloColor} transparent opacity={0.78} side={THREE.DoubleSide} />
      </mesh>

      <group ref={groupRef}>
        {node.resource === 'bricks' && (
          <group>
            <mesh position={[-0.14, 0.09, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.3, 0.18, 0.2]} />
              <meshStandardMaterial color="#b84a2d" roughness={0.85} />
            </mesh>
            <mesh position={[0.16, 0.09, 0.06]} castShadow receiveShadow>
              <boxGeometry args={[0.3, 0.18, 0.2]} />
              <meshStandardMaterial color="#c95532" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.26, 0.02]} castShadow receiveShadow>
              <boxGeometry args={[0.32, 0.18, 0.2]} />
              <meshStandardMaterial color="#d4623c" roughness={0.85} />
            </mesh>
          </group>
        )}

        {node.resource === 'timber' && (
          <group>
            <mesh position={[0, 0.1, -0.1]} rotation={[0, 0.15, Math.PI / 2]} castShadow receiveShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.72, 8]} />
              <meshStandardMaterial color="#6e4226" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.1, 0.1]} rotation={[0, 0.15, Math.PI / 2]} castShadow receiveShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.72, 8]} />
              <meshStandardMaterial color="#7d4e2e" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.25, 0]} rotation={[0, 0.15, Math.PI / 2]} castShadow receiveShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.68, 8]} />
              <meshStandardMaterial color="#8c5a36" roughness={0.88} />
            </mesh>
          </group>
        )}

        {node.resource === 'clay' && (
          <group>
            <mesh position={[-0.14, 0.18, 0]} castShadow receiveShadow>
              <sphereGeometry args={[0.19, 10, 10]} />
              <meshStandardMaterial color="#b55d3a" roughness={0.8} />
            </mesh>
            <mesh position={[0.16, 0.14, 0.1]} castShadow receiveShadow>
              <cylinderGeometry args={[0.12, 0.16, 0.28, 10]} />
              <meshStandardMaterial color="#c96f43" roughness={0.78} />
            </mesh>
            <mesh position={[-0.14, 0.35, 0]}>
              <cylinderGeometry args={[0.09, 0.08, 0.08, 10]} />
              <meshStandardMaterial color="#9e4a2b" roughness={0.8} />
            </mesh>
          </group>
        )}

        {node.resource === 'stone' && (
          <group>
            <mesh position={[-0.1, 0.15, 0]} rotation={[0.1, 0.3, 0]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color="#968f87" roughness={0.9} />
            </mesh>
            <mesh position={[0.2, 0.11, 0.12]} rotation={[0.2, -0.4, 0]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.17, 0]} />
              <meshStandardMaterial color="#ada69e" roughness={0.88} />
            </mesh>
          </group>
        )}

        {node.resource === 'coins' && (
          <group>
            {/* Grounded coin pouch visual base sits right below the spinning gold coin */}
            <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.26, 0.08, 16]} />
              <meshStandardMaterial
                color="#ffd166"
                emissive="#f59e0b"
                emissiveIntensity={0.6}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

export const ResourceNodes: React.FC<{ interactive: boolean }> = ({ interactive }) => {
  return (
    <group>
      {WORLD_RESOURCE_NODES.map((node) => (
        <ResourceNodeMesh key={node.id} node={node} interactive={interactive} />
      ))}
    </group>
  );
};
