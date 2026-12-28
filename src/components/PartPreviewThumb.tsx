import React from 'react';
import { PartGeometryKind } from '../types/game';

interface PartPreviewThumbProps {
  kind: PartGeometryKind;
  accent?: string;
}

/** Crisp shaded isometric SVG miniature previews for architectural inventory cards (zero extra WebGL contexts) */
export const PartPreviewThumb: React.FC<PartPreviewThumbProps> = ({ kind, accent = '#d4a14a' }) => {
  const renderIcon = () => {
    switch (kind) {
      case 'stone_foundation':
        return (
          <g>
            <polygon points="32,18 54,28 32,38 10,28" fill="#bfb6aa" stroke="#4a4036" strokeWidth="1.5" />
            <polygon points="10,28 32,38 32,46 10,36" fill="#9c9286" stroke="#4a4036" strokeWidth="1.5" />
            <polygon points="54,28 32,38 32,46 54,36" fill="#7d7469" stroke="#4a4036" strokeWidth="1.5" />
          </g>
        );
      case 'stepped_plinth':
        return (
          <g>
            <polygon points="32,26 54,36 32,46 10,36" fill="#c95a38" stroke="#471d10" strokeWidth="1.3" />
            <polygon points="32,19 48,27 32,35 16,27" fill="#d96b43" stroke="#471d10" strokeWidth="1.3" />
            <polygon points="32,12 42,18 32,24 22,18" fill="#e07a52" stroke="#471d10" strokeWidth="1.3" />
            <polygon points="10,36 32,46 32,50 10,40" fill="#8f361e" />
            <polygon points="54,36 32,46 32,50 54,40" fill="#6e2614" />
          </g>
        );
      case 'guardian_stairs':
        return (
          <g>
            <polygon points="22,46 42,46 38,14 26,14" fill="#b8afa2" stroke="#473c32" strokeWidth="1.3" />
            {[20, 27, 34, 41].map((y, i) => (
              <line key={i} x1={25 - i} y1={y} x2={39 + i} y2={y} stroke="#594d42" strokeWidth="2" />
            ))}
            <circle cx="19" cy="36" r="4" fill="#a19688" stroke="#473c32" />
            <circle cx="45" cy="36" r="4" fill="#a19688" stroke="#473c32" />
          </g>
        );
      case 'wooden_pillars':
        return (
          <g>
            <rect x="12" y="14" width="40" height="6" rx="1" fill="#5e341c" stroke="#261208" />
            {[16, 26, 36, 46].map((x) => (
              <rect key={x} x={x - 2} y="20" width="5" height="24" fill="#7d4a2b" stroke="#261208" strokeWidth="1" />
            ))}
            <rect x="12" y="44" width="40" height="5" rx="1" fill="#a69c90" stroke="#3f362d" />
          </g>
        );
      case 'carved_windows':
      case 'carved_balcony':
        return (
          <g>
            <rect x="10" y="16" width="44" height="32" rx="2" fill="#4f2a15" stroke="#261208" strokeWidth="1.5" />
            {[15, 27, 39].map((x) => (
              <rect key={x} x={x} y="22" width="9" height="19" fill="#241108" stroke="#d4a14a" strokeWidth="1.2" />
            ))}
            <line x1="8" y1="15" x2="56" y2="15" stroke="#d4a14a" strokeWidth="2" />
            <line x1="8" y1="48" x2="56" y2="48" stroke="#d4a14a" strokeWidth="2" />
          </g>
        );
      case 'brick_core':
      case 'bhairav_sanctum':
      case 'palace_wings':
        return (
          <g>
            <rect x="14" y="20" width="36" height="26" fill="#b84a2d" stroke="#451c10" strokeWidth="1.4" />
            <rect x="26" y="28" width="12" height="18" fill="#3b2013" stroke="#d4a14a" strokeWidth="1.2" />
            <polygon points="32,8 54,22 10,22" fill="#8f2f1a" stroke="#3b160c" strokeWidth="1.4" />
          </g>
        );
      case 'pagoda_roof':
      case 'rectangular_roof':
        return (
          <g>
            <polygon points="32,12 56,28 8,28" fill="#9c351c" stroke="#3b160c" strokeWidth="1.4" />
            <rect x="20" y="28" width="24" height="10" fill="#4f2a15" stroke="#241108" />
            <polygon points="32,26 58,44 6,44" fill="#b54326" stroke="#3b160c" strokeWidth="1.4" />
          </g>
        );
      case 'roof_ornaments':
        return (
          <g>
            <rect x="26" y="18" width="12" height="28" fill="#ffd166" stroke="#8f5d14" strokeWidth="1.4" />
            <circle cx="15" cy="30" r="5" fill="#e5b352" stroke="#6e470e" />
            <circle cx="49" cy="30" r="5" fill="#e5b352" stroke="#6e470e" />
            <path d="M12 20 L18 12 L22 20 Z" fill="#ffd166" />
            <path d="M52 20 L46 12 L42 20 Z" fill="#ffd166" />
          </g>
        );
      case 'gajur_pinnacle':
      case 'golden_roof':
        return (
          <g>
            <polygon points="32,6 37,22 27,22" fill="#ffe082" stroke="#8f5d14" strokeWidth="1.2" />
            <circle cx="32" cy="24" r="5" fill="#ffd166" stroke="#8f5d14" strokeWidth="1.2" />
            <polygon points="32,28 54,46 10,46" fill="#d4a14a" stroke="#6e470e" strokeWidth="1.4" />
          </g>
        );
      case 'golden_arch':
      case 'torana_tympanum':
        return (
          <g>
            <path d="M14 44 L14 28 A18 18 0 0 1 50 28 L50 44" fill="none" stroke="#ffd166" strokeWidth="5" />
            <circle cx="32" cy="26" r="7" fill="#ffe082" stroke="#8f5d14" strokeWidth="1.5" />
            <rect x="22" y="34" width="20" height="12" fill="#3b2013" stroke="#d4a14a" />
          </g>
        );
      case 'garuda_pillar':
        return (
          <g>
            <rect x="22" y="42" width="20" height="7" fill="#a89e92" stroke="#3f362d" />
            <rect x="28" y="18" width="8" height="24" fill="#bfb5a8" stroke="#3f362d" />
            <circle cx="32" cy="14" r="6" fill="#ffd166" stroke="#8f5d14" />
          </g>
        );
      case 'pottery_kiln':
        return (
          <g>
            <path d="M12 42 Q32 8 52 42 Z" fill="#9c805e" stroke="#4a3822" strokeWidth="1.5" />
            <rect x="14" y="40" width="36" height="8" fill="#b84a2d" stroke="#451c10" />
            <rect x="27" y="38" width="10" height="8" fill="#ff7b2b" />
          </g>
        );
      case 'terracotta_rows':
        return (
          <g>
            {[16, 26, 38, 48].map((x, i) => (
              <ellipse key={i} cx={x} cy={i % 2 === 0 ? 34 : 38} rx="5" ry={i % 2 === 0 ? 8 : 5} fill="#c95c38" stroke="#5c2414" />
            ))}
            {[21, 32, 43].map((x, i) => (
              <circle key={`t_${i}`} cx={x} cy="24" r="5" fill="#d96b43" stroke="#5c2414" />
            ))}
          </g>
        );
      default:
        return (
          <g>
            <rect x="14" y="18" width="36" height="28" rx="3" fill={accent} stroke="#361c0f" strokeWidth="1.5" />
            <line x1="14" y1="30" x2="50" y2="30" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 64 56"
      width="56"
      height="46"
      style={{
        display: 'block',
        margin: '0 auto',
        filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.4))',
      }}
    >
      {renderIcon()}
    </svg>
  );
};
