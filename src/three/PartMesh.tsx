import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import { MonumentPart } from '../types/game';
import { getNewariTextures } from './textures';

interface PartMeshProps {
  part: MonumentPart;
  animateIn?: boolean;
}

export const PartMesh: React.FC<PartMeshProps> = ({ part, animateIn = false }) => {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(animateIn ? 0.01 : 1);
  const textures = useMemo(() => getNewariTextures(), []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (progressRef.current < 1) {
      progressRef.current = Math.min(1, progressRef.current + delta * 3.2);
      const t = progressRef.current;
      // Elastic ease-out pop-in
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

  const renderGeometry = () => {
    switch (part.kind) {
      case 'stepped_plinth': {
        const steps = h > 1.8 ? 5 : h > 1.0 ? 3 : 2;
        const stepH = h / steps;
        const isGoldenGate = part.id === 'gg_base';
        if (isGoldenGate) {
          // Flanking whitewashed & red brick piers with central arched opening
          return (
            <group>
              <mesh position={[-w * 0.32, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.34, h, d]} />
                <meshStandardMaterial color="#e8dccb" roughness={0.85} />
              </mesh>
              <mesh position={[w * 0.32, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.34, h, d]} />
                <meshStandardMaterial color="#e8dccb" roughness={0.85} />
              </mesh>
              <mesh position={[0, h * 0.36, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.96, h * 0.28, d * 1.04]} />
                <meshStandardMaterial map={textures.brick} roughness={0.82} />
              </mesh>
              <mesh position={[0, -h * 0.46, 0]} receiveShadow>
                <boxGeometry args={[w * 1.08, h * 0.12, d * 1.3]} />
                <meshStandardMaterial map={textures.stone} roughness={0.9} />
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
                    <boxGeometry args={[w * shrink, stepH * 0.88, d * shrink]} />
                    <meshStandardMaterial map={textures.brick} roughness={0.85} />
                    <Edges threshold={25} color="#3a1e10" />
                  </mesh>
                  <mesh position={[0, stepH * 0.44, 0]} receiveShadow>
                    <boxGeometry args={[w * shrink * 1.02, stepH * 0.12, d * shrink * 1.02]} />
                    <meshStandardMaterial map={textures.stone} roughness={0.88} />
                    <Edges threshold={25} color="#4d3b2b" />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      }

      case 'guardian_stairs': {
        const steps = 6;
        return (
          <group>
            {Array.from({ length: steps }).map((_, i) => {
              const frac = i / steps;
              const y = -h / 2 + (i + 0.5) * (h / steps);
              const z = d / 2 - frac * d * 0.85;
              return (
                <group key={i}>
                  <mesh position={[0, y, z]} castShadow receiveShadow>
                    <boxGeometry args={[w * 0.72, h / steps, d * 0.24]} />
                    <meshStandardMaterial map={textures.stone} roughness={0.88} />
                  </mesh>
                  {/* Pair of guardian statues on left and right */}
                  {i < 5 && (
                    <>
                      <mesh position={[-w * 0.48, y + 0.18, z + 0.05]} castShadow>
                        <boxGeometry args={[0.24, 0.38, 0.26]} />
                        <meshStandardMaterial color={i === 0 ? '#a89a8c' : '#8f8174'} roughness={0.8} />
                      </mesh>
                      <mesh position={[w * 0.48, y + 0.18, z + 0.05]} castShadow>
                        <boxGeometry args={[0.24, 0.38, 0.26]} />
                        <meshStandardMaterial color={i === 0 ? '#a89a8c' : '#8f8174'} roughness={0.8} />
                      </mesh>
                    </>
                  )}
                </group>
              );
            })}
          </group>
        );
      }

      case 'brick_core': {
        return (
          <group>
            {/* Main red brick sanctum */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w * 0.8, h * 0.82, d * 0.8]} />
              <meshStandardMaterial map={textures.brick} roughness={0.82} />
            </mesh>
            {/* Carved Sal wood colonnade pillars around perimeter */}
            {[-1, 1].map((sx) =>
              [-1, 1].map((sz) => (
                <mesh
                  key={`${sx}_${sz}`}
                  position={[sx * w * 0.44, -h * 0.06, sz * d * 0.44]}
                  castShadow
                >
                  <boxGeometry args={[0.16, h * 0.78, 0.16]} />
                  <meshStandardMaterial color="#3b2214" roughness={0.75} />
                </mesh>
              ))
            )}
            {/* Carved wooden sanctuary doorway */}
            <mesh position={[0, -h * 0.1, d * 0.41]} castShadow>
              <boxGeometry args={[w * 0.34, h * 0.56, 0.12]} />
              <meshStandardMaterial map={textures.carvedWood} roughness={0.7} />
            </mesh>
            {/* Lower overhanging pagoda roof eave with dark ink edge & corner bells */}
            <mesh position={[0, h * 0.46, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <coneGeometry args={[w * 0.88, h * 0.42, 4]} />
              <meshStandardMaterial map={textures.roofTile} roughness={0.76} />
              <Edges threshold={20} color="#3b1b0e" />
            </mesh>
            {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
              <mesh
                key={`b_${i}`}
                position={[Math.cos(ang + Math.PI / 4) * w * 0.82, h * 0.25, Math.sin(ang + Math.PI / 4) * d * 0.82]}
              >
                <sphereGeometry args={[0.07, 8, 8]} />
                <meshStandardMaterial color="#f0c45c" metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
          </group>
        );
      }

      case 'pagoda_roof': {
        return (
          <group>
            {/* Lower tier roof */}
            <mesh position={[0, -h * 0.18, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <coneGeometry args={[w * 0.84, h * 0.52, 4]} />
              <meshStandardMaterial map={textures.roofTile} roughness={0.76} />
              <Edges threshold={20} color="#3b1b0e" />
            </mesh>
            {/* Carved dark wood core between roofs */}
            <mesh position={[0, h * 0.05, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.54, h * 0.48, d * 0.54]} />
              <meshStandardMaterial map={textures.carvedWood} roughness={0.74} />
              <Edges threshold={25} color="#241108" />
            </mesh>
            {/* Angled wooden tundal struts */}
            {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rot, idx) => (
              <mesh
                key={idx}
                position={[Math.sin(rot) * w * 0.34, -h * 0.25, Math.cos(rot) * d * 0.34]}
                rotation={[Math.cos(rot) * 0.45, 0, -Math.sin(rot) * 0.45]}
                castShadow
              >
                <boxGeometry args={[0.1, 0.55, 0.1]} />
                <meshStandardMaterial color="#4a2a19" roughness={0.78} />
              </mesh>
            ))}
            {/* Upper tier roof */}
            <mesh position={[0, h * 0.34, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <coneGeometry args={[w * 0.7, h * 0.46, 4]} />
              <meshStandardMaterial map={textures.roofTile} roughness={0.76} />
              <Edges threshold={20} color="#3b1b0e" />
            </mesh>
          </group>
        );
      }

      case 'gajur_pinnacle': {
        const isMultiFinial = part.id === 'bhai_gajurs' || part.id === 'pal_finials' || part.id === 'gg_finial';
        const count = part.id === 'bhai_gajurs' ? 7 : part.id === 'pal_finials' ? 5 : part.id === 'gg_finial' ? 3 : 1;

        if (isMultiFinial) {
          return (
            <group>
              {/* Golden ridge beam */}
              <mesh position={[0, -h * 0.25, 0]} castShadow>
                <boxGeometry args={[w * 0.92, 0.16, 0.24]} />
                <meshStandardMaterial map={textures.gold} metalness={0.75} roughness={0.25} />
              </mesh>
              {Array.from({ length: count }).map((_, idx) => {
                const x = count === 1 ? 0 : -w * 0.4 + (idx / (count - 1)) * (w * 0.8);
                const centerBoost = idx === Math.floor(count / 2) ? 1.25 : 1;
                return (
                  <group key={idx} position={[x, 0, 0]} scale={[centerBoost, centerBoost, centerBoost]}>
                    <mesh position={[0, 0.05, 0]} castShadow>
                      <sphereGeometry args={[0.14, 12, 12]} />
                      <meshStandardMaterial map={textures.gold} metalness={0.85} roughness={0.2} />
                    </mesh>
                    <mesh position={[0, 0.35, 0]} castShadow>
                      <coneGeometry args={[0.09, 0.48, 10]} />
                      <meshStandardMaterial map={textures.gold} metalness={0.88} roughness={0.18} />
                    </mesh>
                  </group>
                );
              })}
            </group>
          );
        }

        // Crowning pagoda roof + single grand gilded Gajur
        return (
          <group>
            <mesh position={[0, -h * 0.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <coneGeometry args={[w * 0.72, h * 0.55, 4]} />
              <meshStandardMaterial map={textures.roofTile} roughness={0.75} />
            </mesh>
            {/* Gilded lotus base */}
            <mesh position={[0, h * 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.36, 0.2, 12]} />
              <meshStandardMaterial map={textures.gold} metalness={0.82} roughness={0.22} />
            </mesh>
            {/* Kalash orb */}
            <mesh position={[0, h * 0.3, 0]} castShadow>
              <sphereGeometry args={[0.2, 14, 14]} />
              <meshStandardMaterial map={textures.gold} metalness={0.88} roughness={0.18} />
            </mesh>
            {/* Spire */}
            <mesh position={[0, h * 0.62, 0]} castShadow>
              <coneGeometry args={[0.12, 0.65, 12]} />
              <meshStandardMaterial map={textures.gold} metalness={0.9} roughness={0.15} />
            </mesh>
          </group>
        );
      }

      case 'bhairav_sanctum': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial map={textures.brick} roughness={0.82} />
            </mesh>
            {/* Brass & gold facade plaques */}
            <mesh position={[0, 0, d * 0.51]} castShadow>
              <boxGeometry args={[w * 0.68, h * 0.65, 0.08]} />
              <meshStandardMaterial map={textures.gold} metalness={0.68} roughness={0.32} />
            </mesh>
            {/* Carved central Bhairav shrine portal */}
            <mesh position={[0, -h * 0.08, d * 0.55]} castShadow>
              <boxGeometry args={[w * 0.24, h * 0.72, 0.1]} />
              <meshStandardMaterial map={textures.carvedWood} roughness={0.72} />
            </mesh>
          </group>
        );
      }

      case 'rectangular_roof': {
        return (
          <group>
            {/* Core wall under roof */}
            <mesh position={[0, -h * 0.22, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.78, h * 0.56, d * 0.74]} />
              <meshStandardMaterial map={textures.brick} roughness={0.84} />
            </mesh>
            {/* Sloped hip roof built from scaled 4-sided pyramid */}
            <mesh position={[0, h * 0.22, 0]} scale={[w / d, 1, 1]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <coneGeometry args={[d * 0.78, h * 0.68, 4]} />
              <meshStandardMaterial map={textures.roofTile} roughness={0.76} />
              <Edges threshold={20} color="#3b1b0e" />
            </mesh>
            {/* Dark wood fascia trim */}
            <mesh position={[0, -h * 0.08, 0]} castShadow>
              <boxGeometry args={[w * 0.96, 0.12, d * 0.96]} />
              <meshStandardMaterial color="#3b2214" roughness={0.8} />
            </mesh>
          </group>
        );
      }

      case 'palace_wings': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial map={textures.brick} roughness={0.8} />
            </mesh>
            {/* Carved lower Newari windows */}
            {[-2.2, -0.9, 0.9, 2.2].map((x, idx) => (
              <mesh key={idx} position={[x, 0.1, d * 0.51]} castShadow>
                <boxGeometry args={[0.75, 0.95, 0.08]} />
                <meshStandardMaterial map={textures.carvedWood} roughness={0.72} />
              </mesh>
            ))}
            {/* Central carved royal doorway */}
            <mesh position={[0, -0.35, d * 0.52]} castShadow>
              <boxGeometry args={[0.9, 1.35, 0.12]} />
              <meshStandardMaterial map={textures.carvedWood} roughness={0.7} />
            </mesh>
          </group>
        );
      }

      case 'carved_balcony': {
        return (
          <group>
            {/* Projecting Sal wood balcony gallery */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial map={textures.carvedWood} roughness={0.68} />
              <Edges threshold={25} color="#241108" />
            </mesh>
            {/* Rhythmic 55-window carved bay mullions along front */}
            {Array.from({ length: 11 }).map((_, idx) => {
              const x = -w * 0.45 + (idx / 10) * (w * 0.9);
              return (
                <mesh key={idx} position={[x, 0, d * 0.51]} castShadow>
                  <boxGeometry args={[0.1, h * 0.88, 0.14]} />
                  <meshStandardMaterial color="#2a160c" roughness={0.75} />
                </mesh>
              );
            })}
            {/* Golden cornice accent */}
            <mesh position={[0, h * 0.48, d * 0.52]}>
              <boxGeometry args={[w * 1.02, 0.1, 0.1]} />
              <meshStandardMaterial color="#8f5d32" roughness={0.65} />
            </mesh>
          </group>
        );
      }

      case 'garuda_pillar': {
        return (
          <group>
            {/* Stepped stone pedestal */}
            <mesh position={[0, -h * 0.42, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.05, 0.55, 1.05]} />
              <meshStandardMaterial map={textures.stone} roughness={0.88} />
            </mesh>
            {/* Monolithic column */}
            <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.2, 0.25, h * 0.72, 12]} />
              <meshStandardMaterial map={textures.stone} roughness={0.82} />
            </mesh>
            {/* Lotus capital */}
            <mesh position={[0, h * 0.38, 0]} castShadow>
              <cylinderGeometry args={[0.38, 0.22, 0.22, 12]} />
              <meshStandardMaterial map={textures.stone} roughness={0.8} />
            </mesh>
            {/* Gilded Garuda sculpture */}
            <mesh position={[0, h * 0.52, 0]} castShadow>
              <dodecahedronGeometry args={[0.28, 0]} />
              <meshStandardMaterial map={textures.gold} metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        );
      }

      case 'golden_arch': {
        return (
          <group>
            {/* Left & Right embossed golden jambs */}
            <mesh position={[-w * 0.42, 0, 0]} castShadow>
              <boxGeometry args={[0.34, h, d]} />
              <meshStandardMaterial map={textures.gold} metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[w * 0.42, 0, 0]} castShadow>
              <boxGeometry args={[0.34, h, d]} />
              <meshStandardMaterial map={textures.gold} metalness={0.85} roughness={0.22} />
            </mesh>
            {/* Top lintel */}
            <mesh position={[0, h * 0.44, 0]} castShadow>
              <boxGeometry args={[w * 1.12, 0.36, d * 1.1]} />
              <meshStandardMaterial map={textures.gold} metalness={0.85} roughness={0.22} />
            </mesh>
            {/* Dark sacred inner wooden double doors */}
            <mesh position={[0, -0.06, -0.18]} castShadow>
              <boxGeometry args={[w * 0.68, h * 0.88, 0.14]} />
              <meshStandardMaterial map={textures.carvedWood} roughness={0.72} />
            </mesh>
          </group>
        );
      }

      case 'torana_tympanum': {
        return (
          <group>
            {/* Iconic semicircular gilded Taleju Torana */}
            <mesh rotation={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[w * 0.48, w * 0.52, d * 0.55, 16, 1, false, 0, Math.PI]} />
              <meshStandardMaterial map={textures.gold} metalness={0.88} roughness={0.18} />
            </mesh>
            {/* Central embossed deity medallion */}
            <mesh position={[0, 0.05, d * 0.25]} castShadow>
              <octahedronGeometry args={[0.42, 1]} />
              <meshStandardMaterial color="#ffd873" metalness={0.92} roughness={0.15} />
            </mesh>
          </group>
        );
      }

      case 'golden_roof': {
        return (
          <group>
            <mesh scale={[w / d, 1, 1]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <coneGeometry args={[d * 0.78, h, 4]} />
              <meshStandardMaterial map={textures.gold} metalness={0.84} roughness={0.22} />
            </mesh>
            <mesh position={[0, -h * 0.46, 0]} castShadow>
              <boxGeometry args={[w * 0.98, 0.14, d * 0.98]} />
              <meshStandardMaterial color="#b88428" metalness={0.78} roughness={0.28} />
            </mesh>
          </group>
        );
      }

      case 'potter_pavilion': {
        return (
          <group>
            {/* Brick back wall */}
            <mesh position={[0, 0, -d * 0.42]} castShadow receiveShadow>
              <boxGeometry args={[w, h, 0.3]} />
              <meshStandardMaterial map={textures.brick} roughness={0.84} />
            </mesh>
            {/* Wooden floor platform */}
            <mesh position={[0, -h * 0.42, 0]} receiveShadow>
              <boxGeometry args={[w * 1.02, 0.24, d]} />
              <meshStandardMaterial color="#573320" roughness={0.8} />
            </mesh>
            {/* Four carved wooden Pati pillars */}
            {[-w * 0.44, -w * 0.15, w * 0.15, w * 0.44].map((x, idx) => (
              <mesh key={idx} position={[x, 0, d * 0.42]} castShadow>
                <boxGeometry args={[0.16, h * 0.9, 0.16]} />
                <meshStandardMaterial color="#3b2214" roughness={0.76} />
              </mesh>
            ))}
            {/* Potter's wooden wheel inside */}
            <mesh position={[0, -h * 0.2, 0.1]} castShadow>
              <cylinderGeometry args={[0.55, 0.55, 0.12, 16]} />
              <meshStandardMaterial color="#6e4126" roughness={0.75} />
            </mesh>
          </group>
        );
      }

      case 'pottery_kiln': {
        return (
          <group>
            {/* Brick kiln base ring */}
            <mesh position={[0, -h * 0.32, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[w * 0.48, w * 0.52, h * 0.36, 16]} />
              <meshStandardMaterial map={textures.brick} roughness={0.88} />
            </mesh>
            {/* Domed straw & ash firing mound */}
            <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
              <sphereGeometry args={[w * 0.46, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color="#8f7858" roughness={0.94} />
            </mesh>
            {/* Warm glowing ember vent */}
            <mesh position={[0, -h * 0.34, w * 0.48]}>
              <boxGeometry args={[0.45, 0.38, 0.12]} />
              <meshStandardMaterial color="#ff6b2b" emissive="#e84b10" emissiveIntensity={1.4} />
            </mesh>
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
                  <mesh key={`${r}_${c}`} position={[x, isTall ? 0 : -0.1, z]} castShadow receiveShadow>
                    <cylinderGeometry
                      args={[isTall ? 0.18 : 0.24, isTall ? 0.26 : 0.16, isTall ? 0.46 : 0.24, 12]}
                    />
                    <meshStandardMaterial
                      color={isTall ? '#c95c38' : '#b84c2b'}
                      roughness={0.82}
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
            <meshStandardMaterial map={textures.brick} roughness={0.82} />
          </mesh>
        );
    }
  };

  return (
    <group ref={groupRef} position={part.position}>
      {renderGeometry()}
    </group>
  );
};
