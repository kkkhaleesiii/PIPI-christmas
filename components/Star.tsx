import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { Group, Shape } from 'three';
import { DIMENSIONS } from '../constants';
import { TreeMode } from '../types';

interface StarProps {
  mode: TreeMode;
  rotationOffset: number;
  brightnessBoost: number;
}

const Star: React.FC<StarProps> = ({ mode, rotationOffset, brightnessBoost }) => {
  const groupRef = useRef<Group>(null);
  const targetY = DIMENSIONS.TREE_HEIGHT / 2 + 1.2; // Adjusted height for the new star
  const currentY = useRef(targetY);

  const starShape = useMemo(() => {
    const shape = new Shape();
    const outerRadius = 1.5;
    const innerRadius = 0.6; // Creates a sharp, classic star look
    const numPoints = 5;

    for (let i = 0; i < numPoints * 2; i++) {
      const angle = (i * Math.PI) / numPoints + Math.PI / 2; // Start at 12 o'clock
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  const extrudeSettings = useMemo(() => ({
    depth: 0.4,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 4
  }), []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      const time = state.clock.getElapsedTime();
      
      // Continuous slow rotation synced with ChristmasTree logic
      // Tree logic: time * 0.1 + rotationOffset
      groupRef.current.rotation.y = time * 0.1 + rotationOffset;
      
      // Floating animation
      const floatY = Math.sin(time * 1.5) * 0.2;

      // Position transition logic
      const target = mode === 'TREE' ? targetY : targetY + 20;
      currentY.current += (target - currentY.current) * delta * 2;
      
      groupRef.current.position.set(0, currentY.current + floatY, 0);
    }
  });

  return (
    <group ref={groupRef}>
      {/* 3D Extruded Star */}
      <mesh position={[0, 0, -0.2]}> {/* Offset to center extrusion approx */}
        <extrudeGeometry args={[starShape, extrudeSettings]} />
        <meshStandardMaterial 
          color="#FFD700" 
          emissive="#FFD700" 
          emissiveIntensity={2.5 + brightnessBoost * 10} // Explodes with light
          roughness={0.1}
          metalness={1}
          toneMapped={false}
        />
      </mesh>

      {/* Inner Light Core for bloom center */}
      <mesh position={[0, 0, 0]}>
        <circleGeometry args={[0.5, 32]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8 + brightnessBoost} />
      </mesh>

      {/* Particle Effects */}
      <Sparkles 
        count={100} 
        scale={5 + brightnessBoost * 5} 
        size={5 + brightnessBoost * 10} 
        speed={0.4 + brightnessBoost} 
        opacity={1} 
        color="#FFFFE0"
      />
      
      {/* Outer Glow Halo */}
      <mesh>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color="#FFD700" transparent opacity={0.15 + brightnessBoost * 0.5} depthWrite={false} />
      </mesh>
    </group>
  );
};

export default Star;