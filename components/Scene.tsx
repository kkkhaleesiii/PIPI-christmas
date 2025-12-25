import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, PerspectiveCamera, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { generateParticles } from '../services/mathUtils';
import { COUNTS, DIMENSIONS, COLORS } from '../constants';
import ChristmasTree from './ChristmasTree';
import Star from './Star';
import WishSystem from './WishSystem';
import { TreeMode, Wish } from '../types';
import * as THREE from 'three';

interface SceneProps {
  mode: TreeMode;
  rotationOffset: number;
  wishes: Wish[];
  removeWish: (id: number) => void;
}

const Scene: React.FC<SceneProps> = ({ mode, rotationOffset, wishes, removeWish }) => {
  // Generate particles once
  const particles = useMemo(() => {
    return generateParticles(COUNTS.LEAVES, COUNTS.DECOR, COUNTS.RIBBON);
  }, []);

  const [brightnessBoost, setBrightnessBoost] = useState(0);

  // Manage brightness decay
  useFrame((_, delta) => {
    if (brightnessBoost > 0) {
      setBrightnessBoost(prev => Math.max(0, prev - delta * 1.5)); // Decay over approx 1s
    }
  });

  const handleImpact = (id: number) => {
    removeWish(id);
    setBrightnessBoost(1.0); // Max brightness
  };

  const groupRef = useRef<THREE.Group>(null);

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 5, 30]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        minDistance={10} 
        maxDistance={50}
        autoRotate={false} 
      />

      {/* Lighting */}
      <Environment preset="city" environmentIntensity={0.5} />
      <ambientLight intensity={0.2} color="#001100" />
      
      {/* Cinematic Spotlights */}
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={200} 
        color="#ffffff" 
        castShadow 
      />
      
      {/* Rim Light (Pink/Purple) */}
      <spotLight 
        position={[-15, 5, -10]} 
        angle={0.5} 
        penumbra={1} 
        intensity={500} 
        color={COLORS.SPOTLIGHT_PINK} 
      />

      {/* Bottom Uplight */}
      <pointLight position={[0, -DIMENSIONS.TREE_HEIGHT/2, 5]} intensity={50} color={COLORS.GOLD_DECOR} distance={15} />

      <group position={[0, -2, 0]} ref={groupRef}>
        <ChristmasTree 
            particles={particles} 
            mode={mode} 
            rotationOffset={rotationOffset}
            brightnessBoost={brightnessBoost}
        />
        <Star mode={mode} rotationOffset={rotationOffset} brightnessBoost={brightnessBoost} />
        
        {/* Wish Projectiles */}
        <WishSystem wishes={wishes} onImpact={handleImpact} />
      </group>

      <ContactShadows 
        opacity={0.6} 
        scale={40} 
        blur={2} 
        far={10} 
        resolution={256} 
        color="#000000" 
        position={[0, -DIMENSIONS.TREE_HEIGHT/2 - 2, 0]}
      />

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={1.2} 
          mipmapBlur 
          intensity={1.5 + brightnessBoost} // Bloom intensifies with boost
          radius={0.6} 
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
};

export default Scene;