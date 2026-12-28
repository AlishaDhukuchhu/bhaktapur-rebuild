import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Edges } from '@react-three/drei';
import { getNewariTextures } from './textures';

/** Traditional Newari brick gateway (Dhoka) grounded solidly on the city wall */
const CityGateDhoka: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({ position, rotationY = 0 }) => {
  const textures = useMemo(() => getNewariTextures(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[-1.9, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 2.95, 1.5]} />
        <meshStandardMaterial
          map={textures.brick}
          bumpMap={textures.brickBump}
          bumpScale={0.07}
          roughnessMap={textures.brickRough}
          roughness={0.86}
        />
        <Edges threshold={25} color="#3a1c0e" />
      </mesh>
      <mesh position={[1.9, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 2.95, 1.5]} />
        <meshStandardMaterial
          map={textures.brick}
          bumpMap={textures.brickBump}
          bumpScale={0.07}
          roughnessMap={textures.brickRough}
          roughness={0.86}
        />
        <Edges threshold={25} color="#3a1c0e" />
      </mesh>
      <mesh position={[-1.9, 0.06, 0]} receiveShadow>
        <boxGeometry args={[1.9, 0.34, 1.8]} />
        <meshStandardMaterial map={textures.stone} roughness={0.9} />
      </mesh>
      <mesh position={[1.9, 0.06, 0]} receiveShadow>
        <boxGeometry args={[1.9, 0.34, 1.8]} />
        <meshStandardMaterial map={textures.stone} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.45, 0]} castShadow>
        <boxGeometry args={[5.6, 0.42, 1.75]} />
        <meshStandardMaterial color="#3b2013" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.05, 0]} castShadow>
        <boxGeometry args={[6.4, 0.35, 2.6]} />
        <meshStandardMaterial
          map={textures.roofTile}
          bumpMap={textures.roofTileBump}
          bumpScale={0.08}
          roughness={0.84}
        />
        <Edges threshold={20} color="#3b1b0e" />
      </mesh>
      <mesh position={[0, 3.7, 0]} castShadow>
        <boxGeometry args={[3.4, 0.85, 1.4]} />
        <meshStandardMaterial map={textures.brick} roughness={0.86} />
      </mesh>
      <mesh position={[0, 4.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.8, 0.9, 4]} />
        <meshStandardMaterial map={textures.roofTile} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.95, 0]}>
        <coneGeometry args={[0.14, 0.55, 8]} />
        <meshStandardMaterial color="#ffd166" metalness={0.82} roughness={0.22} />
      </mesh>
    </group>
  );
};

/** Small outer-valley terraced farmhouse grounded solidly on its terrace */
const ValleyFarmhouse: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.08, 0]} receiveShadow>
      <boxGeometry args={[2.7, 0.36, 2.0]} />
      <meshStandardMaterial color="#8c7f72" roughness={0.92} />
    </mesh>
    <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.3, 1.38, 1.6]} />
      <meshStandardMaterial color="#b55939" roughness={0.88} />
    </mesh>
    <mesh position={[0, 1.98, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[1.95, 0.95, 4]} />
      <meshStandardMaterial color="#7d341f" roughness={0.86} />
    </mesh>
  </group>
);

/** Stylized pine/hill tree grounded on outer terraces & foothills */
const HillTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  tone?: string;
}> = ({ position, scale = 1, tone = '#4d7a36' }) => (
  <group position={position} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.5, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.24, 1.4, 6]} />
      <meshStandardMaterial color="#593a24" roughness={0.94} />
    </mesh>
    <mesh position={[0, 1.65, 0]} castShadow>
      <coneGeometry args={[1.08, 1.9, 7]} />
      <meshStandardMaterial color={tone} roughness={0.88} />
    </mesh>
    <mesh position={[0, 2.38, 0]} castShadow>
      <coneGeometry args={[0.78, 1.45, 7]} />
      <meshStandardMaterial color="#5f8f42" roughness={0.88} />
    </mesh>
  </group>
);

/**
 * Dense, scenic, 100% non-clickable outer Bhaktapur valley perimeter:
 * - Expanded ancient brick city walls (x = ±55.5, z = ±33.5) & 4 pagoda Dhoka gates
 * - Overlapping multi-tier rice paddy terraces surrounding the 112x68 city
 * - 14 outer farmhouses, 96 pine trees & 13 rolling Himalayan foothills circling 360°
 * Every mesh has raycast disabled so clicks never hit the outer area.
 */
export const ValleyPerimeter: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const textures = useMemo(() => getNewariTextures(), []);

  useEffect(() => {
    const root = groupRef.current;
    if (!root) return;
    const noop = () => null;
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).raycast = noop as unknown as THREE.Object3D['raycast'];
      }
    });
  }, []);

  const hillTrees = useMemo(() => {
    const list: { pos: [number, number, number]; scale: number; tone: string }[] = [];
    const tones = ['#456e30', '#507d37', '#3f632c', '#5d8a3f'];
    // North hillside dense treeline
    for (let i = 0; i < 30; i++) {
      const x = -84 + i * 5.8;
      const z = -39.0 - (i % 3) * 6.0;
      list.push({ pos: [x, 0.25 + (i % 3) * 0.55, z], scale: 1.05 + (i % 4) * 0.18, tone: tones[i % tones.length] });
    }
    // South terrace treeline
    for (let i = 0; i < 30; i++) {
      const x = -84 + i * 5.8;
      const z = 39.0 + (i % 3) * 6.0;
      list.push({ pos: [x, 0.15 + (i % 2) * 0.45, z], scale: 1.02 + (i % 3) * 0.18, tone: tones[(i + 1) % tones.length] });
    }
    // West hillside treeline
    for (let i = 0; i < 18; i++) {
      const x = -62.0 - (i % 2) * 8.0;
      const z = -34 + i * 4.0;
      list.push({ pos: [x, 0.2 + (i % 2) * 0.5, z], scale: 1.08 + (i % 3) * 0.16, tone: tones[(i + 2) % tones.length] });
    }
    // East riverbank treeline
    for (let i = 0; i < 18; i++) {
      const x = 62.0 + (i % 2) * 8.0;
      const z = -34 + i * 4.0;
      list.push({ pos: [x, 0.2 + (i % 2) * 0.5, z], scale: 1.05 + (i % 3) * 0.16, tone: tones[(i + 3) % tones.length] });
    }
    return list;
  }, []);

  const ridgeMounds = useMemo(
    () => [
      { pos: [-82, -0.8, -64], scale: [28, 8.6, 18], color: '#5c7c48' },
      { pos: [-42, -0.8, -68], scale: [31, 9.8, 18], color: '#537342' },
      { pos: [0, -0.8, -72], scale: [34, 10.5, 20], color: '#5b7d48' },
      { pos: [42, -0.8, -68], scale: [31, 9.5, 18], color: '#4f6e3f' },
      { pos: [82, -0.8, -64], scale: [28, 8.4, 18], color: '#587843' },

      { pos: [-92, -0.8, -24], scale: [22, 7.6, 30], color: '#5a7846' },
      { pos: [-92, -0.8, 22], scale: [22, 7.2, 30], color: '#527041' },
      { pos: [92, -0.8, -24], scale: [22, 7.6, 30], color: '#557544' },
      { pos: [92, -0.8, 22], scale: [22, 7.0, 30], color: '#4f6e3f' },

      { pos: [-78, -0.8, 64], scale: [31, 6.8, 17], color: '#618249' },
      { pos: [-32, -0.8, 68], scale: [34, 7.2, 18], color: '#587843' },
      { pos: [18, -0.8, 70], scale: [36, 7.0, 18], color: '#5f8047' },
      { pos: [66, -0.8, 64], scale: [31, 6.8, 17], color: '#527240' },
    ],
    []
  );

  return (
    <group ref={groupRef}>
      {/* Expanded Ancient Terracotta Brick City Walls (x = ±55.5, z = ±33.5) */}
      <group position={[0, 0, -33.5]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[111.8, 1.75, 1.0]} />
          <meshStandardMaterial map={textures.brick} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.66, 0]}>
          <boxGeometry args={[112.2, 0.24, 1.4]} />
          <meshStandardMaterial map={textures.roofTile} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[112.4, 0.3, 1.46]} />
          <meshStandardMaterial map={textures.stone} roughness={0.92} />
        </mesh>
      </group>

      <group position={[0, 0, 33.5]}>
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[111.8, 1.6, 1.0]} />
          <meshStandardMaterial map={textures.brick} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.52, 0]}>
          <boxGeometry args={[112.2, 0.22, 1.4]} />
          <meshStandardMaterial map={textures.roofTile} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[112.4, 0.28, 1.46]} />
          <meshStandardMaterial map={textures.stone} roughness={0.92} />
        </mesh>
      </group>

      <group position={[-55.5, 0, 0]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 1.75, 67.6]} />
          <meshStandardMaterial map={textures.brick} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.66, 0]}>
          <boxGeometry args={[1.4, 0.24, 68.0]} />
          <meshStandardMaterial map={textures.roofTile} roughness={0.85} />
        </mesh>
      </group>

      <group position={[55.5, 0, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 1.35, 67.6]} />
          <meshStandardMaterial map={textures.stone} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <boxGeometry args={[1.28, 0.18, 67.8]} />
          <meshStandardMaterial map={textures.brick} roughness={0.86} />
        </mesh>
      </group>

      {/* 4 Authentic Newari Entrance Gates (Dhoka) aligned to main boulevards */}
      <CityGateDhoka position={[-55.5, 0, 2.0]} rotationY={Math.PI / 2} />
      <CityGateDhoka position={[55.5, 0, 2.0]} rotationY={Math.PI / 2} />
      <CityGateDhoka position={[-22, 0, -33.5]} rotationY={0} />
      <CityGateDhoka position={[4, 0, 33.5]} rotationY={0} />

      {/* Overlapping Multi-Tier Stepped Rice Paddy Terraces (zero barren green void!) */}
      {[
        { pos: [0, -0.1, -43.5], size: [172, 20.0], color: '#cbb152' },
        { pos: [0, 0.22, -56.5], size: [198, 18.0], color: '#b09e46' },
        { pos: [0, -0.1, 43.5], size: [172, 20.0], color: '#a8b552' },
        { pos: [0, 0.2, 56.5], size: [198, 18.0], color: '#8ca148' },
        { pos: [-71.5, -0.08, 0], size: [32.0, 92.0], color: '#b8aa4c' },
        { pos: [71.5, -0.08, 0], size: [32.0, 92.0], color: '#a2b04d' },
      ].map((t, i) => (
        <mesh key={i} position={t.pos as [number, number, number]} receiveShadow>
          <boxGeometry args={[t.size[0], 0.36, t.size[1]]} />
          <meshStandardMaterial color={t.color} roughness={0.95} />
        </mesh>
      ))}

      {/* Rolling 360° Himalayan Valley Foothills */}
      {ridgeMounds.map((m, i) => (
        <mesh
          key={i}
          position={m.pos as [number, number, number]}
          scale={m.scale as [number, number, number]}
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={m.color} roughness={0.96} />
        </mesh>
      ))}

      {/* Outer Valley Farmhouses */}
      <ValleyFarmhouse position={[-66, 0.1, -22]} rotationY={0.4} />
      <ValleyFarmhouse position={[-64, 0.1, 16]} rotationY={-0.3} />
      <ValleyFarmhouse position={[-74, 0.1, -2]} rotationY={0.8} />
      <ValleyFarmhouse position={[66, 0.1, -24]} rotationY={-0.6} />
      <ValleyFarmhouse position={[68, 0.1, 14]} rotationY={-0.9} />
      <ValleyFarmhouse position={[74, 0.1, -4]} rotationY={-0.4} />
      <ValleyFarmhouse position={[28, 0.12, -43]} rotationY={0.2} />
      <ValleyFarmhouse position={[-36, 0.12, -42]} rotationY={-0.25} />
      <ValleyFarmhouse position={[-4, 0.12, -48]} rotationY={0.15} />
      <ValleyFarmhouse position={[-30, 0.12, 42]} rotationY={0.1} />
      <ValleyFarmhouse position={[32, 0.12, 43]} rotationY={0.4} />
      <ValleyFarmhouse position={[0, 0.12, 48]} rotationY={0} />
      <ValleyFarmhouse position={[-54, 0.12, -44]} rotationY={0.3} />
      <ValleyFarmhouse position={[54, 0.12, 44]} rotationY={-0.35} />

      {/* Dense Outer Valley Pine & Hill Trees */}
      {hillTrees.map((tr, i) => (
        <HillTree key={i} position={tr.pos} scale={tr.scale} tone={tr.tone} />
      ))}
    </group>
  );
};
