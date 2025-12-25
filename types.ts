import { Vector3, Color } from 'three';

export enum AppState {
  INTRO = 'INTRO',
  IMMERSIVE = 'IMMERSIVE',
  GESTURE = 'GESTURE'
}

export enum TreeMode {
  TREE = 'TREE',
  EXPLODE = 'EXPLODE'
}

export interface ParticleData {
  id: number;
  type: 'leaf' | 'decor' | 'ribbon';
  treePos: Vector3;
  explodePos: Vector3;
  scale: number;
  rotationSpeed: Vector3;
  color: Color;
}

export interface HandLandmarkResult {
  landmarks: Array<Array<{ x: number; y: number; z: number }>>;
}

export interface GestureState {
  isHandDetected: boolean;
  gesture: 'NONE' | 'FIST' | 'OPEN_PALM' | 'PINCH';
  handPosition: { x: number; y: number };
}

export interface Wish {
  id: number;
  text: string;
  startPos: Vector3;
}