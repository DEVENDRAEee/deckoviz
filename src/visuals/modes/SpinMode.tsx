import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioController } from '../../audio/AudioController';

export const SpinMode = () => {
    const tunnelRef = useRef<THREE.Group>(null);
    const count = 40;
    const radius = 5;

    // Create rings of objects
    const items = useMemo(() => {
        const temp = [];
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            temp.push({ position: [x, y, 0], rotation: [0, 0, angle] });
        }
        return temp;
    }, []);

    useFrame((_state, delta) => {
        if (!tunnelRef.current) return;

        const stats = audioController.getStats();

        // Rotate the entire tunnel based on energy
        tunnelRef.current.rotation.z += delta * (0.5 + stats.energy);

        // Pulse effect on bass
        const scale = 1 + stats.bass * 0.5;
        tunnelRef.current.scale.setScalar(scale);

        // Move camera through tunnel effect (simulated by moving tunnel)
        tunnelRef.current.position.z += delta * (10 + stats.energy * 20);
        if (tunnelRef.current.position.z > 20) {
            tunnelRef.current.position.z = -50;
        }
    });

    return (
        <group ref={tunnelRef} position={[0, 0, -20]}>
            {items.map((item, i) => (
                <mesh key={i} position={new THREE.Vector3(...item.position)} rotation={new THREE.Euler(...item.rotation)}>
                    <boxGeometry args={[0.5, 0.2, 8]} />
                    <meshStandardMaterial color="#00ffcc" emissive="#00ffcc" emissiveIntensity={0.5} />
                </mesh>
            ))}
            {/* Inner Ring */}
            {items.map((item, i) => (
                <mesh key={`inner-${i}`} position={new THREE.Vector3(item.position[0] * 0.5, item.position[1] * 0.5, -5)} rotation={new THREE.Euler(...item.rotation)}>
                    <boxGeometry args={[0.2, 0.1, 8]} />
                    <meshStandardMaterial color="#ff00ff" emissive="#ff00ff" emissiveIntensity={0.5} />
                </mesh>
            ))}
        </group>
    );
};
