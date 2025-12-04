import * as THREE from 'three';

// Helper to generate random float between min and max
const random = (min: number, max: number) => Math.random() * (max - min) + min;

export const generateVortexPositions = (count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    
    // GRAND COSMIC VORTEX
    // Continuous Logarithmic spiral for a massive galactic feel
    
    const rRandom = Math.random();
    // Power of 2.5 makes the center dense but extends the edge far
    const radius = Math.pow(rRandom, 2.5) * 35.0 + 1.5; 
    
    // Spiral Arms
    const branches = 3; // Classic spiral galaxy look
    const spin = radius * 0.8; 
    const branchAngle = (Math.floor(Math.random() * branches) / branches) * Math.PI * 2;
    // Less scatter on angle to make arms more defined, creating "streams" of matter
    const theta = spin + branchAngle + (Math.random() - 0.5) * 1.0; 
    
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    
    // Vertical Chaos
    // Center is thick (bulge), edge is thin (disk)
    
    // Disk thickness variation
    let y = (Math.random() - 0.5) * (0.2 + radius * 0.15);
    
    // Black Hole Funnel dip at center
    y -= 8.0 * Math.exp(-0.5 * radius);
    
    // Random vertical jets at the very center (Accretion disk jets)
    if (radius < 2.0) {
        y = (Math.random() - 0.5) * 15.0;
    }

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
  }
  
  return positions;
};

// Helper for cylinder volume
const getCylinderPoint = (yMin: number, yMax: number, radius: number) => {
    const theta = Math.random() * Math.PI * 2;
    // Square root for uniform distribution in 2D circle
    const r = Math.sqrt(Math.random()) * radius; 
    
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    const y = random(yMin, yMax);
    
    return { x, y, z };
};

export const generateCakePositions = (count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  
  // CAKE ARCHITECTURE: Cute Double-Layer Rounded Cake
  
  // Ratios
  const flameCount = 250; 
  const decorCount = Math.floor(count * 0.1); 
  const icingCount = Math.floor(count * 0.2); 
  const spongeCount = count - flameCount - decorCount - icingCount;
  
  let idx = 0;

  // Dimensions
  const bottomRadius = 7.0;
  const bottomHeight = 3.0; // y from -3.0 to 0.0
  const topRadius = 4.5;
  const topHeight = 2.5; // y from 0.0 to 2.5
  
  // 1. Sponge Body (Split between bottom and top tier)
  const bottomSpongeCount = Math.floor(spongeCount * 0.65);
  const topSpongeCount = spongeCount - bottomSpongeCount;

  // Bottom Tier Sponge
  for (let i = 0; i < bottomSpongeCount; i++) {
    const p = getCylinderPoint(-3.0, -0.1, bottomRadius);
    positions[idx * 3] = p.x;
    positions[idx * 3 + 1] = p.y;
    positions[idx * 3 + 2] = p.z;
    idx++;
  }

  // Top Tier Sponge
  for (let i = 0; i < topSpongeCount; i++) {
    const p = getCylinderPoint(0.0, 2.4, topRadius);
    positions[idx * 3] = p.x;
    positions[idx * 3 + 1] = p.y;
    positions[idx * 3 + 2] = p.z;
    idx++;
  }

  // 2. Icing Layer 
  // We want icing on top of Bottom Tier (rim) and Top Tier (surface)
  const bottomIcingCount = Math.floor(icingCount * 0.4);
  const topIcingCount = icingCount - bottomIcingCount;

  // Bottom Tier Icing (Ring shape exposed)
  for (let i = 0; i < bottomIcingCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    // Ring between topRadius and bottomRadius
    const r = random(topRadius - 0.5, bottomRadius + 0.2); 
    
    // Drips
    const drip = Math.random() > 0.8 ? Math.random() * 0.8 : 0;
    
    positions[idx * 3] = Math.cos(theta) * r;
    positions[idx * 3 + 1] = -0.1 - drip; 
    positions[idx * 3 + 2] = Math.sin(theta) * r;
    idx++;
  }

  // Top Tier Icing (Full Disk)
  for (let i = 0; i < topIcingCount; i++) {
    const p = getCylinderPoint(2.4, 2.6, topRadius + 0.2);
    // Add some drips
    if (Math.random() > 0.85) {
       // Push to edge
       const angle = Math.atan2(p.z, p.x);
       const r = topRadius + 0.1;
       p.x = Math.cos(angle) * r;
       p.z = Math.sin(angle) * r;
       p.y -= Math.random() * 1.0; // Drip down
    }
    
    positions[idx * 3] = p.x;
    positions[idx * 3 + 1] = p.y;
    positions[idx * 3 + 2] = p.z;
    idx++;
  }
  
  // 3. Candles (Circle on top tier)
  const numCandles = 8;
  const partsPerCandle = Math.floor(flameCount / numCandles);
  const candleRadius = topRadius * 0.6;
  
  for (let c = 0; c < numCandles; c++) {
      const angle = (c / numCandles) * Math.PI * 2;
      const cx = Math.cos(angle) * candleRadius;
      const cz = Math.sin(angle) * candleRadius;
      const baseY = 2.6; // Top of top tier

      for (let p=0; p<partsPerCandle; p++) {
          if (idx >= count) break;
          
          const isFlame = Math.random() > 0.3; // More flame for brightness
          
          if (isFlame) {
             // Flame part
             const fAngle = Math.random() * Math.PI * 2;
             const fH = Math.random(); 
             const fW = (1 - fH) * 0.15;
             
             positions[idx*3] = cx + Math.cos(fAngle)*fW;
             positions[idx*3+1] = baseY + 0.8 + fH; // Candle stick height 0.8
             positions[idx*3+2] = cz + Math.sin(fAngle)*fW;
          } else {
             // Stick part
             const h = Math.random() * 0.8; 
             const w = 0.05;
             const a = Math.random() * Math.PI * 2;
             positions[idx*3] = cx + Math.cos(a)*w;
             positions[idx*3+1] = baseY + h;
             positions[idx*3+2] = cz + Math.sin(a)*w;
          }
          idx++;
      }
  }

  // 4. Decor (Floating sparkles around)
  while (idx < count) {
      const angle = Math.random() * Math.PI * 2;
      const r = bottomRadius + 1.0 + Math.random() * 5.0;
      const y = (Math.random() - 0.5) * 10.0;
      
      positions[idx*3] = Math.cos(angle) * r;
      positions[idx*3+1] = y;
      positions[idx*3+2] = Math.sin(angle) * r;
      idx++;
  }

  return positions;
};

export const generateAttributeIndices = (count: number): Float32Array => {
    const indices = new Float32Array(count);
    // 0 = Sponge, 1 = Icing, 2 = Flame, 3 = Decor
    
    // Must match logic in generateCakePositions exactly
    const flameCount = 250;
    const decorCount = Math.floor(count * 0.1);
    const icingCount = Math.floor(count * 0.2);
    const spongeCount = count - flameCount - decorCount - icingCount;
    
    let idx = 0;
    
    // Sponge
    for (let i=0; i<spongeCount; i++) indices[idx++] = 0.0;
    
    // Icing
    for (let i=0; i<icingCount; i++) indices[idx++] = 1.0;
    
    // Flames (and sticks)
    for (let i=0; i<flameCount; i++) indices[idx++] = 2.0;
    
    // Decor
    for (let i=0; i<decorCount; i++) indices[idx++] = 3.0;
    
    return indices;
}