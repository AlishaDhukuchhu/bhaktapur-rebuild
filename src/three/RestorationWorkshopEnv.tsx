import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import { getNewariTextures } from './textures';
import { getIsometricPlazaTextures } from './isometricSprites';

/** Atmospheric floating sunlit dust motes inside the restoration workshop courtyard */
const SunlitDustMotes: React.FC<{ boost?: boolean }> = ({ boost = false }) => {
  const groupRef = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => ({
        x: ((i * 73) % 100) / 100 * 18 - 9,
        z: ((i * 41) % 100) / 100 * 18 - 9,
        yBase: 0.8 + ((i * 59) % 100) / 100 * 8.5,
        phase: i * 0.65,
        speed: 0.25 + (i % 5) * 0.08,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((m, i) => {
      const s = seeds[i];
      m.position.set(
        s.x + Math.sin(t * s.speed + s.phase) * 0.55,
        s.yBase + Math.cos(t * (s.speed * 1.4) + s.phase) * 0.45,
        s.z + Math.cos(t * s.speed + s.phase) * 0.45
      );
    });
  });

  return (
    <group ref={groupRef}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[boost ? 0.06 : 0.042, 6, 6]} />
          <meshBasicMaterial
            color={boost ? '#fff3b0' : '#ffe4a3'}
            transparent
            opacity={boost ? 0.85 : 0.55}
          />
        </mesh>
      ))}
    </group>
  );
};

/** Wooden bamboo restoration scaffolding that smoothly lowers away during the cinematic reveal */
const AnimatedScaffolding: React.FC<{ hide: boolean }> = ({ hide }) => {
  const ref = useRef<THREE.Group>(null);
  const progress = useRef(hide ? 1 : 0);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = hide ? 1 : 0;
    progress.current = THREE.MathUtils.lerp(progress.current, target, Math.min(1, delta * 1.8));
    const p = progress.current;
    ref.current.position.y = -p * 9.5;
    ref.current.scale.setScalar(Math.max(0.01, 1 - p * 0.15));
    ref.current.visible = p < 0.96;
  });

  const posts: [number, number, number][] = [
    [-4.1, 3.3, 4.1],
    [4.1, 3.3, 4.1],
    [-4.1, 3.3, -4.1],
    [4.1, 3.3, -4.1],
    [0, 3.3, -4.1],
  ];
  const levelsY = [1.4, 3.1, 4.9, 6.4];

  return (
    <group ref={ref}>
      {posts.map((pos, i) => (
        <mesh key={i} position={pos} castShadow>
          <cylinderGeometry args={[0.075, 0.09, 6.8, 7]} />
          <meshStandardMaterial color="#b08448" roughness={0.86} />
        </mesh>
      ))}
      {levelsY.map((y, idx) => (
        <group key={idx} position={[0, y, 0]}>
          {/* Back horizontal beam */}
          <mesh position={[0, 0, -4.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 8.4, 6]} />
            <meshStandardMaterial color="#c49a5c" roughness={0.86} />
          </mesh>
          {/* Side beams */}
          <mesh position={[-4.1, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 8.4, 6]} />
            <meshStandardMaterial color="#c49a5c" roughness={0.86} />
          </mesh>
          <mesh position={[4.1, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 8.4, 6]} />
            <meshStandardMaterial color="#c49a5c" roughness={0.86} />
          </mesh>
          {/* Narrow timber walkway planks along sides */}
          {idx < 2 && (
            <mesh position={[-4.1, 0.06, 0]} receiveShadow>
              <boxGeometry args={[0.7, 0.08, 8.0]} />
              <meshStandardMaterial color="#6e4425" roughness={0.88} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

/** Workshop tools, brick stacks, carved timber pillars on trestles, and brass diyo lamps */
const WorkshopProps: React.FC = () => {
  const textures = useMemo(() => getNewariTextures(), []);
  return (
    <group>
      {/* Stacked Dachi Appa bricks */}
      {[
        [-7.2, 0, 5.2],
        [7.4, 0, -4.6],
      ].map((pos, idx) => (
        <group key={`bs_${idx}`} position={pos as [number, number, number]} rotation={[0, idx * 0.4 + 0.2, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 0.48, 0.9]} />
            <meshStandardMaterial map={textures.brick} roughness={0.86} />
            <Edges threshold={25} color="#3a1c0e" />
          </mesh>
          <mesh position={[0.1, 0.62, -0.05]} castShadow receiveShadow>
            <boxGeometry args={[1.1, 0.28, 0.72]} />
            <meshStandardMaterial map={textures.brick} roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Carved timber pillar resting on wooden sawhorse trestles */}
      <group position={[7.0, 0, 4.4]} rotation={[0, -0.5, 0]}>
        <mesh position={[-1.0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.18, 0.7, 0.8]} />
          <meshStandardMaterial color="#59331c" roughness={0.88} />
        </mesh>
        <mesh position={[1.0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.18, 0.7, 0.8]} />
          <meshStandardMaterial color="#59331c" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.84, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.22, 0.24, 3.2, 10]} />
          <meshStandardMaterial color="#422413" roughness={0.78} />
        </mesh>
        {/* Brass cap on timber log */}
        <mesh position={[1.6, 0.84, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.23, 0.23, 0.14, 10]} />
          <meshStandardMaterial color="#c9932e" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* Master's wooden workbench with mallet & scroll */}
      <group position={[-7.6, 0, -4.4]} rotation={[0, 0.6, 0]}>
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.14, 1.0]} />
          <meshStandardMaterial color="#6e4126" roughness={0.82} />
          <Edges threshold={25} color="#2b170c" />
        </mesh>
        {[
          [-0.95, 0.3, -0.38],
          [0.95, 0.3, -0.38],
          [-0.95, 0.3, 0.38],
          [0.95, 0.3, 0.38],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <boxGeometry args={[0.14, 0.6, 0.14]} />
            <meshStandardMaterial color="#472816" roughness={0.86} />
          </mesh>
        ))}
        {/* Architectural blueprint scroll */}
        <mesh position={[-0.45, 0.72, 0]} rotation={[0, 0.18, 0]}>
          <boxGeometry args={[0.92, 0.03, 0.62]} />
          <meshStandardMaterial color="#f5e6c4" roughness={0.85} />
        </mesh>
        {/* Wooden carving mallet */}
        <mesh position={[0.55, 0.74, 0.1]} rotation={[0, 0.5, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.45, 6]} />
          <meshStandardMaterial color="#7d4e2e" roughness={0.8} />
        </mesh>
        <mesh position={[0.72, 0.78, 0]} rotation={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.2, 0.16, 0.16]} />
          <meshStandardMaterial color="#472816" roughness={0.78} />
        </mesh>
      </group>

      {/* Terracotta tile stacks */}
      <group position={[-4.5, 0, -7.2]}>
        {[0, 0.15, 0.3, 0.45].map((y, i) => (
          <mesh key={i} position={[i * 0.04, y + 0.08, 0]} castShadow>
            <boxGeometry args={[1.1, 0.12, 0.75]} />
            <meshStandardMaterial map={textures.roofTile} roughness={0.84} />
          </mesh>
        ))}
      </group>

      {/* Ceremonial brass corner oil lamps (Diyo) */}
      {[
        [-5.2, 0, 5.2],
        [5.2, 0, 5.2],
        [-5.2, 0, -5.2],
        [5.2, 0, -5.2],
      ].map((pos, i) => (
        <group key={`dl_${i}`} position={pos as [number, number, number]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.22, 0.9, 8]} />
            <meshStandardMaterial color="#7d7165" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.98, 0]}>
            <cylinderGeometry args={[0.2, 0.14, 0.12, 10]} />
            <meshStandardMaterial color="#d4a14a" metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#ffe082" emissive="#ff9f1c" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Newari brick courtyard perimeter walls & carved wood pavilion facade backdrop */
const CourtyardWalls: React.FC = () => {
  const textures = useMemo(() => getNewariTextures(), []);
  return (
    <group>
      {/* Rear carved Newari courtyard wall & colonnade */}
      <group position={[0, 0, -13.5]}>
        <mesh position={[0, 1.6, 0]} receiveShadow>
          <boxGeometry args={[28, 3.2, 0.8]} />
          <meshStandardMaterial map={textures.brick} roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.45, 0.25]} castShadow>
          <boxGeometry args={[29, 0.48, 2.2]} />
          <meshStandardMaterial map={textures.roofTile} roughness={0.84} />
          <Edges threshold={25} color="#3b1b0e" />
        </mesh>
        {/* Decorative carved wooden arches along back wall */}
        {[-9, -3, 3, 9].map((x, i) => (
          <group key={i} position={[x, 1.6, 0.48]}>
            <mesh>
              <boxGeometry args={[2.1, 1.4, 0.18]} />
              <meshStandardMaterial map={textures.carvedWood} roughness={0.78} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Low side brick garden walls */}
      {[-13.5, 13.5].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.9, 0]} receiveShadow>
            <boxGeometry args={[0.8, 1.8, 27]} />
            <meshStandardMaterial map={textures.brick} roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.9, 0]}>
            <boxGeometry args={[1.15, 0.22, 27.2]} />
            <meshStandardMaterial map={textures.roofTile} roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Subtle fluttering prayer flag strings spanning courtyard corners */}
      {[
        { a: [-13, 3.8, -12], b: [-4.1, 6.2, -4.1] },
        { a: [13, 3.8, -12], b: [4.1, 6.2, -4.1] },
      ].map((seg, sIdx) => {
        const colors = ['#2b6cb0', '#f7fafc', '#c53030', '#2f855a', '#ecc94b'];
        return (
          <group key={sIdx}>
            {Array.from({ length: 10 }).map((_, i) => {
              const f = (i + 1) / 11;
              const x = seg.a[0] + (seg.b[0] - seg.a[0]) * f;
              const y = seg.a[1] + (seg.b[1] - seg.a[1]) * f - Math.sin(f * Math.PI) * 0.55;
              const z = seg.a[2] + (seg.b[2] - seg.a[2]) * f;
              return (
                <mesh key={i} position={[x, y, z]} rotation={[0, 0.3, Math.sin(i) * 0.15]}>
                  <planeGeometry args={[0.38, 0.44]} />
                  <meshStandardMaterial color={colors[i % colors.length]} side={THREE.DoubleSide} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/** Celebrating villagers & fluttering pigeons appearing when monument is restored */
const CelebrationCrowd: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const pigeonsRef = useRef<THREE.Group>(null);

  const villagers: { x: number; z: number; shirt: string; hat: string; rot: number }[] = [
    { x: -5.8, z: 4.5, shirt: '#c93b2b', hat: '#2b2420', rot: 0.9 },
    { x: -4.2, z: 6.2, shirt: '#e5b352', hat: '#8f2929', rot: 0.5 },
    { x: 4.4, z: 5.8, shirt: '#2b5f8f', hat: '#f0e6d6', rot: -0.6 },
    { x: 6.0, z: 3.8, shirt: '#8c2640', hat: '#ffd166', rot: -1.1 },
    { x: 0.4, z: 6.8, shirt: '#2f855a', hat: '#2b2420', rot: Math.PI },
  ];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.children.forEach((v, i) => {
        v.position.y = Math.abs(Math.sin(t * 4.5 + i * 1.1)) * 0.14;
      });
    }
    if (pigeonsRef.current) {
      pigeonsRef.current.children.forEach((p, i) => {
        const a = t * 0.85 + i * 1.05;
        const r = 4.6 + (i % 3) * 1.1;
        p.position.set(Math.cos(a) * r, 4.2 + Math.sin(t * 2.5 + i) * 0.9 + (i % 2) * 1.4, Math.sin(a) * r);
        p.rotation.y = -a;
      });
    }
  });

  return (
    <group>
      <group ref={groupRef}>
        {villagers.map((v, i) => (
          <group key={i} position={[v.x, 0, v.z]} rotation={[0, v.rot, 0]} scale={[1.15, 1.15, 1.15]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <boxGeometry args={[0.24, 0.46, 0.16]} />
              <meshStandardMaterial color="#efe5d1" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.68, 0]} castShadow>
              <boxGeometry args={[0.34, 0.48, 0.2]} />
              <meshStandardMaterial color={v.shirt} roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.06, 0]} castShadow>
              <sphereGeometry args={[0.14, 10, 10]} />
              <meshStandardMaterial color="#d8a27b" roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.2, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.14, 0.1, 10]} />
              <meshStandardMaterial color={v.hat} roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Pigeons circling overhead in golden celebration */}
      <group ref={pigeonsRef}>
        {Array.from({ length: 6 }).map((_, i) => (
          <group key={i}>
            <mesh>
              <sphereGeometry args={[0.14, 8, 8]} />
              <meshStandardMaterial color="#e5e9ee" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.02, 0]} rotation={[0, 0, 0.2]}>
              <boxGeometry args={[0.52, 0.03, 0.18]} />
              <meshStandardMaterial color="#cfd6de" roughness={0.82} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

interface RestorationWorkshopEnvProps {
  isRestored: boolean;
  cinematicReveal: boolean;
}

export const RestorationWorkshopEnv: React.FC<RestorationWorkshopEnvProps> = ({
  isRestored,
  cinematicReveal,
}) => {
  const plazaTextures = useMemo(() => getIsometricPlazaTextures(), []);

  return (
    <group>
      {/* Warm sunlit Himalayan workshop sky & golden fog */}
      <color attach="background" args={[cinematicReveal ? '#f2cfa0' : '#d8b68c']} />
      <fog attach="fog" args={[cinematicReveal ? '#f2cfa0' : '#d8b68c', 18, 44]} />

      <hemisphereLight
        args={[cinematicReveal ? '#fff6d6' : '#fff0d1', '#7a4d2f', cinematicReveal ? 1.35 : 1.08]}
      />
      <directionalLight
        position={[14, 22, 16]}
        intensity={cinematicReveal ? 2.1 : 1.65}
        color={cinematicReveal ? '#ffe9b3' : '#fff0d1'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />
      <directionalLight position={[-14, 10, -12]} intensity={0.48} color="#ffcaa0" />

      {/* Traditional Dachi Appa Brick Courtyard Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial map={plazaTextures.brickWalkway} roughness={0.9} />
      </mesh>

      {/* Pale Carved Stone Central Plaza Pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]} receiveShadow>
        <circleGeometry args={[6.4, 48]} />
        <meshStandardMaterial map={plazaTextures.stoneTiles} roughness={0.86} />
      </mesh>

      {/* Painted Sacred Lotus Mandala Inlay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[9.2, 9.2]} />
        <meshBasicMaterial map={plazaTextures.mandalaInlay} transparent opacity={0.62} />
      </mesh>

      <CourtyardWalls />
      <WorkshopProps />
      <AnimatedScaffolding hide={isRestored || cinematicReveal} />
      <SunlitDustMotes boost={cinematicReveal || isRestored} />

      {(isRestored || cinematicReveal) && <CelebrationCrowd />}
    </group>
  );
};
