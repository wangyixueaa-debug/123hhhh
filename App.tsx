import React, { useState, useEffect, useCallback } from 'react';
import Experience from './components/Experience';
import UIOverlay from './components/UIOverlay';
import { ShapeMode } from './types';
import { audioManager } from './utils/AudioManager';

const App: React.FC = () => {
  const [mode, setMode] = useState<ShapeMode>(ShapeMode.VORTEX);
  const [isAuto, setIsAuto] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Initialize Audio Context on first interaction
  useEffect(() => {
    const initAudio = () => {
      audioManager.resume();
      window.removeEventListener('click', initAudio);
      window.removeEventListener('touchstart', initAudio);
    };
    window.addEventListener('click', initAudio);
    window.addEventListener('touchstart', initAudio);
    return () => {
      window.removeEventListener('click', initAudio);
      window.removeEventListener('touchstart', initAudio);
    };
  }, []);

  // Handle Music Playback based on Mode
  useEffect(() => {
    if (mode === ShapeMode.CAKE) {
      audioManager.playSong();
    } else {
      audioManager.stop();
    }
  }, [mode]);

  // Handle Mute
  useEffect(() => {
    audioManager.setMute(isMuted);
  }, [isMuted]);

  // Auto-switch timer logic
  useEffect(() => {
    if (!isAuto) return;

    const timer = setInterval(() => {
      setMode((prev) => (prev === ShapeMode.VORTEX ? ShapeMode.CAKE : ShapeMode.VORTEX));
    }, 12000); // 12 seconds to allow the song to play a bit

    return () => clearInterval(timer);
  }, [isAuto]);

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === ShapeMode.VORTEX ? ShapeMode.CAKE : ShapeMode.VORTEX));
    setIsAuto(false);
    audioManager.resume(); // Ensure audio is ready
  }, []);

  const toggleAuto = useCallback(() => {
    setIsAuto((prev) => !prev);
    audioManager.resume();
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden select-none">
      <UIOverlay 
        mode={mode} 
        toggleMode={toggleMode} 
        isAuto={isAuto} 
        toggleAuto={toggleAuto}
        isMuted={isMuted}
        toggleMute={toggleMute}
      />
      <Experience mode={mode} />
    </div>
  );
};

export default App;