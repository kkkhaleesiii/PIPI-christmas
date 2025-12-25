import React, { useEffect, useRef, useState } from 'react';

// Using a royalty-free Christmas-like ambient loop URL. 
// In a real prod environment, this would be a local file.
const MUSIC_URL = "https://cdn.pixabay.com/download/audio/2022/11/22/audio_febc508520.mp3?filename=christmas-magic-127537.mp3";

const AudioPlayer: React.FC<{ play: boolean }> = ({ play }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.volume = 0.4;
        audioRef.current.loop = true;
    }
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;
    if (play) {
        audioRef.current.play().catch(e => console.log("Audio autoplay blocked:", e));
    } else {
        audioRef.current.pause();
    }
  }, [play]);

  const toggleMute = () => {
    if(audioRef.current) {
        audioRef.current.muted = !audioRef.current.muted;
        setIsMuted(!isMuted);
    }
  };

  if (!play) return null;

  return (
    <div className="fixed top-4 right-4 z-50">
        <button 
            onClick={toggleMute}
            className="text-white/50 hover:text-white/90 transition-colors uppercase text-xs tracking-widest border border-white/20 px-3 py-1 rounded-full backdrop-blur-sm"
        >
            {isMuted ? 'UNMUTE' : 'MUTE SOUND'}
        </button>
        <audio ref={audioRef} src={MUSIC_URL} />
    </div>
  );
};

export default AudioPlayer;