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

/** Walking Newari citizens spanning Wards 1–8 (Dudhpati -> Durbar -> Pottery -> Taumadhi -> Dattatreya -> Chyamasingh) */
const VILLAGERS: VillagerSpec[] = [
  // Taumadhi Square walkers (Ward 5)
  {
    id: 1,
    waypoints: [[-4, 2], [6, 2], [6, -7], [-4, -7]],
    speed: 1.25,
    shirtColor: '#c93b2b',
    pantsColor: '#f2ece1',
    hatColor: '#2d2520',
    hasBasket: true,
    startOffset: 0.1,
  },
  {
    id: 2,
    waypoints: [[-8, 3], [2, 5], [8, 1], [1, -4]],
    speed: 1.05,
    shirtColor: '#e8dcc8',
    pantsColor: '#3a332e',
    hatColor: '#9e2a2b',
    startOffset: 0.42,
  },
  // Durbar Square walkers (Ward 3)
  {
    id: 3,
    waypoints: [[-20, -2], [-10, -2], [-10, -10], [-20, -10]],
    speed: 1.1,
    shirtColor: '#2b5f8f',
    pantsColor: '#f0e6d6',
    hatColor: '#d9a441',
    hasBasket: true,
    startOffset: 0.65,
  },
  {
    id: 4,
    waypoints: [[-18, 2], [-11, 2], [-11, -5], [-18, -5]],
    speed: 0.95,
    shirtColor: '#b5442e',
    pantsColor: '#29211d',
    hatColor: '#e6d5b8',
    startOffset: 0.25,
  },
  // Dudhpati Pond promenade walkers (Ward 1)
  {
    id: 5,
    waypoints: [[-30, 8], [-22, 8], [-22, 0], [-30, 0]],
    speed: 0.9,
    shirtColor: '#d97b29',
    pantsColor: '#3b2c24',
    hatColor: '#8c2323',
    hasBasket: true,
    startOffset: 0.5,
  },
  // Pottery Square walkers (Ward 4)
  {
    id: 6,
    waypoints: [[-14, 12], [-5, 12], [-5, 6], [-14, 6]],
    speed: 0.92,
    shirtColor: '#f2e8d5',
    pantsColor: '#4f3b2f',
    hatColor: '#2f2926',
    hasBasket: true,
    startOffset: 0.8,
  },
  // Inacho & Dattatreya walkers (Wards 6 & 7)
  {
    id: 7,
    waypoints: [[8, -4], [19, -4], [19, 3], [8, 3]],
    speed: 1.15,
    shirtColor: '#8f2d3b',
    pantsColor: '#ede2d0',
    hatColor: '#332924',
    startOffset: 0.15,
  },
  {
    id: 8,
    waypoints: [[14, 5], [24, 5], [24, -2], [14, -2]],
    speed: 1.0,
    shirtColor: '#356b52',
    pantsColor: '#ede4d5',
    hatColor: '#b83b2a',
    hasBasket: true,
    startOffset: 0.58,
  },
  // Chyamasingh riverside walkers (Ward 8)
  {
    id: 9,
    waypoints: [[23, 8], [28, 2], [25, -4], [21, 3]],
    speed: 0.95,
    shirtColor: '#c95532',
    pantsColor: '#f5ebd6',
    hatColor: '#2b2420',
    startOffset: 0.33,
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
    const dist = (t * spec.speed + spec.startOffset * segmentLengths.total) % segmentLengths.total;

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
    const bob = Math.abs(Math.sin(t * 7 + spec.id)) * 0.06;

    groupRef.current.position.set(x, bob, z);
    groupRef.current.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);

    const swing = Math.sin(t * 7 + spec.id) * 0.48;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.72;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.72;
  });

  return (
    <group ref={groupRef} scale={[1.15, 1.15, 1.15]}>
      {/* Ground contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.24, 12]} />
        <meshBasicMaterial color="#2b1a0e" transparent opacity={0.32} />
      </mesh>
      <mesh ref={leftLegRef} position={[-0.08, 0.22, 0]} castShadow>
        <boxGeometry args={[0.1, 0.4, 0.1]} />
        <meshStandardMaterial color={spec.pantsColor} roughness={0.85} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.08, 0.22, 0]} castShadow>
        <boxGeometry args={[0.1, 0.4, 0.1]} />
        <meshStandardMaterial color={spec.pantsColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.3, 0.44, 0.18]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.82} />
      </mesh>
      <mesh ref={leftArmRef} position={[-0.2, 0.58, 0]} castShadow>
        <boxGeometry args={[0.08, 0.34, 0.08]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.85} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.2, 0.58, 0]} castShadow>
        <boxGeometry args={[0.08, 0.34, 0.08]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.94, 0]} castShadow>
        <sphereGeometry args={[0.13, 10, 10]} />
        <meshStandardMaterial color="#d8a47f" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.06, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.13, 0.1, 10]} />
        <meshStandardMaterial color={spec.hatColor} roughness={0.8} />
      </mesh>
      {spec.hasBasket && (
        <mesh position={[0, 0.72, -0.18]} rotation={[0.2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.08, 0.34, 8]} />
          <meshStandardMaterial color="#b3884c" roughness={0.92} />
        </mesh>
      )}
    </group>
  );
};

/** Animated Newari Mason / Artisan actively working with a wooden mallet near restoration sites */
const WorkingArtisan: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  shirtColor: string;
}> = ({ position, rotationY = 0, shirtColor }) => {
  const armRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!armRef.current) return;
    const t = clock.getElapsedTime();
    armRef.current.rotation.x = -0.6 + Math.sin(t * 6.5 + position[0]) * 0.55;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[1.15, 1.15, 1.15]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.26, 12]} />
        <meshBasicMaterial color="#2b1a0e" transparent opacity={0.32} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.24, 0.4, 0.16]} />
        <meshStandardMaterial color="#3b2f28" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.3, 0.44, 0.18]} />
        <meshStandardMaterial color={shirtColor} roughness={0.82} />
      </mesh>
      {/* Hammering right arm + wooden mallet */}
      <group ref={armRef} position={[0.2, 0.68, 0.06]}>
        <mesh position={[0, -0.14, 0.12]} castShadow>
          <boxGeometry args={[0.08, 0.32, 0.08]} />
          <meshStandardMaterial color={shirtColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.24, 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.28, 6]} />
          <meshStandardMaterial color="#7a4e2a" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.24, 0.4]} castShadow>
          <boxGeometry args={[0.14, 0.1, 0.1]} />
          <meshStandardMaterial color="#5c361a" roughness={0.8} />
        </mesh>
      </group>
      <mesh position={[0, 0.94, 0]} castShadow>
        <sphereGeometry args={[0.13, 10, 10]} />
        <meshStandardMaterial color="#d8a47f" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.06, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.13, 0.1, 10]} />
        <meshStandardMaterial color="#9e2a2b" roughness={0.8} />
      </mesh>
      {/* Small stack of terracotta bricks in front of the worker */}
      <mesh position={[0, 0.18, 0.45]} castShadow>
        <boxGeometry args={[0.42, 0.3, 0.28]} />
        <meshStandardMaterial color="#b84a2d" roughness={0.88} />
      </mesh>
    </group>
  );
};

/** Animated Potter spinning a wooden wheel in Pottery Square (Ward 4) */
const WorkingPotter: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const wheelRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (wheelRef.current) wheelRef.current.rotation.y += delta * 5.2;
  });
  return (
    <group position={position} scale={[1.15, 1.15, 1.15]}>
      {/* Spinning potter's wheel */}
      <mesh ref={wheelRef} position={[0, 0.16, 0.48]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.08, 14]} />
        <meshStandardMaterial color="#6e4226" roughness={0.8} />
      </mesh>
      {/* Clay pot being shaped */}
      <mesh position={[0, 0.3, 0.48]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.22, 10]} />
        <meshStandardMaterial color="#b85230" roughness={0.82} />
      </mesh>
      {/* Seated potter */}
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[0.32, 0.4, 0.22]} />
        <meshStandardMaterial color="#d9c6a5" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#d8a47f" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.76, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.09, 10]} />
        <meshStandardMaterial color="#2f2622" roughness={0.8} />
      </mesh>
    </group>
  );
};

/** Charming Bhaktapur stone Falcha platform with elders playing traditional Bagh-Chal */
const CourtyardGathering: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const elders = [
    { pos: [-0.65, 0.42, 0], rotY: Math.PI / 2, color: '#c94a34', hat: '#2b2420' },
    { pos: [0.65, 0.42, 0], rotY: -Math.PI / 2, color: '#e6dac6', hat: '#8f2929' },
    { pos: [0, 0.42, -0.65], rotY: 0, color: '#395c78', hat: '#d4a348' },
    { pos: [0, 0.42, 0.65], rotY: Math.PI, color: '#b55b2c', hat: '#332924' },
  ];

  return (
    <group position={position}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.32, 2.5]} />
        <meshStandardMaterial color="#b55537" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.33, 0]} receiveShadow>
        <boxGeometry args={[2.25, 0.06, 2.25]} />
        <meshStandardMaterial color="#d4c5b2" roughness={0.85} />
      </mesh>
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

/** Golden butterflies fluttering gently over the squares & temples */
const CourtyardButterflies: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () => [
      { cx: -14, cz: -3, r: 2.5, y: 2.5, sp: 1.0 },
      { cx: 1, cz: -2, r: 2.8, y: 3.0, sp: 0.9 },
      { cx: -9, cz: 9, r: 2.2, y: 2.2, sp: 1.25 },
      { cx: 16, cz: 0, r: 2.5, y: 2.6, sp: 1.05 },
      { cx: -24, cz: 4, r: 2.1, y: 2.4, sp: 1.15 },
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
          <boxGeometry args={[0.24, 0.04, 0.16]} />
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
    [-13.5, 0.08, -1.2],
    [-12.9, 0.08, -0.8],
    [13.5, 0.08, 1.5],
    [14.0, 0.08, 1.8],
  ];
  return (
    <group>
      {positions.map((pos, i) => (
        <group key={i} position={pos} rotation={[0, i * 1.1, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.11, 8, 8]} />
            <meshStandardMaterial color="#c7ccd1" roughness={0.85} />
          </mesh>
          <mesh position={[0.09, 0.06, 0]}>
            <sphereGeometry args={[0.06, 8, 8]} />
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
      {/* Artisans actively restoring monuments & spinning pottery */}
      <WorkingArtisan position={[-1.8, 0, -2.5]} rotationY={0.4} shirtColor="#c95532" />
      <WorkingArtisan position={[5.6, 0, -1.2]} rotationY={-0.6} shirtColor="#3a6b4c" />
      <WorkingArtisan position={[-13.5, 0, -5.8]} rotationY={0.2} shirtColor="#b5442e" />
      <WorkingArtisan position={[16.5, 0, -2.2]} rotationY={-0.3} shirtColor="#2b5f8f" />
      <WorkingPotter position={[-10.8, 0, 9.2]} />
      <WorkingPotter position={[-7.6, 0, 9.8]} />
      {/* Elders playing Bagh-Chal & children flying kites */}
      <CourtyardGathering position={[2.8, 0, 4.6]} />
      <KiteFlyingChild position={[-3.2, 0, 3.8]} />
      <KiteFlyingChild position={[-15.2, 0, 1.8]} />
      <CourtyardButterflies />
      <CourtyardPigeons />
    </group>
  );
};
