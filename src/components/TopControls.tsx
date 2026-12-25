import React from 'react';
import { Volume2, VolumeX, Music, Globe } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { t } from '../data/i18n';

export const TopControls: React.FC = () => {
  const language = useGameStore((s) => s.language);
  const musicMuted = useGameStore((s) => s.musicMuted);
  const sfxMuted = useGameStore((s) => s.sfxMuted);
  const toggleLanguage = useGameStore((s) => s.toggleLanguage);
  const toggleMusic = useGameStore((s) => s.toggleMusic);
  const toggleSfx = useGameStore((s) => s.toggleSfx);
  const text = t(language);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <button
        className="btn-secondary"
        onClick={toggleLanguage}
        style={{ padding: '8px 12px', fontSize: '0.82rem' }}
        title="Switch Language (English / Nepali)"
      >
        <Globe size={15} />
        <span>{text.language}</span>
      </button>

      <button
        className="btn-icon"
        onClick={toggleMusic}
        title={musicMuted ? `${text.music}: Off` : `${text.music}: On`}
        style={{
          color: musicMuted ? '#8c7665' : '#ffd166',
          borderColor: musicMuted ? 'rgba(255,255,255,0.14)' : 'rgba(229,179,82,0.55)',
        }}
      >
        <Music size={17} />
      </button>

      <button
        className="btn-icon"
        onClick={toggleSfx}
        title={sfxMuted ? `${text.sfx}: Off` : `${text.sfx}: On`}
        style={{
          color: sfxMuted ? '#8c7665' : '#ffd166',
          borderColor: sfxMuted ? 'rgba(255,255,255,0.14)' : 'rgba(229,179,82,0.55)',
        }}
      >
        {sfxMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      </button>
    </div>
  );
};
