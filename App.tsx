import React, { useState, useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Vector3 } from 'three';
import { AppState, TreeMode, GestureState, Wish } from './types';
import { COLORS } from './constants';
import Scene from './components/Scene';
import GestureController from './components/GestureController';
import AudioPlayer from './components/AudioPlayer';
import WishInput from './components/WishInput';
import ShareButton from './components/ShareButton';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INTRO);
  const [treeMode, setTreeMode] = useState<TreeMode>(TreeMode.TREE);
  const [gestureRotation, setGestureRotation] = useState(0);
  
  // Hand tracking state for UI cursor
  const [cursorPos, setCursorPos] = useState({ x: 0.5, y: 0.5 });
  const [isHandDetected, setIsHandDetected] = useState(false);

  // Wish State
  const [wishes, setWishes] = useState<Wish[]>([]);
  
  // Refs for Drag Logic
  const prevHandX = useRef<number>(0.5);

  const handleGestureUpdate = useCallback((state: GestureState) => {
    setIsHandDetected(state.isHandDetected);
    
    if (state.isHandDetected) {
        setCursorPos(state.handPosition);

        // 1. Drag Rotation Logic
        const currentX = state.handPosition.x;
        const deltaX = currentX - prevHandX.current;
        
        if (Math.abs(deltaX) < 0.2) {
             const SENSITIVITY = 6.0; 
             if (state.gesture === 'OPEN_PALM') {
                 setGestureRotation(prev => prev - deltaX * SENSITIVITY);
             }
        }
        
        prevHandX.current = currentX;

        // 2. Gesture Mode Switching
        if (state.gesture === 'FIST' || state.gesture === 'PINCH') {
            setTreeMode(TreeMode.TREE);
        } else if (state.gesture === 'OPEN_PALM') {
            setTreeMode(TreeMode.EXPLODE);
        }
    }
  }, []);

  const handleScreenClick = (e: React.MouseEvent) => {
    // Only toggle if not clicking on UI
    if ((e.target as HTMLElement).tagName !== 'INPUT' && (e.target as HTMLElement).tagName !== 'BUTTON') {
       if (appState === AppState.IMMERSIVE) {
          setTreeMode(prev => prev === TreeMode.TREE ? TreeMode.EXPLODE : TreeMode.TREE);
       }
    }
  };

  const enterApp = (mode: AppState) => {
    setAppState(mode);
  };

  const handleSendWish = (text: string) => {
    const isLeft = Math.random() > 0.5;
    const startX = isLeft ? -15 : 15;
    
    const newWish: Wish = {
      id: Date.now(),
      text,
      startPos: new Vector3(startX, -10, 5)
    };
    setWishes(prev => [...prev, newWish]);
  };

  const removeWish = (id: number) => {
    setWishes(prev => prev.filter(w => w.id !== id));
  };

  return (
    <div className="relative w-full h-screen bg-black selection:bg-emerald-500/30 overflow-hidden font-mono text-white">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0" onClick={handleScreenClick}>
        <Canvas dpr={[1, 2]}>
            <Scene 
                mode={treeMode} 
                rotationOffset={gestureRotation} 
                wishes={wishes}
                removeWish={removeWish}
            />
        </Canvas>
      </div>

      {/* Audio Manager */}
      <AudioPlayer play={appState !== AppState.INTRO} />

      {/* Share Feature */}
      <ShareButton />

      {/* Gesture Controller (Hidden unless active) */}
      <GestureController 
        isActive={appState === AppState.GESTURE} 
        onGestureUpdate={handleGestureUpdate} 
      />

      {/* Make a Wish UI (Visible in Immersive/Gesture modes) */}
      {appState !== AppState.INTRO && (
          <WishInput onSend={handleSendWish} />
      )}

      {/* UI Overlay - Intro */}
      {appState === AppState.INTRO && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/40 backdrop-blur-md">
            <h1 className="text-6xl md:text-8xl text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-yellow-600 mb-2 tracking-wide drop-shadow-[0_0_15px_rgba(255,215,0,0.5)] text-center">
                PIPI Christmas
            </h1>
            <p className="text-emerald-400/80 tracking-[0.3em] text-sm mb-12">LUXURY INTERACTIVE EXPERIENCE</p>
            
            <div className="flex gap-6">
                <button 
                    onClick={() => enterApp(AppState.IMMERSIVE)}
                    className="group relative px-8 py-3 border border-white/20 bg-black/50 hover:bg-emerald-900/50 transition-all duration-500 overflow-hidden"
                >
                    <span className="relative z-10 text-white text-xs tracking-widest group-hover:text-emerald-200">ENTER</span>
                    <div className="absolute inset-0 bg-white/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                </button>

                <button 
                    onClick={() => enterApp(AppState.GESTURE)}
                    className="group relative px-8 py-3 border border-emerald-500/30 bg-emerald-900/20 hover:bg-emerald-900/40 transition-all duration-500"
                >
                    <span className="relative z-10 text-emerald-200 text-xs tracking-widest flex items-center gap-2">
                        <span>GESTURE MODE</span>
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                    </span>
                </button>
            </div>
        </div>
      )}

      {/* HUD - Active State */}
      {appState !== AppState.INTRO && (
        <div className="absolute inset-0 z-10 pointer-events-none p-8 flex flex-col justify-between">
            <div className="flex justify-between items-start">
                <div className="text-white/30 text-xl tracking-wider">PIPI 2025</div>
                <div className="flex flex-col items-end gap-1">
                    <div className="text-[10px] text-emerald-500/70 tracking-widest uppercase">
                        Current Status
                    </div>
                    <div className={`text-sm tracking-widest font-bold transition-colors duration-500 ${treeMode === TreeMode.TREE ? 'text-emerald-300' : 'text-yellow-300'}`}>
                        {treeMode}
                    </div>
                </div>
            </div>

            <div className="flex justify-center">
                {appState === AppState.GESTURE && (
                    <div className="flex flex-col items-center gap-2 bg-black/50 backdrop-blur border border-white/10 px-8 py-4 rounded-2xl text-white/80">
                         <div className="text-[10px] uppercase tracking-widest text-emerald-400 mb-1">
                            {isHandDetected ? 'Hand Connected' : 'Search for Hand...'}
                        </div>
                        <div className="flex gap-4 text-[10px] text-white/50">
                            <div className={`flex items-center gap-1 ${treeMode === TreeMode.TREE ? 'text-white' : ''}`}>
                                <div className="w-2 h-2 rounded-full border border-current bg-white/20" />
                                <span>FIST / PINCH: TREE</span>
                            </div>
                            <div className={`flex items-center gap-1 ${treeMode === TreeMode.EXPLODE ? 'text-white' : ''}`}>
                                <div className="w-2 h-2 border border-current" />
                                <span>OPEN: EXPLODE & DRAG</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            {/* Credits / Footer */}
            <div className="flex justify-between items-end text-[10px] text-white/20 tracking-widest">
                <div>REACT THREE FIBER</div>
                <div>TAILWIND CSS</div>
            </div>
        </div>
      )}

      {/* Custom Hand Cursor (Gesture Mode Only) */}
      {appState === AppState.GESTURE && isHandDetected && (
          <div 
            className="absolute z-[100] w-12 h-12 pointer-events-none transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 ease-out"
            style={{ 
                left: `${cursorPos.x * 100}%`, 
                top: `${cursorPos.y * 100}%` 
            }}
          >
             {/* Dynamic Cursor Ring */}
             <div className={`w-full h-full rounded-full border-2 transition-all duration-300 ${
                 treeMode === TreeMode.TREE 
                 ? 'border-emerald-400 scale-75 shadow-[0_0_20px_#10b981]' 
                 : 'border-yellow-400 scale-110 shadow-[0_0_20px_#facc15]'
             }`} />
             
             {/* Center Dot */}
             <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
             
             {/* Label */}
             <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap text-[9px] text-white/80 tracking-widest bg-black/50 px-2 py-0.5 rounded">
                {treeMode}
             </div>
          </div>
      )}

    </div>
  );
};

export default App;