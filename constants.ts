import { ParticleConfig } from './types';

export const CONFIG: ParticleConfig = {
  count: 30000,
  size: 0.15,
  speed: 0.8
};

export const COLORS = {
  vortex: {
    primary: [0.05, 0.0, 0.2], // Deep Void Purple
    secondary: [0.4, 0.8, 1.0], // Electric Blue/Cyan Event Horizon
  },
  cake: {
    base: [1.0, 0.85, 0.88], // Soft Pastel Pink Sponge
    icing: [1.0, 0.98, 0.9], // Cream/White Icing
    flame: [1.0, 0.7, 0.2]   // Warm Orange/Gold Flame
  }
};