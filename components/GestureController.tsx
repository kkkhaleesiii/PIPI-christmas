import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';
import { GestureState } from '../types';

interface GestureControllerProps {
  onGestureUpdate: (state: GestureState) => void;
  isActive: boolean;
}

const GestureController: React.FC<GestureControllerProps> = ({ onGestureUpdate, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number | null>(null);
  
  // Smoothing Refs
  const smoothedPos = useRef({ x: 0.5, y: 0.5 });
  const LERP_FACTOR = 0.15; // Smooths out jitter

  // Initialize MediaPipe
  useEffect(() => {
    if (!isActive) return;

    const initHandLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setLoaded(true);
      } catch (e) {
        console.error("Failed to load MediaPipe:", e);
      }
    };

    initHandLandmarker();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      handLandmarkerRef.current?.close();
    };
  }, [isActive]);

  // Start Video Stream
  useEffect(() => {
    if (!isActive || !loaded || !videoRef.current) return;

    const startWebcam = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
              video: { width: 320, height: 240, frameRate: 30 } 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.addEventListener('loadeddata', predictWebcam);
            }
        } catch (err) {
            console.error("Error accessing webcam:", err);
        }
    };

    startWebcam();

    return () => {
        // Stop stream tracks
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [isActive, loaded]);

  const predictWebcam = () => {
    if (!handLandmarkerRef.current || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set dimensions
    if (video.videoWidth > 0 && video.videoHeight > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
    }

    const startTimeMs = performance.now();
    const results = handLandmarkerRef.current.detectForVideo(video, startTimeMs);

    // Draw and Analyze
    if (ctx) {
        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Mirror the drawing context to match mirrored video
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);

        if (results.landmarks && results.landmarks.length > 0) {
            const landmarks = results.landmarks[0];
            const drawingUtils = new DrawingUtils(ctx);
            
            // Draw skeleton
            drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
                color: "#10B981", // Emerald 500
                lineWidth: 2
            });
            drawingUtils.drawLandmarks(landmarks, { color: "#FCD34D", lineWidth: 1, radius: 2 }); // Yellow 300

            // 1. Get Palm Center (approximate using wrist 0 and middle finger base 9)
            // Mirror logic: The X coordinate from MediaPipe is normalized [0,1].
            // In mirrored view (UI), X=0 is left, X=1 is right.
            // But MediaPipe detects based on video frame.
            // If we mirror the video CSS, we visually flip. 
            // We need to return coordinates that map naturally to screen.
            // Hand at right side of user body -> appears on right side of screen (mirrored) -> x should be ~1.
            const rawX = (landmarks[0].x + landmarks[9].x) / 2;
            const rawY = (landmarks[0].y + landmarks[9].y) / 2;
            
            // Smoothening (Lerp)
            smoothedPos.current.x += (rawX - smoothedPos.current.x) * LERP_FACTOR;
            smoothedPos.current.y += (rawY - smoothedPos.current.y) * LERP_FACTOR;

            // 2. Gesture Logic
            const wrist = landmarks[0];
            const thumbTip = landmarks[4];
            const indexTip = landmarks[8];
            const tips = [8, 12, 16, 20].map(i => landmarks[i]);

            // DISTANCE UTILS
            const getDist = (p1: {x:number, y:number}, p2: {x:number, y:number}) => 
                Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));

            // A. PINCH: Thumb tip close to Index tip
            const pinchDist = getDist(thumbTip, indexTip);
            // Increased threshold slightly to make it easier to "grab"
            const isPinch = pinchDist < 0.06;

            // B. FIST: Avg tip dist to wrist
            const avgTipDist = tips.reduce((acc, tip) => acc + getDist(tip, wrist), 0) / tips.length;
            const isFist = avgTipDist < 0.25;

            let gesture: GestureState['gesture'] = 'OPEN_PALM';
            if (isPinch) gesture = 'PINCH';
            else if (isFist) gesture = 'FIST';

            // IMPORTANT: Since we mirror the video via CSS (-scale-x-100), visual left is logic right.
            // MediaPipe x=0 is left of the CAMERA image.
            // If I move right (my right), camera sees me move left (its left). x goes to 0.
            // On screen (mirrored), I move right.
            // So logic X should be 1 - x to match the mirrored visual cursor.
            
            onGestureUpdate({
                isHandDetected: true,
                gesture,
                handPosition: { 
                    x: 1 - smoothedPos.current.x, 
                    y: smoothedPos.current.y 
                } 
            });
        } else {
             onGestureUpdate({
                isHandDetected: false,
                gesture: 'NONE',
                handPosition: { x: 0.5, y: 0.5 }
            });
        }
        ctx.restore();
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  if (!isActive) return null;

  return (
    <div className="fixed bottom-6 right-6 w-52 h-40 border border-emerald-500/50 rounded-xl overflow-hidden z-50 bg-black/80 backdrop-blur-md shadow-[0_0_30px_rgba(16,185,129,0.2)]">
      {/* Video is mirrored to act like a mirror */}
      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover -scale-x-100 opacity-60" autoPlay playsInline muted />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />
      
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      <div className="absolute top-0 left-0 bg-black/60 text-emerald-400 text-[9px] px-2 py-1 font-sans tracking-widest border-br rounded-br">
        GESTURE CONTROL
      </div>
    </div>
  );
};

export default GestureController;