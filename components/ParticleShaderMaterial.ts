import * as THREE from 'three';
import { extend } from '@react-three/fiber';

// This shader handles the transition (lerp) between two position states on the GPU.
// It also adds noise/wobble for aliveness.

export const ParticleShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uMix: { value: 0 }, // 0 = Vortex, 1 = Cake
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uSize: { value: 50.0 }, // Base size
    // Colors
    uColorVortex1: { value: new THREE.Color('#00ffff') },
    uColorVortex2: { value: new THREE.Color('#ff00ff') },
    uColorCake1: { value: new THREE.Color('#ffecd2') }, // Dough
    uColorCake2: { value: new THREE.Color('#fcb69f') }, // Icing
    uColorFlame: { value: new THREE.Color('#ff5e00') }, // Flame
  },
  vertexShader: `
    uniform float uTime;
    uniform float uMix;
    uniform float uPixelRatio;
    uniform float uSize;

    attribute vec3 positionTarget; // The "Cake" positions
    attribute float aType; // 0=Base, 1=Accent, 2=Flame, 3=Decor

    varying vec3 vColor;
    varying float vType;

    // Simplex Noise (simplified) for movement
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

    float snoise(vec3 v) { 
      const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
      const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
      // First corner
      vec3 i  = floor(v + dot(v, C.yyy) );
      vec3 x0 = v - i + dot(i, C.xxx) ;
      // Other corners
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min( g.xyz, l.zxy );
      vec3 i2 = max( g.xyz, l.zxy );
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
      vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y
      // Permutations
      i = mod289(i); 
      vec4 p = permute( permute( permute( 
                 i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
               + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
               + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
      // Gradients: 7x7 points over a square, mapped onto an octahedron.
      // The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)
      float n_ = 0.142857142857; // 1.0/7.0
      vec3  ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4( x.xy, y.xy );
      vec4 b1 = vec4( x.zw, y.zw );
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
      vec3 p0 = vec3(a0.xy,h.x);
      vec3 p1 = vec3(a0.zw,h.y);
      vec3 p2 = vec3(a1.xy,h.z);
      vec3 p3 = vec3(a1.zw,h.w);
      //Normalise gradients
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      // Mix final noise value
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                    dot(p2,x2), dot(p3,x3) ) );
    }

    void main() {
      vType = aType;

      // 1. Interpolate positions
      // We use a non-linear ease for the mix to make it snappier
      float mixFactor = smoothstep(0.0, 1.0, uMix);
      vec3 finalPos = mix(position, positionTarget, mixFactor);

      // 2. Add Noise / Alive movement
      // Vortex noise (swirling)
      float noiseVal = snoise(vec3(finalPos.x * 0.1, finalPos.z * 0.1, uTime * 0.2));
      
      // Flame flicker
      if (aType > 1.9 && aType < 2.1) {
          // Flame flicker logic
          finalPos.x += sin(uTime * 10.0 + finalPos.y) * 0.05 * mixFactor; // Only flicker when in cake mode
          finalPos.y += cos(uTime * 8.0 + finalPos.x) * 0.05 * mixFactor;
      } else {
          // General ambient float
          finalPos.x += noiseVal * 0.2;
          finalPos.y += noiseVal * 0.2;
          finalPos.z += noiseVal * 0.2;
      }
      
      // Rotate the whole system slowly
      float rotAngle = uTime * 0.1;
      float c = cos(rotAngle);
      float s = sin(rotAngle);
      // Simple Y-axis rotation matrix
      // mat3 rot = mat3(c, 0, s, 0, 1, 0, -s, 0, c);
      // finalPos = rot * finalPos;

      vec4 mvPosition = viewMatrix * modelMatrix * vec4(finalPos, 1.0);
      
      // Size attenuation
      gl_Position = projectionMatrix * mvPosition;
      gl_PointSize = uSize * uPixelRatio;
      gl_PointSize *= (1.0 / -mvPosition.z);
      
      // Pass type to fragment
    }
  `,
  fragmentShader: `
    uniform float uMix;
    uniform vec3 uColorVortex1;
    uniform vec3 uColorVortex2;
    uniform vec3 uColorCake1;
    uniform vec3 uColorCake2;
    uniform vec3 uColorFlame;

    varying vec3 vColor;
    varying float vType;

    void main() {
      // Circular particle
      float strength = distance(gl_PointCoord, vec2(0.5));
      strength = 1.0 - strength;
      strength = pow(strength, 3.0);

      // Determine Color based on Mix and Type
      vec3 vColorFinal = mix(uColorVortex1, uColorVortex2, 0.5); // Default vortex
      
      // If we are in Vortex mode (uMix close to 0)
      // Use spatial gradient
      vec3 vortexCol = mix(uColorVortex1, uColorVortex2, sin(vType * 10.0) * 0.5 + 0.5);

      // If we are in Cake mode (uMix close to 1)
      vec3 cakeCol = uColorCake1;
      if (vType > 0.9 && vType < 1.1) cakeCol = uColorCake2; // Icing
      if (vType > 1.9 && vType < 2.1) cakeCol = uColorFlame; // Flame
      if (vType > 2.9) cakeCol = uColorCake2; // Decor

      // Interpolate color based on transition
      vec3 finalColor = mix(vortexCol, cakeCol, uMix);

      // Add alpha glow
      vec3 color = finalColor;
      
      gl_FragColor = vec4(color, strength);
      
      // Discard edges for performance and shape
      if (strength < 0.01) discard;
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
};

// Create a proper ShaderMaterial class
export class CosmicMaterial extends THREE.ShaderMaterial {
  constructor() {
    super({
      uniforms: THREE.UniformsUtils.clone(ParticleShaderMaterial.uniforms),
      vertexShader: ParticleShaderMaterial.vertexShader,
      fragmentShader: ParticleShaderMaterial.fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }
}

extend({ CosmicMaterial });
