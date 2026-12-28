import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useGameStore } from '../store/gameStore';
import { MONUMENTS, MONUMENT_ORDER } from '../data/monuments';
import { MONUMENT_WORLD_COORDS, WORLD_NPCS } from '../data/gameContent';
import {
  followPlayerRef,
  nearbyInteractableRef,
  pendingInteractRef,
  playerMovingRef,
  playerPositionRef,
  playerRotationRef,
  touchMoveRef,
  worldModalOpenRef,
} from './worldRefs';

interface GuardianCharacterProps {
  interactive: boolean;
}

export const GuardianCharacter: React.FC<GuardianCharacterProps> = ({ interactive }) => {
  const { camera } = useThree();
  const language = useGameStore((s) => s.language);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const openNpc = useGameStore((s) => s.openNpc);
  const openMonument = useGameStore((s) => s.openMonument);

  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const lanternMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const keysRef = useRef<Set<string>>(new Set());
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const moveVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  const [prompt, setPrompt] = useState<{ label: string } | null>(null);
  const lastPromptLabelRef = useRef<string>('');

  // Execute nearby interaction
  const triggerInteract = () => {
    if (!interactive || worldModalOpenRef.open) return;
    const target = nearbyInteractableRef.current;
    if (!target) return;
    if (target.type === 'npc') {
      openNpc(target.id as (typeof WORLD_NPCS)[number]['id']);
    } else if (target.type === 'monument') {
      openMonument(target.id as (typeof MONUMENT_ORDER)[number]);
    }
  };

  useEffect(() => {
    pendingInteractRef.callback = triggerInteract;
    return () => {
      pendingInteractRef.callback = null;
    };
  });

  useEffect(() => {
    if (!interactive) {
      keysRef.current.clear();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        if (!worldModalOpenRef.open) {
          e.preventDefault();
        }
      }

      if (worldModalOpenRef.open) return;

      if (code === 'KeyE' || code === 'Space') {
        triggerInteract();
        return;
      }

      keysRef.current.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.getElapsedTime();

    let inputX = 0;
    let inputZ = 0;
    let sprinting = false;

    if (interactive && !worldModalOpenRef.open) {
      const keys = keysRef.current;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputZ += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputZ -= 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputX += 1;
      sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');

      // Blend touch D-pad input
      inputX += touchMoveRef.x;
      inputZ += touchMoveRef.y;
    }

    const inputLen = Math.hypot(inputX, inputZ);
    const moving = inputLen > 0.05;

    if (moving) {
      // Camera-relative horizontal basis so W/Up always moves up-screen in isometric view
      camera.getWorldDirection(forwardVec);
      forwardVec.y = 0;
      if (forwardVec.lengthSq() < 0.0001) forwardVec.set(-1, 0, -1);
      forwardVec.normalize();
      rightVec.crossVectors(forwardVec, upVec).normalize();

      const normX = inputX / Math.max(1, inputLen);
      const normZ = inputZ / Math.max(1, inputLen);

      moveVec
        .set(0, 0, 0)
        .addScaledVector(rightVec, normX)
        .addScaledVector(forwardVec, normZ);

      if (moveVec.lengthSq() > 0.0001) {
        moveVec.normalize();
        const speed = sprinting ? 11.2 : 7.6;
        let nextX = THREE.MathUtils.clamp(playerPositionRef.x + moveVec.x * speed * dt, -49.5, 47.0);
        let nextZ = THREE.MathUtils.clamp(playerPositionRef.z + moveVec.z * speed * dt, -28.5, 28.5);

        // Keep out of Siddha Pokhari pond (centered at [-42, 9.5], width 10.4, depth 8.2)
        if (nextX > -47.8 && nextX < -36.2 && nextZ > 4.8 && nextZ < 14.2) {
          const prevOutX = playerPositionRef.x <= -47.8 || playerPositionRef.x >= -36.2;
          if (prevOutX) nextX = playerPositionRef.x;
          else nextZ = playerPositionRef.z;
        }

        playerPositionRef.x = nextX;
        playerPositionRef.z = nextZ;

        const targetYaw = Math.atan2(moveVec.x, moveVec.z);
        let diff = targetYaw - playerRotationRef.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRotationRef.y += diff * Math.min(1, dt * 14);
      }

      followPlayerRef.enabled = true;
    }

    playerMovingRef.moving = moving;
    playerMovingRef.sprinting = moving && sprinting;

    // Update character transform & limbs
    if (groupRef.current) {
      const bob = moving ? Math.abs(Math.sin(t * (sprinting ? 14 : 10))) * 0.08 : Math.sin(t * 2.5) * 0.02;
      groupRef.current.position.set(playerPositionRef.x, bob, playerPositionRef.z);
      groupRef.current.rotation.y = playerRotationRef.y;
    }

    const swing = moving ? Math.sin(t * (sprinting ? 14 : 10)) * 0.62 : 0;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.72;
    if (rightArmRef.current) rightArmRef.current.rotation.x = moving ? swing * 0.35 - 0.35 : -0.35;

    // Subtle ground compass pulse
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 3.5) * 0.06;
      ringRef.current.scale.set(s, s, 1);
    }

    // Lantern glow intensifies at sunset/night
    if (lanternMatRef.current) {
      lanternMatRef.current.emissiveIntensity =
        timeOfDay === 'night' ? 2.1 : timeOfDay === 'sunset' ? 1.45 : 0.7;
    }

    // Proximity check for nearby NPC or unlocked Monument
    if (interactive) {
      let best: { type: 'npc' | 'monument'; id: string; label: string; dist: number } | null = null;

      for (const npc of WORLD_NPCS) {
        const d = Math.hypot(
          playerPositionRef.x - npc.worldPos[0],
          playerPositionRef.z - npc.worldPos[2]
        );
        if (d < 2.9 && (!best || d < best.dist)) {
          best = {
            type: 'npc',
            id: npc.id,
            label: `${npc.name[language]} • E`,
            dist: d,
          };
        }
      }

      for (const mid of MONUMENT_ORDER) {
        if (!unlockedMonuments.includes(mid)) continue;
        const pos = MONUMENT_WORLD_COORDS[mid];
        const d = Math.hypot(playerPositionRef.x - pos[0], playerPositionRef.z - pos[2]);
        if (d < 5.0 && (!best || d < best.dist)) {
          best = {
            type: 'monument',
            id: mid,
            label: `${MONUMENTS[mid].name[language]} • E`,
            dist: d,
          };
        }
      }

      nearbyInteractableRef.current = best
        ? { type: best.type, id: best.id, label: best.label }
        : null;

      const nextLabel = best ? best.label : '';
      if (nextLabel !== lastPromptLabelRef.current) {
        lastPromptLabelRef.current = nextLabel;
        setPrompt(best ? { label: best.label } : null);
      }
    }
  });

  const isDark = timeOfDay === 'night' || timeOfDay === 'sunset';

  return (
    <group ref={groupRef} position={[playerPositionRef.x, 0, playerPositionRef.z]}>
      {/* Soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <circleGeometry args={[0.38, 16]} />
        <meshBasicMaterial color="#1d1109" transparent opacity={0.42} />
      </mesh>

      {/* Golden Guardian Compass Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[0.48, 0.58, 28]} />
        <meshBasicMaterial color="#ffd166" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Legs (traditional Suruwal cream trousers) */}
      <mesh ref={leftLegRef} position={[-0.1, 0.28, 0]} castShadow>
        <boxGeometry args={[0.13, 0.5, 0.13]} />
        <meshStandardMaterial color="#efe5d1" roughness={0.82} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.1, 0.28, 0]} castShadow>
        <boxGeometry args={[0.13, 0.5, 0.13]} />
        <meshStandardMaterial color="#efe5d1" roughness={0.82} />
      </mesh>

      {/* Torso (Crimson & Gold Newari Guardian Vest) */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[0.38, 0.54, 0.24]} />
        <meshStandardMaterial color="#b83825" roughness={0.75} />
      </mesh>
      {/* Golden Sash Belt */}
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[0.41, 0.1, 0.27]} />
        <meshStandardMaterial color="#ffd166" roughness={0.45} metalness={0.35} />
      </mesh>

      {/* Heritage Scroll Satchel */}
      <mesh position={[0, 0.74, -0.18]} castShadow>
        <boxGeometry args={[0.28, 0.34, 0.14]} />
        <meshStandardMaterial color="#6e3f21" roughness={0.88} />
      </mesh>
      <mesh position={[0.08, 0.96, -0.18]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.045, 0.045, 0.32, 8]} />
        <meshStandardMaterial color="#f5e6c4" roughness={0.8} />
      </mesh>

      {/* Left Arm */}
      <mesh ref={leftArmRef} position={[-0.25, 0.72, 0]} castShadow>
        <boxGeometry args={[0.1, 0.42, 0.1]} />
        <meshStandardMaterial color="#e8d8bd" roughness={0.82} />
      </mesh>

      {/* Right Arm holding Brass Heritage Lantern */}
      <group ref={rightArmRef} position={[0.25, 0.76, 0]}>
        <mesh position={[0, -0.16, 0.08]} castShadow>
          <boxGeometry args={[0.1, 0.38, 0.1]} />
          <meshStandardMaterial color="#e8d8bd" roughness={0.82} />
        </mesh>
        <group position={[0.02, -0.34, 0.28]}>
          <mesh>
            <boxGeometry args={[0.15, 0.18, 0.15]} />
            <meshStandardMaterial
              ref={lanternMatRef}
              color="#ffe082"
              emissive="#ffaa2b"
              emissiveIntensity={0.8}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.14, 0.1, 4]} />
            <meshStandardMaterial color="#c9932e" metalness={0.7} roughness={0.3} />
          </mesh>
          {isDark && (
            <pointLight color="#ffb74d" intensity={2.2} distance={9} decay={2} />
          )}
        </group>
      </group>

      {/* Head */}
      <mesh position={[0, 1.16, 0]} castShadow>
        <sphereGeometry args={[0.17, 14, 14]} />
        <meshStandardMaterial color="#d8a27b" roughness={0.72} />
      </mesh>

      {/* Signature Nepali Dhaka Topi Hat */}
      <mesh position={[0, 1.32, -0.02]} rotation={[0.12, 0, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.17, 0.14, 10]} />
        <meshStandardMaterial color="#8c2323" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.28, 0.0]} rotation={[0.12, 0, 0]}>
        <cylinderGeometry args={[0.175, 0.178, 0.04, 10]} />
        <meshStandardMaterial color="#ffd166" roughness={0.5} />
      </mesh>

      {/* Floating nearby interaction prompt */}
      {interactive && prompt && (
        <Html position={[0, 2.05, 0]} center zIndexRange={[15, 0]}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              triggerInteract();
            }}
            style={{
              padding: '3px 10px',
              borderRadius: '999px',
              border: '1.5px solid #ffd166',
              background: 'rgba(42, 22, 12, 0.94)',
              color: '#ffdf8e',
              fontSize: '10px',
              fontWeight: 800,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
              fontFamily: 'inherit',
            }}
          >
            {prompt.label}
          </button>
        </Html>
      )}
    </group>
  );
};
