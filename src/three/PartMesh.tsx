import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import { MonumentPart } from '../types/game';
import { getNewariTextures, NewariPbrTextures } from './textures';

/** Reusable realistic Newari pagoda roof with bump-mapped Jhingati tiles, fascia, corner hip ribs, Tundal struts & hanging brass bells */
const PagodaRoofAssembly: React.FC<{
  width: number;
  height: number;
  depth: number;
  textures: NewariPbrTextures;
  withStruts?: boolean;
  withBells?: boolean;
}> = ({ width, height, depth, textures, withStruts = true, withBells = true }) => {
  const halfW = width * 0.5;
  const halfD = depth * 0.5;
  const corners: [number, number][] = [
    [-halfW * 0.92, -halfD * 0.92],
    [halfW * 0.92, -halfD * 0.92],
    [-halfW * 0.92, halfD * 0.92],
    [halfW * 0.92, halfD * 0.92],
  ];

  return (
    <group>
      {/* Main sloped Jhingati terracotta roof pyramid scaled to width/depth */}
      <mesh
        position={[0, height * 0.12, 0]}
        scale={[width / Math.max(0.2, depth), 1, 1]}
        rotation={[0, Math.PI / 4, 0]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[depth * 0.72, height, 4]} />
        <meshStandardMaterial
          map={textures.roofTile}
          bumpMap={textures.roofTileBump}
          bumpScale={0.08}
          roughnessMap={textures.roofTileRough}
          roughness={0.86}
        />
        <Edges threshold={22} color="#2d130a" />
      </mesh>

      {/* Dark carved Sal-wood under-eave fascia & rafter tail trim */}
      <mesh position={[0, -height * 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.97, 0.1, depth * 0.97]} />
        <meshStandardMaterial
          map={textures.salBeam}
          bumpMap={textures.salBeamBump}
          bumpScale={0.04}
          roughness={0.78}
        />
      </mesh>

      {/* Exposed decorative corner hip finials & upturned eaves */}
      {corners.map(([cx, cz], idx) => (
        <group key={`hip_${idx}`} position={[cx, -height * 0.25, cz]}>
          <mesh rotation={[0, Math.atan2(cx, cz), 0]} castShadow>
            <coneGeometry args={[0.11, 0.32, 6]} />
            <meshStandardMaterial
              map={textures.gold}
              bumpMap={textures.goldBump}
              bumpScale={0.03}
              metalness={0.86}
              roughness={0.24}
            />
          </mesh>
          {/* Hanging brass temple wind-bell (Ghanti) */}
          {withBells && (
            <group position={[0, -0.2, 0]}>
              <mesh>
                <cylinderGeometry args={[0.045, 0.085, 0.14, 10]} />
                <meshStandardMaterial
                  color="#d9a441"
                  metalness={0.88}
                  roughness={0.22}
                />
              </mesh>
              <mesh position={[0, -0.09, 0]}>
                <boxGeometry args={[0.03, 0.07, 0.015]} />
                <meshStandardMaterial color="#f5cf6e" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Angled carved wooden Tundal struts bracing roof eaves */}
      {withStruts &&
        [
          { pos: [-width * 0.24, -height * 0.56, depth * 0.34], rot: [0.46, 0, 0] },
          { pos: [width * 0.24, -height * 0.56, depth * 0.34], rot: [0.46, 0, 0] },
          { pos: [-width * 0.24, -height * 0.56, -depth * 0.34], rot: [-0.46, 0, 0] },
          { pos: [width * 0.24, -height * 0.56, -depth * 0.34], rot: [-0.46, 0, 0] },
          { pos: [width * 0.34, -height * 0.56, -depth * 0.2], rot: [0, 0, -0.46] },
          { pos: [width * 0.34, -height * 0.56, depth * 0.2], rot: [0, 0, -0.46] },
          { pos: [-width * 0.34, -height * 0.56, -depth * 0.2], rot: [0, 0, 0.46] },
          { pos: [-width * 0.34, -height * 0.56, depth * 0.2], rot: [0, 0, 0.46] },
        ].map((st, idx) => (
          <mesh
            key={`st_${idx}`}
            position={st.pos as [number, number, number]}
            rotation={st.rot as [number, number, number]}
            castShadow
          >
            <boxGeometry args={[0.1, 0.52, 0.1]} />
            <meshStandardMaterial
              map={textures.salBeam}
              bumpMap={textures.salBeamBump}
              bumpScale={0.04}
              roughness={0.76}
            />
          </mesh>
        ))}
    </group>
  );
};

/** Subtle rising smoke wisps from Pottery Square's communal firing kiln */
const KilnSmokeWisps: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((child, i) => {
      const p = (t * 0.32 + i * 0.25) % 1;
      child.position.set(Math.sin(t + i * 2) * 0.25, p * 2.2, Math.cos(t * 0.8 + i) * 0.18);
      const s = 0.25 + p * 0.65;
      child.scale.setScalar(s);
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * 0.3;
    });
  });

  return (
    <group ref={ref} position={position}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.35, 8, 8]} />
          <meshBasicMaterial color="#e6dfd5" transparent opacity={0.22} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

interface PartMeshProps {
  part: MonumentPart;
  animateIn?: boolean;
  skipPosition?: boolean;
  ghostMode?: 'none' | 'slot' | 'ready' | 'wrong';
}

export const PartMesh: React.FC<PartMeshProps> = ({
  part,
  animateIn = false,
  skipPosition = false,
  ghostMode = 'none',
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(animateIn ? 0.01 : 1);
  const textures = useMemo(() => getNewariTextures(), []);
  const toranaTex = textures.toranaArt;
  const peacockTex = textures.peacockArt;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (skipPosition) {
      groupRef.current.scale.setScalar(1);
      return;
    }
    if (progressRef.current < 1) {
      progressRef.current = Math.min(1, progressRef.current + delta * 3.2);
      const t = progressRef.current;
      const ease = 1 - Math.pow(1 - t, 3);
      const bounce = 1 + Math.sin(t * Math.PI) * 0.08;
      groupRef.current.scale.setScalar(ease * bounce);
      groupRef.current.position.y = part.position[1] + (1 - ease) * 1.1;
    } else {
      groupRef.current.scale.setScalar(1);
      groupRef.current.position.y = part.position[1];
    }
  });

  const [w, h, d] = part.size;

  const brickMat = (
    <meshStandardMaterial
      map={textures.brick}
      bumpMap={textures.brickBump}
      bumpScale={0.07}
      roughnessMap={textures.brickRough}
      roughness={0.86}
    />
  );

  const stoneMat = (
    <meshStandardMaterial
      map={textures.stone}
      bumpMap={textures.stoneBump}
      bumpScale={0.08}
      roughnessMap={textures.stoneRough}
      roughness={0.9}
    />
  );

  const woodMat = (
    <meshStandardMaterial
      map={textures.salBeam}
      bumpMap={textures.salBeamBump}
      bumpScale={0.05}
      roughness={0.76}
    />
  );

  const carvedWoodMat = (
    <meshStandardMaterial
      map={textures.carvedWood}
      bumpMap={textures.carvedWoodBump}
      bumpScale={0.08}
      roughness={0.72}
    />
  );

  const goldMat = (
    <meshStandardMaterial
      map={textures.gold}
      bumpMap={textures.goldBump}
      bumpScale={0.06}
      roughnessMap={textures.goldRough}
      metalness={0.9}
      roughness={0.22}
    />
  );

  const renderGeometry = () => {
    switch (part.kind) {
      case 'stone_foundation': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {stoneMat}
              <Edges threshold={25} color="#3a3028" />
            </mesh>
            <mesh position={[0, h * 0.42, 0]} receiveShadow castShadow>
              <boxGeometry args={[w * 0.94, h * 0.3, d * 0.94]} />
              {stoneMat}
              <Edges threshold={25} color="#4d4237" />
            </mesh>
            {[
              [-w * 0.46, 0.06, -d * 0.46],
              [w * 0.46, 0.06, -d * 0.46],
              [-w * 0.46, 0.06, d * 0.46],
              [w * 0.46, 0.06, d * 0.46],
            ].map((p, i) => (
              <group key={i} position={p as [number, number, number]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.26, 0.35, h * 1.08, 10]} />
                  {stoneMat}
                </mesh>
                <mesh position={[0, h * 0.56, 0]}>
                  <cylinderGeometry args={[0.18, 0.28, 0.08, 10]} />
                  <meshStandardMaterial color="#b8ada0" roughness={0.84} />
                </mesh>
              </group>
            ))}
          </group>
        );
      }

      case 'wooden_pillars': {
        const cols = 4;
        const positions: [number, number][] = [];
        for (let i = 0; i < cols; i++) {
          const x = -w * 0.45 + (i / (cols - 1)) * (w * 0.9);
          positions.push([x, -d * 0.45]);
          positions.push([x, d * 0.45]);
        }
        for (let i = 1; i < cols - 1; i++) {
          const z = -d * 0.45 + (i / (cols - 1)) * (d * 0.9);
          positions.push([-w * 0.45, z]);
          positions.push([w * 0.45, z]);
        }
        return (
          <group>
            {/* Continuous carved timber ring beam (Ninal) */}
            <mesh position={[0, h * 0.45, 0]} castShadow>
              <boxGeometry args={[w * 0.99, 0.16, d * 0.99]} />
              {woodMat}
              <Edges threshold={25} color="#1f0f08" />
            </mesh>
            {positions.map(([px, pz], i) => (
              <group key={i} position={[px, 0, pz]}>
                {/* Carved stone lotus plinth block */}
                <mesh position={[0, -h * 0.43, 0]} castShadow>
                  <boxGeometry args={[0.3, 0.18, 0.3]} />
                  {stoneMat}
                </mesh>
                {/* Fluted Sal-wood shaft */}
                <mesh castShadow>
                  <cylinderGeometry args={[0.085, 0.095, h * 0.78, 8]} />
                  {woodMat}
                </mesh>
                {/* Collar ring molding */}
                <mesh position={[0, h * 0.18, 0]}>
                  <cylinderGeometry args={[0.11, 0.11, 0.08, 8]} />
                  <meshStandardMaterial color="#6e3e22" roughness={0.72} />
                </mesh>
                {/* Stepped carved bracket capital (Metha) */}
                <mesh position={[0, h * 0.35, 0]} castShadow>
                  <boxGeometry args={[0.36, 0.14, 0.24]} />
                  {woodMat}
                </mesh>
              </group>
            ))}
          </group>
        );
      }

      case 'carved_windows': {
        return (
          <group>
            {/* Outer carved dark Sal-wood frame */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {carvedWoodMat}
              <Edges threshold={22} color="#241108" />
            </mesh>
            {/* Stepped overhanging carved lintel */}
            <mesh position={[0, h * 0.5, 0.08]} castShadow>
              <boxGeometry args={[w * 1.14, 0.16, d + 0.18]} />
              {woodMat}
            </mesh>
            <mesh position={[0, h * 0.6, 0.11]} castShadow>
              <boxGeometry args={[w * 1.04, 0.09, d + 0.14]} />
              <meshStandardMaterial color="#2a140a" roughness={0.78} />
            </mesh>
            {/* Gilded brass sill */}
            <mesh position={[0, -h * 0.48, 0.09]}>
              <boxGeometry args={[w * 1.08, 0.1, d + 0.14]} />
              {goldMat}
            </mesh>
            {/* Authentic bespoke Peacock Window (Mayur Jhyal) relief mapped in center */}
            <mesh position={[0, 0, d * 0.52]}>
              <planeGeometry args={[w * 0.88, h * 0.82]} />
              <meshStandardMaterial map={peacockTex} roughness={0.68} />
            </mesh>
          </group>
        );
      }

      case 'roof_ornaments': {
        const corners: [number, number][] = [
          [-w * 0.48, -d * 0.48],
          [w * 0.48, -d * 0.48],
          [-w * 0.48, d * 0.48],
          [w * 0.48, d * 0.48],
        ];
        return (
          <group>
            {/* Cascading gilded Pataka ceremonial banner */}
            <mesh position={[0, -0.06, d * 0.48]} castShadow>
              <boxGeometry args={[0.42, h * 0.96, 0.07]} />
              {goldMat}
            </mesh>
            {/* Upturned dragon-tail finials & hanging brass temple bells */}
            {corners.map(([cx, cz], i) => (
              <group key={i} position={[cx, 0, cz]}>
                <mesh position={[0, 0.18, 0]} castShadow>
                  <coneGeometry args={[0.14, 0.46, 6]} />
                  {goldMat}
                </mesh>
                <mesh position={[0, -0.22, 0]} castShadow>
                  <cylinderGeometry args={[0.07, 0.15, 0.28, 12]} />
                  {goldMat}
                </mesh>
                <mesh position={[0, -0.38, 0]}>
                  <boxGeometry args={[0.05, 0.14, 0.02]} />
                  <meshStandardMaterial color="#ffe082" metalness={0.92} roughness={0.18} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[w * 0.96, 0.06, d * 0.96]} />
              <meshStandardMaterial color="#e5b352" metalness={0.82} roughness={0.25} wireframe />
            </mesh>
          </group>
        );
      }

      case 'stepped_plinth': {
        const steps = h > 1.8 ? 5 : h > 1.0 ? 3 : 2;
        const stepH = h / steps;
        const isGoldenGate = part.id === 'gg_base';
        if (isGoldenGate) {
          return (
            <group>
              {/* Flanking whitewashed Surkhi-Chuna lime-plaster piers */}
              <mesh position={[-w * 0.32, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.35, h, d]} />
                <meshStandardMaterial
                  map={textures.plaster}
                  bumpMap={textures.plasterBump}
                  bumpScale={0.04}
                  roughness={0.88}
                />
                <Edges threshold={25} color="#a6957e" />
              </mesh>
              <mesh position={[w * 0.32, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.35, h, d]} />
                <meshStandardMaterial
                  map={textures.plaster}
                  bumpMap={textures.plasterBump}
                  bumpScale={0.04}
                  roughness={0.88}
                />
                <Edges threshold={25} color="#a6957e" />
              </mesh>
              {/* Burnished Dachi Appa brick upper cornice */}
              <mesh position={[0, h * 0.36, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.98, h * 0.28, d * 1.05]} />
                {brickMat}
                <Edges threshold={25} color="#3a1c0e" />
              </mesh>
              {/* Carved stone footing */}
              <mesh position={[0, -h * 0.44, 0]} receiveShadow>
                <boxGeometry args={[w * 1.1, h * 0.14, d * 1.32]} />
                {stoneMat}
              </mesh>
            </group>
          );
        }
        return (
          <group>
            {Array.from({ length: steps }).map((_, idx) => {
              const shrink = 1 - idx * 0.11;
              const y = -h / 2 + stepH * (idx + 0.5);
              return (
                <group key={idx} position={[0, y, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[w * shrink, stepH * 0.86, d * shrink]} />
                    {brickMat}
                    <Edges threshold={25} color="#3a1e10" />
                  </mesh>
                  {/* Overhanging carved stone terrace coping slab */}
                  <mesh position={[0, stepH * 0.43, 0]} receiveShadow castShadow>
                    <boxGeometry args={[w * shrink * 1.03, stepH * 0.14, d * shrink * 1.03]} />
                    {stoneMat}
                    <Edges threshold={25} color="#4d3b2b" />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      }

      case 'guardian_stairs': {
        const steps = 7;
        // Ascending guardian pairs: wrestlers, elephants, lions, griffins, goddesses
        const guardianColors = ['#b5a898', '#8f877d', '#a69682', '#9c8c78', '#b8a07a'];
        return (
          <group>
            {Array.from({ length: steps }).map((_, i) => {
              const frac = i / steps;
              const y = -h / 2 + (i + 0.5) * (h / steps);
              const z = d / 2 - frac * d * 0.85;
              return (
                <group key={i}>
                  <mesh position={[0, y, z]} castShadow receiveShadow>
                    <boxGeometry args={[w * 0.72, h / steps, d * 0.25]} />
                    {stoneMat}
                  </mesh>
                  {i < 5 &&
                    [-1, 1].map((side) => (
                      <group key={side} position={[side * w * 0.5, y + 0.12, z + 0.04]}>
                        {/* Pedestal */}
                        <mesh position={[0, -0.06, 0]} castShadow>
                          <boxGeometry args={[0.3, 0.18, 0.32]} />
                          {stoneMat}
                        </mesh>
                        {/* Sculpted guardian torso */}
                        <mesh position={[0, 0.14, 0]} castShadow>
                          <boxGeometry args={[0.2, 0.26, 0.22]} />
                          <meshStandardMaterial color={guardianColors[i]} roughness={0.78} />
                        </mesh>
                        {/* Sculpted head / crown */}
                        <mesh position={[0, 0.32, 0.02]} castShadow>
                          <sphereGeometry args={[0.095, 8, 8]} />
                          <meshStandardMaterial color={guardianColors[i]} roughness={0.76} />
                        </mesh>
                        {/* Subtle elephant trunk for tier 2 */}
                        {i === 1 && (
                          <mesh position={[0, 0.25, 0.14]} rotation={[0.4, 0, 0]}>
                            <cylinderGeometry args={[0.03, 0.02, 0.18, 6]} />
                            <meshStandardMaterial color={guardianColors[i]} roughness={0.78} />
                          </mesh>
                        )}
                      </group>
                    ))}
                </group>
              );
            })}
          </group>
        );
      }

      case 'brick_core': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w * 0.8, h * 0.82, d * 0.8]} />
              {brickMat}
              <Edges threshold={25} color="#3a1c0e" />
            </mesh>
            {/* Molded horizontal brick stringcourse belt */}
            <mesh position={[0, -h * 0.28, 0]}>
              <boxGeometry args={[w * 0.84, 0.1, d * 0.84]} />
              {woodMat}
            </mesh>
            {/* Corner Sal-wood structural posts */}
            {[-1, 1].map((sx) =>
              [-1, 1].map((sz) => (
                <mesh
                  key={`${sx}_${sz}`}
                  position={[sx * w * 0.44, -h * 0.06, sz * d * 0.44]}
                  castShadow
                >
                  <boxGeometry args={[0.16, h * 0.78, 0.16]} />
                  {woodMat}
                </mesh>
              ))
            )}
            {/* Carved sanctuary wooden portal */}
            <mesh position={[0, -h * 0.1, d * 0.41]} castShadow>
              <boxGeometry args={[w * 0.36, h * 0.56, 0.12]} />
              {carvedWoodMat}
            </mesh>
            {/* Golden temple lintel plaque */}
            <mesh position={[0, h * 0.16, d * 0.43]}>
              <boxGeometry args={[w * 0.42, 0.16, 0.12]} />
              {goldMat}
            </mesh>
            {/* Realistic lower pagoda roof eave with Tundal struts & brass bells */}
            <group position={[0, h * 0.36, 0]}>
              <PagodaRoofAssembly
                width={w * 1.32}
                height={h * 0.46}
                depth={d * 1.32}
                textures={textures}
                withStruts
                withBells
              />
            </group>
          </group>
        );
      }

      case 'pagoda_roof': {
        return (
          <group>
            <group position={[0, -h * 0.2, 0]}>
              <PagodaRoofAssembly
                width={w * 1.24}
                height={h * 0.56}
                depth={d * 1.24}
                textures={textures}
                withStruts
                withBells
              />
            </group>
            <mesh position={[0, h * 0.06, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.54, h * 0.48, d * 0.54]} />
              {carvedWoodMat}
              <Edges threshold={25} color="#241108" />
            </mesh>
            <group position={[0, h * 0.34, 0]}>
              <PagodaRoofAssembly
                width={w * 1.02}
                height={h * 0.48}
                depth={d * 1.02}
                textures={textures}
                withStruts
                withBells
              />
            </group>
          </group>
        );
      }

      case 'gajur_pinnacle': {
        const isMultiFinial =
          part.id === 'bhai_gajurs' || part.id === 'pal_finials' || part.id === 'gg_finial';
        const count =
          part.id === 'bhai_gajurs'
            ? 7
            : part.id === 'pal_finials'
            ? 5
            : part.id === 'gg_finial'
            ? 3
            : 1;

        if (isMultiFinial) {
          return (
            <group>
              <mesh position={[0, -h * 0.26, 0]} castShadow>
                <boxGeometry args={[w * 0.94, 0.16, 0.26]} />
                {goldMat}
              </mesh>
              {Array.from({ length: count }).map((_, idx) => {
                const x = count === 1 ? 0 : -w * 0.4 + (idx / (count - 1)) * (w * 0.8);
                const centerBoost = idx === Math.floor(count / 2) ? 1.28 : 1;
                return (
                  <group key={idx} position={[x, 0, 0]} scale={[centerBoost, centerBoost, centerBoost]}>
                    <mesh position={[0, -0.08, 0]} castShadow>
                      <cylinderGeometry args={[0.14, 0.18, 0.12, 10]} />
                      {goldMat}
                    </mesh>
                    <mesh position={[0, 0.08, 0]} castShadow>
                      <sphereGeometry args={[0.14, 14, 14]} />
                      {goldMat}
                    </mesh>
                    <mesh position={[0, 0.36, 0]} castShadow>
                      <coneGeometry args={[0.09, 0.48, 10]} />
                      {goldMat}
                    </mesh>
                  </group>
                );
              })}
            </group>
          );
        }

        return (
          <group>
            <group position={[0, -h * 0.22, 0]}>
              <PagodaRoofAssembly
                width={w * 1.12}
                height={h * 0.54}
                depth={d * 1.12}
                textures={textures}
                withStruts={false}
                withBells
              />
            </group>
            {/* Tiered repoussé golden lotus base */}
            <mesh position={[0, h * 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.38, 0.22, 14]} />
              {goldMat}
            </mesh>
            {/* Kalash orb */}
            <mesh position={[0, h * 0.32, 0]} castShadow>
              <sphereGeometry args={[0.21, 16, 16]} />
              {goldMat}
            </mesh>
            {/* Sacred Chhatra umbrella ring */}
            <mesh position={[0, h * 0.46, 0]}>
              <cylinderGeometry args={[0.26, 0.22, 0.06, 16]} />
              {goldMat}
            </mesh>
            {/* Tapering gilded spire */}
            <mesh position={[0, h * 0.68, 0]} castShadow>
              <coneGeometry args={[0.12, 0.68, 12]} />
              {goldMat}
            </mesh>
          </group>
        );
      }

      case 'bhairav_sanctum': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {brickMat}
              <Edges threshold={25} color="#3a1c0e" />
            </mesh>
            {/* Gilded repoussé brass facade plaque */}
            <mesh position={[0, 0.04, d * 0.51]} castShadow>
              <boxGeometry args={[w * 0.72, h * 0.66, 0.08]} />
              {goldMat}
            </mesh>
            {/* Triple carved Bhairav shrine portal */}
            <mesh position={[0, -h * 0.08, d * 0.56]} castShadow>
              <boxGeometry args={[w * 0.26, h * 0.72, 0.12]} />
              {carvedWoodMat}
            </mesh>
            {/* Ceremonial brass bell flanking doorway */}
            {[-w * 0.24, w * 0.24].map((bx, i) => (
              <mesh key={i} position={[bx, -h * 0.08, d * 0.58]}>
                <cylinderGeometry args={[0.08, 0.14, 0.24, 10]} />
                {goldMat}
              </mesh>
            ))}
          </group>
        );
      }

      case 'rectangular_roof': {
        return (
          <group>
            <mesh position={[0, -h * 0.22, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.78, h * 0.56, d * 0.74]} />
              {brickMat}
            </mesh>
            <group position={[0, h * 0.2, 0]}>
              <PagodaRoofAssembly
                width={w * 1.05}
                height={h * 0.72}
                depth={d * 1.06}
                textures={textures}
                withStruts
                withBells
              />
            </group>
            {/* Molded terracotta ridge cap */}
            <mesh position={[0, h * 0.58, 0]} castShadow>
              <boxGeometry args={[w * 0.52, 0.12, 0.2]} />
              {goldMat}
            </mesh>
          </group>
        );
      }

      case 'palace_wings': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {brickMat}
              <Edges threshold={25} color="#3a1c0e" />
            </mesh>
            {/* Brick belt molding */}
            <mesh position={[0, h * 0.02, 0]}>
              <boxGeometry args={[w * 1.02, 0.12, d * 1.03]} />
              {woodMat}
            </mesh>
            {/* Bespoke carved Peacock windows across the royal lower facade */}
            {[-2.2, -0.95, 0.95, 2.2].map((x, idx) => (
              <group key={idx} position={[x, 0.14, d * 0.51]}>
                <mesh castShadow>
                  <boxGeometry args={[0.82, 1.0, 0.1]} />
                  {woodMat}
                </mesh>
                <mesh position={[0, 0, 0.06]}>
                  <planeGeometry args={[0.68, 0.84]} />
                  <meshStandardMaterial map={peacockTex} roughness={0.68} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, -0.32, d * 0.53]} castShadow>
              <boxGeometry args={[0.96, 1.4, 0.14]} />
              {carvedWoodMat}
            </mesh>
          </group>
        );
      }

      case 'carved_balcony': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {carvedWoodMat}
              <Edges threshold={25} color="#241108" />
            </mesh>
            {/* Rhythmic 55-window carved bay mullions */}
            {Array.from({ length: 13 }).map((_, idx) => {
              const x = -w * 0.46 + (idx / 12) * (w * 0.92);
              return (
                <group key={idx} position={[x, 0, d * 0.52]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.09, h * 0.9, 0.14]} />
                    {woodMat}
                  </mesh>
                  {/* Diagonal bracket beneath every other bay */}
                  {idx % 2 === 0 && (
                    <mesh position={[0, -h * 0.58, -0.14]} rotation={[0.45, 0, 0]}>
                      <boxGeometry args={[0.09, 0.34, 0.09]} />
                      {woodMat}
                    </mesh>
                  )}
                </group>
              );
            })}
            <mesh position={[0, h * 0.48, d * 0.53]}>
              <boxGeometry args={[w * 1.02, 0.1, 0.12]} />
              <meshStandardMaterial color="#8f5d32" roughness={0.65} />
            </mesh>
          </group>
        );
      }

      case 'garuda_pillar': {
        return (
          <group>
            <mesh position={[0, -h * 0.42, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.08, 0.56, 1.08]} />
              {stoneMat}
              <Edges threshold={25} color="#3a3028" />
            </mesh>
            <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.21, 0.26, h * 0.72, 14]} />
              {stoneMat}
            </mesh>
            <mesh position={[0, h * 0.38, 0]} castShadow>
              <cylinderGeometry args={[0.4, 0.22, 0.24, 14]} />
              {stoneMat}
            </mesh>
            {/* Sculpted gilded winged Garuda */}
            <group position={[0, h * 0.54, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.14, 0.18, 0.32, 10]} />
                {goldMat}
              </mesh>
              <mesh position={[0, 0.22, 0]} castShadow>
                <sphereGeometry args={[0.12, 10, 10]} />
                {goldMat}
              </mesh>
              {/* Outstretched wings */}
              <mesh position={[-0.24, 0.08, -0.05]} rotation={[0, 0.2, 0.4]} castShadow>
                <boxGeometry args={[0.38, 0.18, 0.06]} />
                {goldMat}
              </mesh>
              <mesh position={[0.24, 0.08, -0.05]} rotation={[0, -0.2, -0.4]} castShadow>
                <boxGeometry args={[0.38, 0.18, 0.06]} />
                {goldMat}
              </mesh>
            </group>
          </group>
        );
      }

      case 'golden_arch': {
        return (
          <group>
            <mesh position={[-w * 0.42, 0, 0]} castShadow>
              <boxGeometry args={[0.38, h, d]} />
              {goldMat}
            </mesh>
            <mesh position={[w * 0.42, 0, 0]} castShadow>
              <boxGeometry args={[0.38, h, d]} />
              {goldMat}
            </mesh>
            <mesh position={[0, h * 0.44, 0]} castShadow>
              <boxGeometry args={[w * 1.14, 0.38, d * 1.12]} />
              {goldMat}
            </mesh>
            <mesh position={[0, -0.06, -0.18]} castShadow>
              <boxGeometry args={[w * 0.68, h * 0.88, 0.14]} />
              {carvedWoodMat}
            </mesh>
          </group>
        );
      }

      case 'torana_tympanum': {
        return (
          <group>
            {/* Outer embossed golden arch rim */}
            <mesh rotation={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[w * 0.5, w * 0.54, d * 0.55, 24, 1, false, 0, Math.PI]} />
              {goldMat}
            </mesh>
            {/* Bespoke generated Taleju Bhawani & Garuda relief art */}
            <mesh position={[0, 0.02, d * 0.3]}>
              <circleGeometry args={[w * 0.46, 24, 0, Math.PI]} />
              <meshStandardMaterial
                map={toranaTex}
                metalness={0.72}
                roughness={0.28}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Apex Garuda crest */}
            <mesh position={[0, h * 0.48, d * 0.25]} castShadow>
              <octahedronGeometry args={[0.24, 1]} />
              {goldMat}
            </mesh>
          </group>
        );
      }

      case 'golden_roof': {
        return (
          <group>
            <mesh scale={[w / d, 1, 1]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <coneGeometry args={[d * 0.78, h, 4]} />
              {goldMat}
              <Edges threshold={22} color="#6e470e" />
            </mesh>
            <mesh position={[0, -h * 0.46, 0]} castShadow>
              <boxGeometry args={[w * 0.99, 0.14, d * 0.99]} />
              <meshStandardMaterial color="#b88428" metalness={0.82} roughness={0.26} />
            </mesh>
          </group>
        );
      }

      case 'potter_pavilion': {
        return (
          <group>
            <mesh position={[0, 0, -d * 0.42]} castShadow receiveShadow>
              <boxGeometry args={[w, h, 0.3]} />
              {brickMat}
            </mesh>
            <mesh position={[0, -h * 0.42, 0]} receiveShadow>
              <boxGeometry args={[w * 1.02, 0.24, d]} />
              {woodMat}
            </mesh>
            {[-w * 0.44, -w * 0.15, w * 0.15, w * 0.44].map((x, idx) => (
              <mesh key={idx} position={[x, 0, d * 0.42]} castShadow>
                <cylinderGeometry args={[0.08, 0.09, h * 0.9, 8]} />
                {woodMat}
              </mesh>
            ))}
            {/* Traditional heavy wooden wheel with wet clay pot */}
            <mesh position={[0, -h * 0.2, 0.1]} castShadow>
              <cylinderGeometry args={[0.56, 0.56, 0.12, 18]} />
              <meshStandardMaterial color="#6e4126" roughness={0.78} />
            </mesh>
            <mesh position={[0, -h * 0.02, 0.1]} castShadow>
              <cylinderGeometry args={[0.14, 0.2, 0.28, 12]} />
              <meshStandardMaterial color="#a65232" roughness={0.62} />
            </mesh>
          </group>
        );
      }

      case 'pottery_kiln': {
        return (
          <group>
            <mesh position={[0, -h * 0.32, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[w * 0.48, w * 0.52, h * 0.38, 18]} />
              {brickMat}
            </mesh>
            <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
              <sphereGeometry args={[w * 0.46, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color="#8f7858" roughness={0.94} />
            </mesh>
            {/* Glowing ember firebox */}
            <mesh position={[0, -h * 0.34, w * 0.48]}>
              <boxGeometry args={[0.48, 0.4, 0.12]} />
              <meshStandardMaterial color="#ff6b2b" emissive="#e84b10" emissiveIntensity={1.6} />
            </mesh>
            <KilnSmokeWisps position={[0, 0.65, 0]} />
          </group>
        );
      }

      case 'terracotta_rows': {
        const rows = 3;
        const cols = 7;
        return (
          <group>
            {Array.from({ length: rows }).map((_, r) =>
              Array.from({ length: cols }).map((__, c) => {
                const x = -w * 0.42 + (c / (cols - 1)) * (w * 0.84);
                const z = -d * 0.35 + (r / (rows - 1)) * (d * 0.7);
                const isTall = (r + c) % 2 === 0;
                return (
                  <mesh
                    key={`${r}_${c}`}
                    position={[x, isTall ? 0 : -0.1, z]}
                    castShadow
                    receiveShadow
                  >
                    <cylinderGeometry
                      args={[isTall ? 0.17 : 0.24, isTall ? 0.25 : 0.16, isTall ? 0.46 : 0.24, 14]}
                    />
                    <meshStandardMaterial
                      color={isTall ? '#c95c38' : '#b84c2b'}
                      roughness={0.76}
                    />
                  </mesh>
                );
              })
            )}
          </group>
        );
      }

      default:
        return (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            {brickMat}
          </mesh>
        );
    }
  };

  if (ghostMode !== 'none') {
    const color =
      ghostMode === 'ready' ? '#4ade80' : ghostMode === 'wrong' ? '#f87171' : '#ffd166';
    return (
      <group position={skipPosition ? [0, 0, 0] : part.position}>
        <mesh>
          <boxGeometry args={[w, h, d]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={ghostMode === 'ready' ? 0.24 : ghostMode === 'wrong' ? 0.3 : 0.1}
            depthWrite={false}
          />
          <Edges threshold={10} color={color} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef} position={skipPosition ? [0, 0, 0] : part.position}>
      {renderGeometry()}
    </group>
  );
};
