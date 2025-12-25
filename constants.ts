import { Color } from 'three';

// Colors
export const COLORS = {
  BACKGROUND: '#010502',
  LEAF_DARK: '#07A848',
  LEAF_LIGHT: '#1A8231',
  GOLD_DECOR: '#FFD700',
  WHITE_DECOR: '#FFFFFF',
  RIBBON: '#F0F0F0',
  SPOTLIGHT_PINK: '#FF007F',
};

// Geometry Counts
export const COUNTS = {
  LEAVES: 9000, // Increased density for starlight effect
  DECOR: 2500,  // More glimmering points
  RIBBON: 1000, // Smoother ribbon
};

// Tree Dimensions
export const DIMENSIONS = {
  TREE_HEIGHT: 14,
  TREE_RADIUS_BOTTOM: 5,
  SPIRAL_TURNS: 3.5,
  EXPLOSION_RADIUS: 25,
};

// Animation Settings
export const ANIMATION = {
  LERP_SPEED: 0.04, // Smooth transition speed
  ROTATION_SPEED: 0.1,
};