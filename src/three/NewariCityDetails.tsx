import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import { useGameStore } from '../store/gameStore';
import { MONUMENT_ORDER } from '../data/monuments';
import { MONUMENT_WORLD_COORDS } from '../data/gameContent';
import { getNewariTextures, NewariPbrTextures } from './textures';

type HouseStyle = 'traditional' | 'balcony' | 'shophouse' | 'pati';

interface HouseSpec {
  pos: [number, number, number];
  rot: number;
  style: HouseStyle;
  scale?: number;
}

/** Authentic double-pitched Newari Jhingati gable roof with overhang, ridge beam & timber fascia */
const PitchedNewariRoof: React.FC<{
  width: number;
  depth: number;
  height: number;
  textures: NewariPbrTextures;
  withFinial?: boolean;
}> = ({ width, depth, height, textures, withFinial = false }) => {
  const slopeLen = Math.hypot(depth * 0.56, height);
  const angle = Math.atan2(height, depth * 0.56);
  const overW = width + 0.58;

  return (
    <group>
      {/* Front & Rear tiled Jhingati roof slopes */}
      <mesh
        position={[0, height * 0.48, depth * 0.28]}
        rotation={[angle, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[overW, 0.12, slopeLen]} />
        <meshStandardMaterial
          map={textures.roofTile}
          bumpMap={textures.roofTileBump}
          bumpScale={0.08}
          roughnessMap={textures.roofTileRough}
          roughness={0.86}
        />
        <Edges threshold={25} color="#2d130a" />
      </mesh>
      <mesh
        position={[0, height * 0.48, -depth * 0.28]}
        rotation={[-angle, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[overW, 0.12, slopeLen]} />
        <meshStandardMaterial
          map={textures.roofTile}
          bumpMap={textures.roofTileBump}
          bumpScale={0.08}
          roughnessMap={textures.roofTileRough}
          roughness={0.86}
        />
        <Edges threshold={25} color="#2d130a" />
      </mesh>
      {/* Molded terracotta ridge beam */}
      <mesh position={[0, height + 0.04, 0]} castShadow>
        <boxGeometry args={[overW + 0.08, 0.16, 0.24]} />
        <meshStandardMaterial color="#8f361e" roughness={0.8} />
      </mesh>
      {/* Brick gable end triangles */}
      {[-width * 0.48, width * 0.48].map((gx, i) => (
        <mesh key={i} position={[gx, height * 0.42, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <cylinderGeometry args={[0.02, depth * 0.48, height * 0.92, 3]} />
          <meshStandardMaterial map={textures.brick} roughness={0.88} />
        </mesh>
      ))}
      {/* Optional gilded miniature finial */}
      {withFinial && (
        <mesh position={[0, height + 0.26, 0]}>
          <coneGeometry args={[0.11, 0.34, 8]} />
          <meshStandardMaterial color="#d4a14a" metalness={0.84} roughness={0.24} />
        </mesh>
      )}
    </group>
  );
};

/** 4 authentic, realistic PBR 3D Newari building styles seated firmly on embedded stone plinths */
const Newari3DTownhouse: React.FC<{
  spec: HouseSpec;
  isDark: boolean;
}> = ({ spec, isDark }) => {
  const textures = useMemo(() => getNewariTextures(), []);
  const peacockTex = textures.peacockArt;
  const s = spec.scale ?? 1;

  const winEmissive = isDark ? 1.55 : 0.06;
  const winColor = isDark ? '#ffe082' : '#2a1810';

  const brickMat = (
    <meshStandardMaterial
      map={textures.brick}
      bumpMap={textures.brickBump}
      bumpScale={0.06}
      roughnessMap={textures.brickRough}
      roughness={0.86}
    />
  );

  const stoneMat = (
    <meshStandardMaterial
      map={textures.stone}
      bumpMap={textures.stoneBump}
      bumpScale={0.07}
      roughnessMap={textures.stoneRough}
      roughness={0.92}
    />
  );

  const woodMat = (
    <meshStandardMaterial
      map={textures.salBeam}
      bumpMap={textures.salBeamBump}
      bumpScale={0.04}
      roughness={0.78}
    />
  );

  return (
    <group position={spec.pos} rotation={[0, spec.rot, 0]} scale={[s, s, s]}>
      {spec.style === 'pati' ? (
        <group>
          <mesh position={[0, 0.13, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.3, 0.44, 2.3]} />
            {brickMat}
            <Edges threshold={25} color="#3a1c0e" />
          </mesh>
          <mesh position={[0, 0.36, 0]} receiveShadow>
            <boxGeometry args={[4.1, 0.06, 2.1]} />
            {woodMat}
          </mesh>
          <mesh position={[0, 1.32, -0.9]} castShadow receiveShadow>
            <boxGeometry args={[4.0, 1.9, 0.3]} />
            {brickMat}
          </mesh>
          {[-1.7, -0.58, 0.58, 1.7].map((x, i) => (
            <group key={i} position={[x, 1.28, 0.84]}>
              <mesh castShadow>
                <boxGeometry args={[0.16, 1.8, 0.16]} />
                {woodMat}
              </mesh>
              <mesh position={[0, 0.82, 0]}>
                <boxGeometry args={[0.3, 0.12, 0.22]} />
                {woodMat}
              </mesh>
            </group>
          ))}
          <mesh position={[0, 2.26, 0]} castShadow>
            <boxGeometry args={[4.3, 0.16, 2.35]} />
            {woodMat}
          </mesh>
          <group position={[0, 2.32, 0]}>
            <PitchedNewariRoof width={4.2} depth={2.5} height={0.95} textures={textures} />
          </group>
        </group>
      ) : spec.style === 'shophouse' ? (
        <group>
          {/* Embedded carved stone plinth + front steps */}
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.95, 0.32, 2.85]} />
            {stoneMat}
            <Edges threshold={25} color="#3a3028" />
          </mesh>
          <mesh position={[0, 0.08, 1.56]} receiveShadow>
            <boxGeometry args={[1.4, 0.22, 0.42]} />
            {stoneMat}
          </mesh>
          {/* Whitewashed lime-plaster ground floor (Surkhi-Chuna) */}
          <mesh position={[0, 0.94, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.55, 1.44, 2.45]} />
            <meshStandardMaterial
              map={textures.plaster}
              bumpMap={textures.plasterBump}
              bumpScale={0.04}
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0, 0.72, 1.24]}>
            <boxGeometry args={[1.65, 1.05, 0.1]} />
            <meshStandardMaterial map={textures.carvedWood} roughness={0.78} />
          </mesh>
          {/* Terracotta-gold striped cloth awning + side support poles */}
          <mesh position={[0, 1.48, 1.52]} rotation={[0.3, 0, 0]} castShadow>
            <boxGeometry args={[2.95, 0.07, 0.8]} />
            <meshStandardMaterial color="#c97a2b" roughness={0.76} />
          </mesh>
          {[-1.35, 1.35].map((px, i) => (
            <mesh key={i} position={[px, 0.8, 1.84]}>
              <cylinderGeometry args={[0.035, 0.04, 1.22, 6]} />
              {woodMat}
            </mesh>
          ))}
          {[-1.35, 1.35].map((x, i) => (
            <group key={i} position={[x, 0.34, 1.36]}>
              <mesh>
                <cylinderGeometry args={[0.12, 0.09, 0.2, 8]} />
                <meshStandardMaterial color="#b8502e" roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.16, 0]}>
                <sphereGeometry args={[0.14, 8, 8]} />
                <meshStandardMaterial color="#f59e0b" roughness={0.78} />
              </mesh>
            </group>
          ))}
          {/* Upper Dachi Appa brick stories + horizontal cornice band */}
          <mesh position={[0, 1.66, 0]}>
            <boxGeometry args={[3.66, 0.12, 2.58]} />
            {woodMat}
          </mesh>
          <mesh position={[0, 2.66, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.5, 2.0, 2.4]} />
            {brickMat}
            <Edges threshold={25} color="#3a1c0e" />
          </mesh>
          {/* Carved projecting window featuring Peacock Window texture */}
          <group position={[0, 3.05, 1.28]}>
            <mesh castShadow>
              <boxGeometry args={[1.9, 0.78, 0.28]} />
              {woodMat}
            </mesh>
            <mesh position={[0, 0, 0.15]}>
              <planeGeometry args={[1.55, 0.64]} />
              <meshStandardMaterial
                map={peacockTex}
                emissive="#ffaa33"
                emissiveIntensity={isDark ? 0.45 : 0}
                roughness={0.7}
              />
            </mesh>
          </group>
          <group position={[0, 3.66, 0]}>
            <PitchedNewariRoof width={3.65} depth={2.55} height={1.15} textures={textures} />
          </group>
        </group>
      ) : spec.style === 'balcony' ? (
        <group>
          <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.15, 0.34, 2.95]} />
            {stoneMat}
            <Edges threshold={25} color="#3a3028" />
          </mesh>
          <mesh position={[0, 1.98, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.75, 3.45, 2.55]} />
            {brickMat}
            <Edges threshold={25} color="#3a1c0e" />
          </mesh>
          <mesh position={[0, 0.9, 1.29]}>
            <boxGeometry args={[1.65, 1.35, 0.1]} />
            <meshStandardMaterial map={textures.carvedWood} roughness={0.78} />
          </mesh>
          {/* Horizontal stringcourse */}
          <mesh position={[0, 1.96, 0]}>
            <boxGeometry args={[3.88, 0.1, 2.66]} />
            {woodMat}
          </mesh>
          {/* Projecting San-Jhyal carved balcony bay */}
          <mesh position={[0, 2.86, 1.4]} castShadow>
            <boxGeometry args={[3.25, 0.96, 0.44]} />
            <meshStandardMaterial
              map={textures.carvedWood}
              bumpMap={textures.carvedWoodBump}
              bumpScale={0.07}
              roughness={0.72}
            />
            <Edges threshold={25} color="#211008" />
          </mesh>
          {[-1.0, -0.34, 0.34, 1.0].map((wx, i) => (
            <mesh key={i} position={[wx, 2.86, 1.63]}>
              <planeGeometry args={[0.38, 0.48]} />
              <meshStandardMaterial color={winColor} emissive="#ffaa33" emissiveIntensity={winEmissive} />
            </mesh>
          ))}
          {[-1.2, 0, 1.2].map((bx, i) => (
            <mesh key={i} position={[bx, 2.24, 1.38]} rotation={[0.45, 0, 0]} castShadow>
              <boxGeometry args={[0.12, 0.48, 0.12]} />
              {woodMat}
            </mesh>
          ))}
          <group position={[0, 3.68, 0]}>
            <PitchedNewariRoof width={3.9} depth={2.75} height={1.25} textures={textures} withFinial />
          </group>
        </group>
      ) : (
        <group>
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.74, 0.32, 2.64]} />
            {stoneMat}
            <Edges threshold={25} color="#3a3028" />
          </mesh>
          <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 2.58, 2.3]} />
            {brickMat}
            <Edges threshold={25} color="#3a1c0e" />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <boxGeometry args={[3.5, 0.1, 2.4]} />
            {woodMat}
          </mesh>
          <group position={[0, 2.06, 1.24]}>
            <mesh castShadow>
              <boxGeometry args={[2.12, 0.74, 0.32]} />
              {woodMat}
            </mesh>
            {[-0.65, 0, 0.65].map((wx, i) => (
              <mesh key={i} position={[wx, 0, 0.17]}>
                <planeGeometry args={[0.38, 0.44]} />
                <meshStandardMaterial color={winColor} emissive="#ffaa33" emissiveIntensity={winEmissive} />
              </mesh>
            ))}
          </group>
          <mesh position={[0, 0.8, 1.17]}>
            <boxGeometry args={[1.6, 1.2, 0.08]} />
            <meshStandardMaterial map={textures.carvedWood} roughness={0.78} />
          </mesh>
          <group position={[0, 2.78, 0]}>
            <PitchedNewariRoof width={3.55} depth={2.45} height={1.08} textures={textures} />
          </group>
        </group>
      )}
    </group>
  );
};

/** Traditional Bhaktapur street market stall grounded solidly on pavement */
const MarketStall: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  awningColor: string;
}> = ({ position, rotationY = 0, awningColor }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {[
      [-0.95, 0.85, -0.5],
      [0.95, 0.85, -0.5],
      [-0.95, 0.85, 0.5],
      [0.95, 0.85, 0.5],
    ].map((p, i) => (
      <mesh key={i} position={p as [number, number, number]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 1.72, 6]} />
        <meshStandardMaterial color="#5c3820" roughness={0.86} />
      </mesh>
    ))}
    <mesh position={[0, 1.78, 0]} rotation={[0.14, 0, 0]} castShadow>
      <boxGeometry args={[2.28, 0.08, 1.38]} />
      <meshStandardMaterial color={awningColor} roughness={0.76} />
    </mesh>
    <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.95, 0.8, 0.85]} />
      <meshStandardMaterial color="#7d4f2d" roughness={0.86} />
    </mesh>
    <mesh position={[0, 0.77, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.06, 0.06, 0.94]} />
      <meshStandardMaterial color="#5c3820" roughness={0.84} />
    </mesh>
    {[-0.6, -0.15, 0.25, 0.62].map((x, i) => (
      <mesh key={i} position={[x, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.1, 0.2, 10]} />
        <meshStandardMaterial
          color={['#d96b43', '#f59e0b', '#c93b2b', '#e6a856'][i]}
          roughness={0.7}
        />
      </mesh>
    ))}
  </group>
);

/** Traditional Stone Water Spout (Hiti / Dhunge Dhara) with PBR stone & brass spout */
const StoneHiti: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const textures = useMemo(() => getNewariTextures(), []);
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[2.25, 0.28, 1.85]} />
        <meshStandardMaterial
          map={textures.stone}
          bumpMap={textures.stoneBump}
          bumpScale={0.07}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[0, 0.23, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.65, 1.25]} />
        <meshStandardMaterial color="#4e94a0" roughness={0.18} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.62, -0.68]} castShadow>
        <boxGeometry args={[1.65, 0.92, 0.3]} />
        <meshStandardMaterial
          map={textures.stone}
          bumpMap={textures.stoneBump}
          bumpScale={0.08}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[0, 0.56, -0.44]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.38, 10]} />
        <meshStandardMaterial color="#d4a14a" metalness={0.82} roughness={0.25} />
      </mesh>
    </group>
  );
};

const RestoredMonumentDecor: React.FC<{ pos: [number, number, number]; isDark: boolean }> = ({
  pos,
  isDark,
}) => {
  const motesRef = useRef<THREE.Group>(null);
  const lampAngles = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i / 8) * Math.PI * 2);

  useFrame(({ clock }) => {
    if (!motesRef.current) return;
    const t = clock.getElapsedTime();
    motesRef.current.children.forEach((m, i) => {
      const a = t * 0.6 + i * 1.1;
      m.position.set(Math.cos(a) * 3.1, 1.4 + ((t * 0.7 + i * 0.9) % 4.5), Math.sin(a) * 2.5);
    });
  });

  return (
    <group position={pos}>
      {lampAngles.map((a, i) => {
        const x = Math.cos(a) * 3.8;
        const z = Math.sin(a) * 3.0;
        return (
          <group key={i} position={[x, 0.04, z]}>
            <mesh>
              <cylinderGeometry args={[0.14, 0.1, 0.1, 8]} />
              <meshStandardMaterial color="#d97706" roughness={0.5} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <sphereGeometry args={[0.075, 8, 8]} />
              <meshStandardMaterial
                color="#ffe082"
                emissive="#ff9f1c"
                emissiveIntensity={isDark ? 2.4 : 1.0}
              />
            </mesh>
          </group>
        );
      })}
      <group ref={motesRef}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color="#ffe082" emissive="#ffd166" emissiveIntensity={1.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const NightFireflies: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => ({
        cx: i < 8 ? -42 : 49.5,
        cz: i < 8 ? 9.5 : 4,
        rx: 2.8 + (i % 4) * 1.4,
        rz: 2.4 + ((i + 1) % 3) * 1.3,
        phase: i * 0.9,
        yBase: 0.9 + (i % 4) * 0.45,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const s = seeds[i];
      child.position.set(
        s.cx + Math.cos(t * 0.65 + s.phase) * s.rx,
        s.yBase + Math.sin(t * 1.9 + s.phase) * 0.35,
        s.cz + Math.sin(t * 0.5 + s.phase) * s.rz
      );
    });
  });

  return (
    <group ref={groupRef}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.09, 6, 6]} />
          <meshBasicMaterial color="#ffe57f" />
        </mesh>
      ))}
    </group>
  );
};

export const NewariCityDetails: React.FC = () => {
  const progress = useGameStore((s) => s.progress);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isDark = timeOfDay === 'sunset' || timeOfDay === 'night';

  const houses3D: HouseSpec[] = [
    // North perimeter row (z = -26.5, gap at North Dhoka x = -22)
    { pos: [-45, 0, -26.5], rot: 0, style: 'traditional', scale: 1.05 },
    { pos: [-39, 0, -26.5], rot: 0, style: 'balcony', scale: 1.02 },
    { pos: [-33, 0, -26.5], rot: 0, style: 'shophouse', scale: 1.0 },
    { pos: [-15, 0, -26.5], rot: 0, style: 'balcony', scale: 1.04 },
    { pos: [-9, 0, -26.5], rot: 0, style: 'traditional', scale: 1.02 },
    { pos: [-3, 0, -26.5], rot: 0, style: 'shophouse', scale: 1.0 },
    { pos: [3, 0, -26.5], rot: 0, style: 'balcony', scale: 1.04 },
    { pos: [9, 0, -26.5], rot: 0, style: 'traditional', scale: 1.0 },
    { pos: [15, 0, -26.5], rot: 0, style: 'shophouse', scale: 1.02 },
    { pos: [21, 0, -26.5], rot: 0, style: 'balcony', scale: 1.0 },
    { pos: [27, 0, -26.5], rot: -0.04, style: 'traditional', scale: 1.0 },
    { pos: [33, 0, -26.5], rot: -0.06, style: 'shophouse', scale: 1.0 },
    { pos: [39, 0, -26.5], rot: -0.08, style: 'balcony', scale: 0.98 },
    { pos: [44, 0, -26.5], rot: -0.1, style: 'traditional', scale: 0.98 },

    // South perimeter row (z = +25.5, gaps at Pottery Sq. x = -15 and South Dhoka x = +4)
    { pos: [-45, 0, 25.5], rot: Math.PI, style: 'shophouse', scale: 1.02 },
    { pos: [-39, 0, 25.5], rot: Math.PI, style: 'balcony', scale: 1.0 },
    { pos: [-33, 0, 25.5], rot: Math.PI, style: 'pati', scale: 0.98 },
    { pos: [-27, 0, 25.5], rot: Math.PI, style: 'traditional', scale: 1.0 },
    { pos: [-21, 0, 25.5], rot: Math.PI, style: 'shophouse', scale: 1.0 },
    { pos: [-7, 0, 25.5], rot: Math.PI, style: 'pati', scale: 0.98 },
    { pos: [-1, 0, 25.5], rot: Math.PI, style: 'traditional', scale: 1.02 },
    { pos: [11, 0, 25.5], rot: Math.PI, style: 'shophouse', scale: 1.0 },
    { pos: [17, 0, 25.5], rot: Math.PI, style: 'balcony', scale: 1.0 },
    { pos: [23, 0, 25.5], rot: Math.PI, style: 'traditional', scale: 1.02 },
    { pos: [29, 0, 25.5], rot: Math.PI, style: 'shophouse', scale: 1.0 },
    { pos: [35, 0, 25.5], rot: Math.PI, style: 'pati', scale: 0.98 },

    // West flank (x = -47, gaps for West Dhoka z = 2.0 and Siddha Pokhari z = 5..14)
    { pos: [-47, 0, -18], rot: Math.PI / 2, style: 'shophouse', scale: 1.0 },
    { pos: [-47, 0, -11], rot: Math.PI / 2, style: 'balcony', scale: 1.0 },
    { pos: [-47, 0, -4.5], rot: Math.PI / 2, style: 'traditional', scale: 0.98 },
    { pos: [-47, 0, 18.5], rot: Math.PI / 2, style: 'pati', scale: 0.98 },

    // East flank west of Hanumante River (x = 43.5, gap for East Dhoka boulevard z = 2.0)
    { pos: [43.5, 0, -18], rot: -Math.PI / 2, style: 'traditional', scale: 0.98 },
    { pos: [43.5, 0, -11], rot: -Math.PI / 2, style: 'shophouse', scale: 1.0 },
    { pos: [43.5, 0, -4.5], rot: -Math.PI / 2, style: 'balcony', scale: 0.98 },
    { pos: [43.5, 0, 10], rot: -Math.PI / 2, style: 'shophouse', scale: 0.98 },
    { pos: [43.5, 0, 18], rot: -Math.PI / 2, style: 'pati', scale: 0.96 },

    // Byasi neighborhood cluster (Ward 2)
    { pos: [-39, 0, -18.5], rot: 0, style: 'traditional', scale: 1.0 },
    { pos: [-33, 0, -18.5], rot: 0.12, style: 'pati', scale: 0.96 },

    // Inacho neighborhood clusters (Ward 6, clear of x = 22 lane)
    { pos: [16.5, 0, -13], rot: 0, style: 'pati', scale: 0.94 },
    { pos: [16.5, 0, 11], rot: Math.PI, style: 'traditional', scale: 0.94 },
    { pos: [27.0, 0, -13], rot: -0.1, style: 'balcony', scale: 0.96 },
    { pos: [27.0, 0, 11], rot: Math.PI, style: 'shophouse', scale: 0.95 },

    // Chyamasingh neighborhood (Ward 8)
    { pos: [38, 0, -14], rot: -0.15, style: 'traditional', scale: 0.96 },
    { pos: [38, 0, 12], rot: Math.PI - 0.12, style: 'balcony', scale: 0.96 },
  ];

  const stalls: { pos: [number, number, number]; rot: number; color: string }[] = [
    { pos: [-10.5, 0, 6.2], rot: 0.3, color: '#c93b2b' },
    { pos: [9.5, 0, 6.8], rot: -0.4, color: '#d97706' },
    { pos: [-27.5, 0, 5.2], rot: 0.5, color: '#2b5f8f' },
    { pos: [-18.0, 0, 5.5], rot: -0.2, color: '#b84a2d' },
    { pos: [18.0, 0, -1.8], rot: -0.6, color: '#c98f28' },
    { pos: [33.5, 0, 6.0], rot: -0.9, color: '#8f2d3b' },
    { pos: [-34.5, 0, -2.5], rot: 0.15, color: '#c95532' },
    { pos: [-3.5, 0, 12.2], rot: 0.0, color: '#2d6a4f' },
    { pos: [25.5, 0, 5.8], rot: -0.35, color: '#b84a2d' },
    { pos: [40.0, 0, -1.5], rot: -0.75, color: '#d97706' },
  ];

  return (
    <group>
      {houses3D.map((spec, i) => (
        <Newari3DTownhouse key={i} spec={spec} isDark={isDark} />
      ))}

      {stalls.map((s, i) => (
        <MarketStall key={i} position={s.pos} rotationY={s.rot} awningColor={s.color} />
      ))}

      <StoneHiti position={[-33.5, 0, -6.5]} />
      <StoneHiti position={[-18.5, 0, -2.0]} />
      <StoneHiti position={[14.5, 0, 10.5]} />
      <StoneHiti position={[27.5, 0, -1.5]} />
      <StoneHiti position={[37.0, 0, 1.8]} />

      {MONUMENT_ORDER.map((id) =>
        progress[id]?.completed ? (
          <RestoredMonumentDecor key={id} pos={MONUMENT_WORLD_COORDS[id]} isDark={isDark} />
        ) : null
      )}

      {isDark && <NightFireflies />}
    </group>
  );
};
