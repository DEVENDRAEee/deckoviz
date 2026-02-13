import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { SceneManager } from './visuals/SceneManager';
import { audioController } from './audio/AudioController';
import './App.css';

type VisualMode = 'spin' | 'yoga' | 'hiit';

function App() {
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState<VisualMode>('spin');

  const handleStart = async () => {
    try {
      await audioController.initialize();
      setStarted(true);
    } catch (e) {
      console.error("Failed to start audio engine:", e);
      alert("Microphone access is required for visuals.");
    }
  };

  return (
    <div className="app-container">
      {!started ? (
        <div className="start-screen">
          <h1>Deckoviz</h1>
          <p>Music Responsive Visuals</p>
          <button onClick={handleStart} style={{ padding: '1rem 2rem', fontSize: '1.5rem', cursor: 'pointer' }}>
            START LISTENING
          </button>
        </div>
      ) : (
        <>
          <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
            <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
              <SceneManager mode={mode} />
            </Canvas>
          </div>

          <div className="ui-overlay" style={{ position: 'absolute', top: 20, left: 20, display: 'flex', gap: '10px' }}>
            <button className={mode === 'spin' ? 'active' : ''} onClick={() => setMode('spin')}>SPIN</button>
            <button className={mode === 'yoga' ? 'active' : ''} onClick={() => setMode('yoga')}>YOGA</button>
            <button className={mode === 'hiit' ? 'active' : ''} onClick={() => setMode('hiit')}>HIIT</button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
