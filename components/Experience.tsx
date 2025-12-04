import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import Particles from './Particles';
import { ShapeMode } from '../types';

interface ExperienceProps {
  mode: ShapeMode;
}

const Experience: React.FC<ExperienceProps> = ({ mode }) => {
  return (
    <Canvas
      dpr={[1, 2]} // Handle pixel ratio for performance
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={['#000000']} />
      
      <PerspectiveCamera makeDefault position={[0, 4, 16]} fov={50} />
      
      {/* Interactive Controls */}
      <OrbitControls 
        enablePan={false}
        enableZoom={true}
        maxDistance={40}
        minDistance={5}
        autoRotate={true}
        autoRotateSpeed={0.5}
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 4}
      />

      {/* The Core Content */}
      <Particles mode={mode} />

      {/* Post Processing for the "High-End" Glow */}
      <EffectComposer disableNormalPass>
        {/* Bloom for the glowy neon look */}
        <Bloom 
          luminanceThreshold={0.2} 
          mipmapBlur 
          intensity={1.5} 
          radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
  );
};

export default Experience;