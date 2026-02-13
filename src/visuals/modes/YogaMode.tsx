import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioController } from '../../audio/AudioController';

export const YogaMode = () => {
    const particlesRef = useRef<THREE.Group>(null);
    const particleCount = 50;

    const particles = useMemo(() => {
        return new Array(particleCount).fill(0).map(() => ({
            position: [
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 10
            ],
            speed: Math.random() * 0.2
        }));
    }, []);

    useFrame((state) => {
        if (!particlesRef.current) return;

        const stats = audioController.getStats();
        const time = state.clock.getElapsedTime();

        // Rotate the whole system slowly
        particlesRef.current.rotation.y = Math.sin(time * 0.1) * 0.2;

        particlesRef.current.children.forEach((child, i) => {
            // Gentle floating
            child.position.y += Math.sin(time + i) * 0.01;

            // React to mid frequencies (swell)
            const targetScale = 1 + stats.mid * 2;
            child.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.05);
        });
    });

    return (
        <group>
            <ambientLight intensity={0.2} />
            <pointLight position={[10, 10, 10]} intensity={1} color="#ffaa88" />
            <fog attach="fog" args={['#201020', 5, 25]} />

            <group ref={particlesRef}>
                {particles.map((data, i) => (
                    <mesh key={i} position={new THREE.Vector3(...data.position)}>
                        <sphereGeometry args={[0.3, 16, 16]} />
                        <meshStandardMaterial
                            color="#aaccff"
                            transparent
                            opacity={0.6}
                            roughness={0.2}
                            metalness={0.8}
                        />
                    </mesh>
                ))}
            </group>
        </group>
    );
};
