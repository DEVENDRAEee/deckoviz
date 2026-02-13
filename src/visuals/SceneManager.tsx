import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { SpinMode } from './modes/SpinMode';
import { YogaMode } from './modes/YogaMode';
import { HIITMode } from './modes/HIITMode';

type VisualMode = 'spin' | 'yoga' | 'hiit';

interface SceneManagerProps {
    mode: VisualMode;
}

// Ensure camera is reset or adjusted when mode changes if needed
const CameraAdjuster = ({ mode }: { mode: VisualMode }) => {
    const { camera } = useThree();
    useEffect(() => {
        // Reset camera position for consistency if modes messed with it
        camera.position.set(0, 0, 10);
        camera.lookAt(0, 0, 0);
    }, [mode, camera]);
    return null;
}

export const SceneManager: React.FC<SceneManagerProps> = ({ mode }) => {
    return (
        <>
            <CameraAdjuster mode={mode} />
            {mode === 'spin' && <SpinMode />}
            {mode === 'yoga' && <YogaMode />}
            {mode === 'hiit' && <HIITMode />}
        </>
    );
};
