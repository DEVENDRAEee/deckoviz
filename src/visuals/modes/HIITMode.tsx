import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioController } from '../../audio/AudioController';

export const HIITMode = () => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const lightRef = useRef<THREE.PointLight>(null);
    const count = 100;
    const dummy = new THREE.Object3D();

    useFrame((state) => {
        if (!meshRef.current || !lightRef.current) return;

        const stats = audioController.getStats();
        const time = state.clock.getElapsedTime();

        // Strobe effect
        if (stats.energy > 0.7) {
            lightRef.current.intensity = 2 + Math.random() * 3;
            lightRef.current.color.setHSL(Math.random(), 0.8, 0.5);
        } else {
            lightRef.current.intensity = THREE.MathUtils.lerp(lightRef.current.intensity, 1, 0.1);
            lightRef.current.color.lerp(new THREE.Color('#ff3333'), 0.1);
        }

        // Update instances
        for (let i = 0; i < count; i++) {
            const t = time + i * 0.1;
            const energyFactor = 1 + stats.high * 3;

            // Push them back a bit to avoid clipping
            // z range: -20 to 5.
            dummy.position.set(
                Math.sin(t * 0.5 + i) * 15,
                Math.cos(t * 0.3 + i) * 15,
                Math.sin(t * 0.7) * 10 - 5
            );

            dummy.rotation.x = Math.sin(t * (1 + stats.energy * 5));
            dummy.rotation.y = Math.cos(t * (1 + stats.energy * 5));

            const scale = (Math.sin(t * 3) + 2) * 0.3 * energyFactor;
            dummy.scale.set(scale, scale, scale);

            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <group>
            <ambientLight intensity={0.2} />
            <pointLight ref={lightRef} position={[0, 0, 10]} distance={50} decay={2} />

            <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
                <dodecahedronGeometry args={[1, 0]} />
                <meshStandardMaterial
                    color="#ffffff"
                    roughness={0.1}
                    metalness={0.9}
                    wireframe={true}
                />
            </instancedMesh>
        </group>
    );
};
