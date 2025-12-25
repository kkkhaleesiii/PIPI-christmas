import { Vector3, MathUtils, Color } from 'three';
import { ParticleData } from '../types';
import { COLORS, DIMENSIONS } from '../constants';

// Helper to get random point in cone (Tree shape)
const getConePoint = (height: number, radiusBottom: number): Vector3 => {
  const y = Math.random() * height; // 0 to height
  const rAtY = (1 - y / height) * radiusBottom; // Radius decreases as Y increases
  const angle = Math.random() * Math.PI * 2;
  
  // Distribute points more towards surface but keep some volume
  const rRandom = Math.sqrt(Math.random()) * rAtY; 

  const x = Math.cos(angle) * rRandom;
  const z = Math.sin(angle) * rRandom;
  
  // Center the tree vertically
  return new Vector3(x, y - height / 2, z);
};

// Helper to get point on a spiral (Ribbon)
const getSpiralPoint = (t: number, height: number, radiusBottom: number, turns: number): Vector3 => {
  // t is 0 to 1
  const y = t * height - height / 2;
  const rAtY = (1 - t) * (radiusBottom + 0.5); // Slightly wider than tree
  const angle = t * Math.PI * 2 * turns;
  
  const x = Math.cos(angle) * rAtY;
  const z = Math.sin(angle) * rAtY;
  
  return new Vector3(x, y, z);
};

// Helper to get random point in sphere (Explosion)
const getSpherePoint = (radius: number): Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius; // Uniform distribution
  
  const sinPhi = Math.sin(phi);
  const x = r * sinPhi * Math.cos(theta);
  const y = r * sinPhi * Math.sin(theta);
  const z = r * Math.cos(phi);
  
  return new Vector3(x, y, z);
};

export const generateParticles = (
  leafCount: number,
  decorCount: number,
  ribbonCount: number
): ParticleData[] => {
  const particles: ParticleData[] = [];
  let idCounter = 0;

  // 1. Generate Leaves (Octahedrons)
  for (let i = 0; i < leafCount; i++) {
    particles.push({
      id: idCounter++,
      type: 'leaf',
      treePos: getConePoint(DIMENSIONS.TREE_HEIGHT, DIMENSIONS.TREE_RADIUS_BOTTOM),
      explodePos: getSpherePoint(DIMENSIONS.EXPLOSION_RADIUS),
      // Much smaller scale for starlight effect
      scale: Math.random() * 0.05 + 0.015,
      rotationSpeed: new Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(0.02),
      color: new Color(Math.random() > 0.5 ? COLORS.LEAF_DARK : COLORS.LEAF_LIGHT)
    });
  }

  // 2. Generate Decor (Cubes/Icosahedrons)
  for (let i = 0; i < decorCount; i++) {
    // Only place decor on the outer "shell" of the tree mostly
    const y = Math.random() * DIMENSIONS.TREE_HEIGHT;
    const rAtY = (1 - y / DIMENSIONS.TREE_HEIGHT) * DIMENSIONS.TREE_RADIUS_BOTTOM;
    const angle = Math.random() * Math.PI * 2;
    const x = Math.cos(angle) * rAtY;
    const z = Math.sin(angle) * rAtY;
    
    particles.push({
      id: idCounter++,
      type: 'decor',
      treePos: new Vector3(x, y - DIMENSIONS.TREE_HEIGHT / 2, z),
      explodePos: getSpherePoint(DIMENSIONS.EXPLOSION_RADIUS * 1.2),
      // Match leaf scale for uniform starlight effect
      scale: Math.random() * 0.05 + 0.015,
      rotationSpeed: new Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(0.05),
      color: new Color(Math.random() > 0.7 ? COLORS.GOLD_DECOR : COLORS.WHITE_DECOR)
    });
  }

  // 3. Generate Ribbon
  for (let i = 0; i < ribbonCount; i++) {
    const t = i / ribbonCount;
    particles.push({
      id: idCounter++,
      type: 'ribbon',
      treePos: getSpiralPoint(t, DIMENSIONS.TREE_HEIGHT, DIMENSIONS.TREE_RADIUS_BOTTOM, DIMENSIONS.SPIRAL_TURNS),
      explodePos: getSpherePoint(DIMENSIONS.EXPLOSION_RADIUS * 1.5),
      scale: 0.03, // Fine ribbon line
      rotationSpeed: new Vector3(0.01, 0.01, 0.01),
      color: new Color(COLORS.RIBBON)
    });
  }

  return particles;
};