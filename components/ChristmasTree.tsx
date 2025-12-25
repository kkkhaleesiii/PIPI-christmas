import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D, Vector3, MeshStandardMaterial } from 'three';
import { ParticleData, TreeMode } from '../types';
import { ANIMATION, COUNTS } from '../constants';

interface ChristmasTreeProps {
  particles: ParticleData[];
  mode: TreeMode;
  rotationOffset: number;
  brightnessBoost: number; // 0 to 1
}

const dummy = new Object3D();

const ChristmasTree: React.FC<ChristmasTreeProps> = ({ particles, mode, rotationOffset, brightnessBoost }) => {
  const leavesRef = useRef<InstancedMesh>(null);
  const decorRef = useRef<InstancedMesh>(null);
  const ribbonRef = useRef<InstancedMesh>(null);

  // Group particles by type for separate InstancedMeshes
  const { leaves, decors, ribbons } = useMemo(() => {
    return {
      leaves: particles.filter(p => p.type === 'leaf'),
      decors: particles.filter(p => p.type === 'decor'),
      ribbons: particles.filter(p => p.type === 'ribbon'),
    };
  }, [particles]);

  useLayoutEffect(() => {
    // Initial color setting
    if (leavesRef.current) {
      leaves.forEach((p, i) => leavesRef.current!.setColorAt(i, p.color));
      leavesRef.current.instanceColor!.needsUpdate = true;
    }
    if (decorRef.current) {
      decors.forEach((p, i) => decorRef.current!.setColorAt(i, p.color));
      decorRef.current.instanceColor!.needsUpdate = true;
    }
    if (ribbonRef.current) {
      ribbons.forEach((p, i) => ribbonRef.current!.setColorAt(i, p.color));
      ribbonRef.current.instanceColor!.needsUpdate = true;
    }
  }, [leaves, decors, ribbons]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const lerpFactor = ANIMATION.LERP_SPEED; // Linear interpolation speed

    // Update Leaves
    if (leavesRef.current) {
      leaves.forEach((particle, i) => {
        const target = mode === TreeMode.TREE ? particle.treePos : particle.explodePos;
        
        leavesRef.current!.getMatrixAt(i, dummy.matrix);
        dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
        
        // Lerp Position
        dummy.position.lerp(target, lerpFactor);
        
        // Rotate individual particle
        dummy.rotation.x += particle.rotationSpeed.x;
        dummy.rotation.y += particle.rotationSpeed.y;
        
        // Apply Scale
        dummy.scale.setScalar(particle.scale);
        
        dummy.updateMatrix();
        leavesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      leavesRef.current.instanceMatrix.needsUpdate = true;
      // Global Rotation of the group
      leavesRef.current.rotation.y = time * 0.1 + rotationOffset;
    }

    // Update Decor
    if (decorRef.current) {
      decors.forEach((particle, i) => {
        const target = mode === TreeMode.TREE ? particle.treePos : particle.explodePos;
        
        decorRef.current!.getMatrixAt(i, dummy.matrix);
        dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
        
        dummy.position.lerp(target, lerpFactor);
        dummy.rotation.x += particle.rotationSpeed.x;
        dummy.rotation.y += particle.rotationSpeed.y;
        dummy.scale.setScalar(particle.scale);
        
        dummy.updateMatrix();
        decorRef.current!.setMatrixAt(i, dummy.matrix);
      });
      decorRef.current.instanceMatrix.needsUpdate = true;
      decorRef.current.rotation.y = time * 0.1 + rotationOffset;
    }

    // Update Ribbon
    if (ribbonRef.current) {
      ribbons.forEach((particle, i) => {
        const target = mode === TreeMode.TREE ? particle.treePos : particle.explodePos;
        
        ribbonRef.current!.getMatrixAt(i, dummy.matrix);
        dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
        
        dummy.position.lerp(target, lerpFactor);
        dummy.rotation.z += particle.rotationSpeed.z * 5; // Spin faster
        dummy.scale.setScalar(particle.scale);
        
        dummy.updateMatrix();
        ribbonRef.current!.setMatrixAt(i, dummy.matrix);
      });
      ribbonRef.current.instanceMatrix.needsUpdate = true;
      ribbonRef.current.rotation.y = time * 0.1 + rotationOffset;
    }
  });

  return (
    <group>
      {/* LEAVES: Octahedrons */}
      <instancedMesh ref={leavesRef} args={[undefined, undefined, leaves.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial 
          roughness={0.2} 
          metalness={0.8} 
          emissive="#004400" 
          emissiveIntensity={0.6 + brightnessBoost * 5} // Significant boost on impact
          toneMapped={false}
        />
      </instancedMesh>

      {/* DECOR: Icosahedrons (more facets = shiner) */}
      <instancedMesh ref={decorRef} args={[undefined, undefined, decors.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial 
          roughness={0.05} 
          metalness={1.0} 
          emissive="#444400"
          emissiveIntensity={1.5 + brightnessBoost * 5}
          toneMapped={false}
        />
      </instancedMesh>

      {/* RIBBON: Tetrahedrons */}
      <instancedMesh ref={ribbonRef} args={[undefined, undefined, ribbons.length]}>
        <tetrahedronGeometry args={[1, 0]} />
        <meshStandardMaterial 
          color="#ffffff" 
          roughness={0.1} 
          metalness={0.9}
          emissive="#ffffff"
          emissiveIntensity={1.0 + brightnessBoost * 10}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
};

export default ChristmasTree;