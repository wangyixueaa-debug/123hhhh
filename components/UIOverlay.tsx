import React from 'react';
import { ShapeMode } from '../types';
import { Cake, Sparkles, Infinity as InfinityIcon, Volume2, VolumeX } from 'lucide-react';

interface UIOverlayProps {
  mode: ShapeMode;
  toggleMode: () => void;
  isAuto: boolean;
  toggleAuto: () => void;
  isMuted: boolean;
  toggleMute: () => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ 
  mode, 
  toggleMode, 
  isAuto, 
  toggleAuto,
  isMuted,
  toggleMute
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 text-white z-10">
      <div className="space-y-2">
        <h1 className="text-5xl font-light tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
          COSMOS & CELEBRATION
        </h1>
        <p className="text-sm text-blue-200/60 uppercase tracking-widest max-w-lg">
          {mode === ShapeMode.VORTEX 
            ? "Navigating a grand, continuous cosmic vortex composed of 30,000 glowing particles." 
            : "Particles coalescing into a Cute Double-Layer Rounded Birthday Cake with pastel icing and candles."}
        </p>
      </div>

      <div className="flex items-end justify-between w-full pointer-events-auto">
        
        {/* Controls */}
        <div className="flex gap-4">
          <button 
            onClick={toggleMode}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-full backdrop-blur-md border border-white/10
              transition-all duration-500 ease-out group hover:bg-white/10
              ${mode === ShapeMode.CAKE ? 'bg-pink-500/20 text-pink-200' : 'bg-blue-600/20 text-blue-200'}
            `}
          >
            {mode === ShapeMode.VORTEX ? <InfinityIcon size={20} /> : <Cake size={20} />}
            <span className="font-mono text-xs tracking-wider uppercase">
              {mode === ShapeMode.VORTEX ? 'Warp to Cake' : 'Release to Chaos'}
            </span>
          </button>

          <button 
            onClick={toggleAuto}
            className={`
              flex items-center gap-2 px-4 py-3 rounded-full backdrop-blur-md border border-white/10
              transition-all duration-300
              ${isAuto ? 'bg-green-500/20 text-green-200' : 'bg-gray-800/40 text-gray-400'}
            `}
          >
            <Sparkles size={16} className={isAuto ? 'animate-pulse' : ''} />
            <span className="font-mono text-xs uppercase">{isAuto ? 'Auto: ON' : 'Manual'}</span>
          </button>

          <button 
            onClick={toggleMute}
            className={`
              flex items-center gap-2 px-4 py-3 rounded-full backdrop-blur-md border border-white/10
              transition-all duration-300
              ${!isMuted ? 'bg-yellow-500/20 text-yellow-200' : 'bg-gray-800/40 text-gray-400'}
            `}
          >
            {!isMuted ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>

        {/* Stats */}
        <div className="text-right font-mono text-xs text-white/30 space-y-1">
          <div>PARTICLES: 30,000</div>
          <div>GEOMETRY: {mode === ShapeMode.VORTEX ? 'CONTINUOUS VORTEX' : 'DOUBLE LAYER ROUNDED'}</div>
        </div>
      </div>
    </div>
  );
};

export default UIOverlay;