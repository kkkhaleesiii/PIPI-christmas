import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, CubicBezierCurve3, Group } from 'three';
import { Trail, Sparkles, PointMaterial } from '@react-three/drei';
import { Wish } from '../types';
import { DIMENSIONS } from '../constants';

interface WishSystemProps {
  wishes: Wish[];
  onImpact: (id: number) => void;
}

const FlyingWish: React.FC<{ wish: Wish; onComplete: () => void }> = ({ wish, onComplete }) => {
  const groupRef = useRef<Group>(null);
  const [progress, setProgress] = useState(0);

  // Calculate curve
  const curve = useMemo(() => {
    const end = new Vector3(0, DIMENSIONS.TREE_HEIGHT / 2 + 1, 0);
    
    // Control points for an elegant arc (approx 45 degrees upward)
    const midX = wish.startPos.x * 0.5;
    const midZ = wish.startPos.z * 0.5;
    const control1 = new Vector3(wish.startPos.x, wish.startPos.y + 10, wish.startPos.z);
    const control2 = new Vector3(midX, DIMENSIONS.TREE_HEIGHT + 5, midZ);

    return new CubicBezierCurve3(wish.startPos, control1, control2, end);
  }, [wish.startPos]);

  useFrame((state, delta) => {
    // Flight duration approx 3 seconds
    const speed = delta * 0.33;
    
    if (progress < 1) {
      const nextProgress = Math.min(progress + speed, 1);
      setProgress(nextProgress);
      
      // Easing function for cinematic feel (Quintic InOut)
      const t = nextProgress < 0.5 
        ? 16 * nextProgress * nextProgress * nextProgress * nextProgress * nextProgress 
        : 1 - Math.pow(-2 * nextProgress + 2, 5) / 2;

      const pos = curve.getPoint(t);
      if (groupRef.current) {
        groupRef.current.position.copy(pos);
      }

      if (nextProgress >= 1) {
        onComplete();
      }
    }
  });

  return (
    <group ref={groupRef} position={wish.startPos}>
      {/* Trail Effect */}
      <Trail width={1.5} length={8} color="#FF7F50" attenuation={(t) => t * t}>
         {/* The Magic Ball Core */}
        <mesh>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color="#FF0000" toneMapped={false} />
        </mesh>
      </Trail>

      {/* Glow Halo */}
      <mesh>
        <sphereGeometry args={[0.6, 16, 16]} />
        <meshBasicMaterial color="#FF7F50" transparent opacity={0.4} toneMapped={false} />
      </mesh>

      {/* Additive Sparkles Cluster */}
      <Sparkles 
        count={30} 
        scale={1.5} 
        size={4} 
        speed={0.4} 
        opacity={0.8} 
        color="#FFFFFF" 
        noise={1}
      />
      
      {/* Star Shape particles for "Star Cluster" feel */}
      <points>
        <bufferGeometry>
            <bufferAttribute
                attach="attributes-position"
                count={1}
                array={new Float32Array([0,0,0])}
                itemSize={3}
            />
        </bufferGeometry>
        <PointMaterial 
            transparent 
            color="#FF7F50" 
            size={20} 
            sizeAttenuation={false} 
            depthWrite={false} 
        />
      </points>
    </group>
  );
};

const ImpactBurst: React.FC<{ position: Vector3, onFinish: () => void }> = ({ position, onFinish }) => {
    const groupRef = useRef<Group>(null);
    const [time, setTime] = useState(0);

    useFrame((_, delta) => {
        setTime(prev => prev + delta);
        if (time > 1.0) onFinish();
        
        if (groupRef.current) {
            groupRef.current.scale.setScalar(1 + time * 5);
            // Fade out
            const opacity = 1 - time;
            groupRef.current.children.forEach((child: any) => {
                 if (child.material) child.material.opacity = opacity;
            });
        }
    });

    if (time > 1) return null;

    return (
        <group position={position} ref={groupRef}>
             <Sparkles count={50} scale={5} size={10} speed={2} color="#FFD700" />
             <mesh>
                 <sphereGeometry args={[0.5, 16, 16]} />
                 <meshBasicMaterial color="#FFFFFF" transparent opacity={1} toneMapped={false} />
             </mesh>
        </group>
    )
}

const WishSystem: React.FC<WishSystemProps> = ({ wishes, onImpact }) => {
    // Separate impact visual state
    const [bursts, setBursts] = useState<{id: number, pos: Vector3}[]>([]);

    const handleComplete = (id: number) => {
        onImpact(id); // Tell parent to remove wish and boost tree brightness
        setBursts(prev => [...prev, { id: Math.random(), pos: new Vector3(0, DIMENSIONS.TREE_HEIGHT/2 + 1, 0) }]);
    };

    return (
        <group>
            {wishes.map(wish => (
                <FlyingWish 
                    key={wish.id} 
                    wish={wish} 
                    onComplete={() => handleComplete(wish.id)} 
                />
            ))}
            
            {bursts.map(burst => (
                <ImpactBurst 
                    key={burst.id} 
                    position={burst.pos} 
                    onFinish={() => setBursts(prev => prev.filter(b => b.id !== burst.id))}
                />
            ))}
        </group>
    );
};

export default WishSystem;