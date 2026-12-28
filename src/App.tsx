import React, { useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import { audioEngine } from './utils/audio';
import { BhaktapurWorld } from './three/BhaktapurWorld';
import { LoadingScreen } from './components/LoadingScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { TutorialModal } from './components/TutorialModal';
import { WorldHud } from './components/WorldHud';
import { ReconstructionScreen } from './components/ReconstructionScreen';
import { CompletionScreen } from './components/CompletionScreen';
import { HeritageGallery } from './components/HeritageGallery';
import { NpcDialogueModal } from './components/NpcDialogueModal';
import { MiniGameModal } from './components/minigames/MiniGameModal';
import { RewardToastLayer } from './components/RewardToastLayer';

export const App: React.FC = () => {
  const screen = useGameStore((s) => s.screen);
  const musicMuted = useGameStore((s) => s.musicMuted);
  const sfxMuted = useGameStore((s) => s.sfxMuted);

  useEffect(() => {
    audioEngine.setMusicMuted(musicMuted);
    audioEngine.setSfxMuted(sfxMuted);
  }, [musicMuted, sfxMuted]);

  const showWorldCanvas = screen === 'welcome' || screen === 'tutorial' || screen === 'world';

  return (
    <main style={{ width: '100vw', height: '100dvh', position: 'relative', overflow: 'hidden' }}>
      {screen === 'loading' && <LoadingScreen />}

      {showWorldCanvas && <BhaktapurWorld interactive={screen === 'world'} />}

      {screen === 'welcome' && <WelcomeScreen />}
      {screen === 'tutorial' && <TutorialModal />}
      {screen === 'world' && <WorldHud />}
      {screen === 'reconstruct' && <ReconstructionScreen />}
      {screen === 'complete' && <CompletionScreen />}
      {screen === 'gallery' && <HeritageGallery />}

      <NpcDialogueModal />
      <MiniGameModal />
      <RewardToastLayer />
    </main>
  );
};

export default App;
