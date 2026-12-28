import React, { useEffect, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { MONUMENT_ORDER } from '../data/monuments';
import { MONUMENT_WORLD_COORDS, WORLD_NPCS, WORLD_RESOURCE_NODES } from '../data/gameContent';
import { playerPositionRef, playerRotationRef } from '../three/worldRefs';

const MIN_X = -56;
const MAX_X = 56;
const MIN_Z = -34;
const MAX_Z = 34;

function worldToMap(x: number, z: number): { mx: number; my: number } {
  const mx = ((x - MIN_X) / (MAX_X - MIN_X)) * 160;
  const my = ((z - MIN_Z) / (MAX_Z - MIN_Z)) * 96;
  return { mx, my };
}

interface MinimapProps {
  onExpand: () => void;
}

export const Minimap: React.FC<MinimapProps> = ({ onExpand }) => {
  const progress = useGameStore((s) => s.progress);
  const unlockedMonuments = useGameStore((s) => s.unlockedMonuments);
  const collectedNodeTimestamps = useGameStore((s) => s.collectedNodeTimestamps);
  const focusDistrict = useGameStore((s) => s.focusDistrict);
  const openNpc = useGameStore((s) => s.openNpc);

  const [player, setPlayer] = useState({ x: playerPositionRef.x, z: playerPositionRef.z, yaw: 0 });

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlayer({
        x: playerPositionRef.x,
        z: playerPositionRef.z,
        yaw: playerRotationRef.y,
      });
    }, 120);
    return () => window.clearInterval(id);
  }, []);

  const pPos = worldToMap(player.x, player.z);
  const now = Date.now();

  return (
    <div
      className="wood-panel hide-mobile"
      style={{
        width: '176px',
        borderRadius: '14px',
        padding: '6px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2px' }}>
        <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#ffdf8e', letterSpacing: '0.04em' }}>
          BHAKTAPUR
        </span>
        <button
          onClick={onExpand}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#ffd166',
            cursor: 'pointer',
            display: 'flex',
            padding: '1px',
          }}
          title="Open Full Map"
        >
          <Maximize2 size={12} />
        </button>
      </div>

      <svg
        viewBox="0 0 160 96"
        width="160"
        height="96"
        style={{
          borderRadius: '9px',
          border: '1px solid rgba(212,161,74,0.45)',
          background: 'linear-gradient(180deg, #5e442c 0%, #3d2a1b 100%)',
          display: 'block',
        }}
      >
        {/* Inner brick city footprint */}
        <rect x="12" y="14" width="136" height="68" rx="6" fill="rgba(184, 96, 56, 0.38)" />

        {/* Siddha Pokhari pond (Ward 1) */}
        <rect x="12" y="54" width="15" height="12" rx="2" fill="#4e94a0" opacity="0.85" />

        {/* Hanumante river (Ward 8) */}
        <path d="M150 6 L154 90" stroke="#4e94a0" strokeWidth="6" opacity="0.7" />

        {/* Available resource dots */}
        {WORLD_RESOURCE_NODES.map((n) => {
          if (now - (collectedNodeTimestamps[n.id] ?? 0) < 45_000) return null;
          const pt = worldToMap(n.pos[0], n.pos[2]);
          return (
            <circle
              key={n.id}
              cx={pt.mx}
              cy={pt.my}
              r="1.9"
              fill={n.resource === 'coins' ? '#fde047' : '#d6b48a'}
              opacity="0.8"
            />
          );
        })}

        {/* NPC markers */}
        {WORLD_NPCS.map((npc) => {
          const pt = worldToMap(npc.worldPos[0], npc.worldPos[2]);
          return (
            <circle
              key={npc.id}
              cx={pt.mx}
              cy={pt.my}
              r="3.2"
              fill="#60a5fa"
              stroke="#fff"
              strokeWidth="0.9"
              style={{ cursor: 'pointer' }}
              onClick={() => openNpc(npc.id)}
            />
          );
        })}

        {/* Monument markers */}
        {MONUMENT_ORDER.map((mid) => {
          const pos = MONUMENT_WORLD_COORDS[mid];
          const pt = worldToMap(pos[0], pos[2]);
          const completed = progress[mid]?.completed;
          const unlocked = unlockedMonuments.includes(mid);
          return (
            <rect
              key={mid}
              x={pt.mx - 4}
              y={pt.my - 4}
              width="8"
              height="8"
              rx="2"
              fill={completed ? '#4ade80' : unlocked ? '#fbbf24' : '#7a6858'}
              stroke="#24130b"
              strokeWidth="1.2"
              style={{ cursor: 'pointer' }}
              onClick={() =>
                focusDistrict(
                  mid === 'nyatapola' || mid === 'bhairavnath'
                    ? 'ward5'
                    : mid === 'palace55' || mid === 'golden_gate'
                    ? 'ward3'
                    : mid === 'dattatreya'
                    ? 'ward7'
                    : 'ward4'
                )
              }
            />
          );
        })}

        {/* Live Guardian arrow */}
        <g transform={`translate(${pPos.mx}, ${pPos.my}) rotate(${(player.yaw * 180) / Math.PI})`}>
          <circle r="4.8" fill="rgba(255, 209, 102, 0.28)" />
          <polygon points="0,-4.5 3.4,3.8 0,2 -3.4,3.8" fill="#ffd166" stroke="#24130b" strokeWidth="0.8" />
        </g>
      </svg>

      <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: '0.58rem', color: '#d4bea4' }}>
        <span>🟡 Site</span>
        <span>🟢 Done</span>
        <span>🔵 NPC</span>
      </div>
    </div>
  );
};
