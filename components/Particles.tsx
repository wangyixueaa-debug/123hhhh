import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG } from '../constants';
import { generateVortexPositions, generateCakePositions, generateAttributeIndices } from '../utils/geometryGenerators';
import { ShapeMode } from '../types';
import './ParticleShaderMaterial'; // Ensure extension is registered

interface ParticlesProps {
  mode: ShapeMode;
}

const Particles: React.FC<ParticlesProps> = ({ mode }) => {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  // Generate Geometry Data once
  const { positionsVortex, positionsCake, attributeIndices } = useMemo(() => {
    return {
      positionsVortex: generateVortexPositions(CONFIG.count),
      positionsCake: generateCakePositions(CONFIG.count),
      attributeIndices: generateAttributeIndices(CONFIG.count)
    };
  }, []);

  // Geometry Setup
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positionsVortex, 3));
    geo.setAttribute('positionTarget', new THREE.BufferAttribute(positionsCake, 3));
    geo.setAttribute('aType', new THREE.BufferAttribute(attributeIndices, 1));
    return geo;
  }, [positionsVortex, positionsCake, attributeIndices]);

  // Animation Loop
  useFrame((state) => {
    if (!materialRef.current) return;

    // Time update
    materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();

    // Lerp mix value based on mode
    const targetMix = mode === ShapeMode.CAKE ? 1.0 : 0.0;
    const currentMix = materialRef.current.uniforms.uMix.value;
    
    // Smooth transition speed
    const lerpSpeed = 0.03; 
    materialRef.current.uniforms.uMix.value = THREE.MathUtils.lerp(currentMix, targetMix, lerpSpeed);

    // Subtle rotation of the entire system
    if (meshRef.current) {
      // Slower rotation looks more "grand" for the galaxy
      meshRef.current.rotation.y += 0.0005; 
    }
  });

  return (
    <points ref={meshRef} geometry={geometry}>
      {/* @ts-ignore - CosmicMaterial is extended in previous file */}
      <cosmicMaterial ref={materialRef} />
    </points>
  );
};

export default Particles;