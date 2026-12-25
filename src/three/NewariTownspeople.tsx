import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface VillagerSpec {
  id: number;
  waypoints: [number, number][];
  speed: number;
  shirtColor: string;
  pantsColor: string;
  hatColor: string;
  hasBasket?: boolean;
  startOffset: number;
}

const VILLAGERS: VillagerSpec[] = [
  {
    id: 1,
    waypoints: [
      [-6, 1],
      [6, 1],
      [6, -9],
      [-6, -9],
    ],
    speed: 1.15,
    shirtColor: '#c93b2b',
    pantsColor: '#f2ece1',
    hatColor: '#2d2520',
    hasBasket: true,
    startOffset: 0.1,
  },
  {
    id: 2,
    waypoints: [
      [-10, 4],
      [-2, 6],
      [8, 4],
      [2, -2],
    ],
    speed: 0.95,
    shirtColor: '#e8dcc8',
    pantsColor: '#3a332e',
    hatColor: '#9e2a2b',
    startOffset: 0.4,
  },
  {
    id: 3,
    waypoints: [
      [11, 2],
      [4, -3],
      [-5, -2],
      [-3, 7],
    ],
    speed: 1.05,
    shirtColor: '#2b5f8f',
    pantsColor: '#f0e6d6',
    hatColor: '#d9a441',
    hasBasket: true,
    startOffset: 0.72,
  },
  {
    id: 4,
    waypoints: [
      [-8, -10],
      [0, -9],
      [8, -10],
      [0, -4],
    ],
    speed: 0.88,
    shirtColor: '#b5442e',
    pantsColor: '#29211d',
    hatColor: '#e6d5b8',
    startOffset: 0.25,
  },
  {
    id: 5,
    waypoints: [
      [-12, -1],
      [-6, 8],
      [5, 9],
      [10, 0],
    ],
    speed: 1.0,
    shirtColor: '#d97b29',
    pantsColor: '#3b2c24',
    hatColor: '#8c2323',
    hasBasket: true,
    startOffset: 0.55,
  },
  {
    id: 6,
    waypoints: [
      [3, 8],
      [-4, 8],
      [-4, 2],
      [3, 2],
    ],
    speed: 0.9,
    shirtColor: '#f2e8d5',
    pantsColor: '#4f3b2f',
    hatColor: '#2f2926',
    startOffset: 0.85,
  },
  {
    id: 7,
    waypoints: [
      [7, -6],
      [12, -1],
      [8, 6],
      [3, 0],
    ],
    speed: 1.1,
    shirtColor: '#8f2d3b',
    pantsColor: '#ede2d0',
    hatColor: '#332924',
    startOffset: 0.15,
  },
  {
    id: 8,
    waypoints: [
      [-11, 7],
      [-5, 3],
      [-9, -3],
      [-14, 2],
    ],
    speed: 0.92,
    shirtColor: '#356b52',
    pantsColor: '#ede4d5',
    hatColor: '#b83b2a',
    hasBasket: true,
    startOffset: 0.62,
  },
];

const WalkingHuman: React.FC<{ spec: VillagerSpec }> = ({ spec }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const segmentLengths = useMemo(() => {
    const lens: number[] = [];
    let total = 0;
    for (let i = 0; i < spec.waypoints.length; i++) {
      const a = spec.waypoints[i];
      const b = spec.waypoints[(i + 1) % spec.waypoints.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      lens.push(len);
      total += len;
    }
    return { lens, total };
  }, [spec.waypoints]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const dist = ((t * spec.speed + spec.startOffset * segmentLengths.total) % segmentLengths.total);

    let acc = 0;
    let segIdx = 0;
    for (let i = 0; i < segmentLengths.lens.length; i++) {
      if (dist <= acc + segmentLengths.lens[i]) {
        segIdx = i;
        break;
      }
      acc += segmentLengths.lens[i];
    }

    const a = spec.waypoints[segIdx];
    const b = spec.waypoints[(segIdx + 1) % spec.waypoints.length];
    const frac = segmentLengths.lens[segIdx] > 0 ? (dist - acc) / segmentLengths.lens[segIdx] : 0;

    const x = a[0] + (b[0] - a[0]) * frac;
    const z = a[1] + (b[1] - a[1]) * frac;
    const bob = Math.abs(Math.sin(t * 7 + spec.id)) * 0.05;

    groupRef.current.position.set(x, bob, z);
    groupRef.current.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);

    const swing = Math.sin(t * 7 + spec.id) * 0.45;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.7;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.7;
  });

  return (
    <group ref={groupRef}>
      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.08, 0.22, 0]} castShadow>
        <boxGeometry args={[0.1, 0.4, 0.1]} />
        <meshStandardMaterial color={spec.pantsColor} roughness={0.85} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.08, 0.22, 0]} castShadow>
        <boxGeometry args={[0.1, 0.4, 0.1]} />
        <meshStandardMaterial color={spec.pantsColor} roughness={0.85} />
      </mesh>

      {/* Torso (Daura Suruwal / Haku Patasi) */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.3, 0.44, 0.18]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.82} />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.2, 0.58, 0]} castShadow>
        <boxGeometry args={[0.08, 0.34, 0.08]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.85} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.2, 0.58, 0]} castShadow>
        <boxGeometry args={[0.08, 0.34, 0.08]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.85} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 0.94, 0]} castShadow>
        <sphereGeometry args={[0.13, 10, 10]} />
        <meshStandardMaterial color="#d8a47f" roughness={0.75} />
      </mesh>

      {/* Traditional Nepali Dhaka Topi */}
      <mesh position={[0, 1.06, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.13, 0.1, 10]} />
        <meshStandardMaterial color={spec.hatColor} roughness={0.8} />
      </mesh>

      {/* Optional woven bamboo Doko basket on back */}
      {spec.hasBasket && (
        <mesh position={[0, 0.72, -0.18]} rotation={[0.2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.08, 0.34, 8]} />
          <meshStandardMaterial color="#b3884c" roughness={0.92} />
        </mesh>
      )}
    </group>
  );
};

/** Charming Bhaktapur stone platform with elders sitting & playing traditional Bagh-Chal */
const CourtyardGathering: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const elders = [
    { pos: [-0.65, 0.42, 0], rotY: Math.PI / 2, color: '#c94a34', hat: '#2b2420' },
    { pos: [0.65, 0.42, 0], rotY: -Math.PI / 2, color: '#e6dac6', hat: '#8f2929' },
    { pos: [0, 0.42, -0.65], rotY: 0, color: '#395c78', hat: '#d4a348' },
    { pos: [0, 0.42, 0.65], rotY: Math.PI, color: '#b55b2c', hat: '#332924' },
  ];

  return (
    <group position={position}>
      {/* Raised brick & stone Falcha seating platform */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.32, 2.5]} />
        <meshStandardMaterial color="#b55537" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.33, 0]} receiveShadow>
        <boxGeometry args={[2.25, 0.06, 2.25]} />
        <meshStandardMaterial color="#d4c5b2" roughness={0.85} />
      </mesh>
      {/* Wooden Bagh-Chal board in center */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.62, 0.06, 0.62]} />
        <meshStandardMaterial color="#e0c38e" roughness={0.75} />
      </mesh>

      {elders.map((e, idx) => (
        <group key={idx} position={e.pos as [number, number, number]} rotation={[0, e.rotY, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[0.3, 0.36, 0.22]} />
            <meshStandardMaterial color={e.color} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#d8a47f" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.59, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, 0.09, 10]} />
            <meshStandardMaterial color={e.hat} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Charming Bhaktapur child flying a colorful diamond kite in the square */
const KiteFlyingChild: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const kiteRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!kiteRef.current) return;
    const t = clock.getElapsedTime();
    kiteRef.current.position.x = 0.6 + Math.sin(t * 2.1) * 0.35;
    kiteRef.current.position.y = 2.6 + Math.cos(t * 2.8) * 0.22;
    kiteRef.current.rotation.z = Math.sin(t * 2.4) * 0.25;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[0.24, 0.36, 0.16]} />
        <meshStandardMaterial color="#3b78b5" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#d8a47f" roughness={0.75} />
      </mesh>
      <mesh ref={kiteRef} position={[0.6, 2.6, 0]} rotation={[0, 0.4, 0.2]} castShadow>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
};

/** Golden butterflies fluttering gently over the square & temples */
const CourtyardButterflies: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () => [
      { cx: -6, cz: -2, r: 2.2, y: 2.4, sp: 1.1 },
      { cx: 4, cz: -4, r: 2.6, y: 2.9, sp: 0.9 },
      { cx: -1, cz: 3, r: 2.0, y: 2.2, sp: 1.3 },
      { cx: 8, cz: 2, r: 2.4, y: 2.6, sp: 1.0 },
      { cx: -8, cz: 4, r: 1.9, y: 2.5, sp: 1.2 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((b, i) => {
      const s = seeds[i];
      b.position.set(
        s.cx + Math.cos(t * s.sp + i) * s.r,
        s.y + Math.sin(t * 3.5 + i * 2) * 0.35,
        s.cz + Math.sin(t * s.sp + i) * s.r
      );
      b.rotation.y = -t * s.sp;
    });
  });

  return (
    <group ref={groupRef}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          <boxGeometry args={[0.22, 0.04, 0.14]} />
          <meshStandardMaterial color="#f59e0b" emissive="#fbbf24" emissiveIntensity={0.45} />
        </mesh>
      ))}
    </group>
  );
};

/** Pecking courtyard pigeons */
const CourtyardPigeons: React.FC = () => {
  const positions: [number, number, number][] = [
    [-2.2, 0.08, 1.4],
    [-1.8, 0.08, 1.7],
    [2.6, 0.08, -1.2],
    [2.9, 0.08, -0.9],
    [-4.5, 0.08, -2.5],
  ];
  return (
    <group>
      {positions.map((pos, i) => (
        <group key={i} position={pos} rotation={[0, i * 1.1, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#c7ccd1" roughness={0.85} />
          </mesh>
          <mesh position={[0.09, 0.06, 0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#9aa3ab" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const NewariTownspeople: React.FC = () => {
  return (
    <group>
      {VILLAGERS.map((spec) => (
        <WalkingHuman key={spec.id} spec={spec} />
      ))}
      <CourtyardGathering position={[4.8, 0, 2.6]} />
      <KiteFlyingChild position={[-1.4, 0, 3.8]} />
      <KiteFlyingChild position={[2.2, 0, -3.2]} />
      <CourtyardButterflies />
      <CourtyardPigeons />
    </group>
  );
};
