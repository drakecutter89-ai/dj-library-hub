import React, { useEffect, useState, useRef } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  Repeat, 
  Shuffle,
  List
} from 'lucide-react';
import { useStore } from '../store';
import { Button } from './ui/Button';

// Mock Waveform visualizer
const Waveform = ({ playing }: { playing: boolean }) => {
  return (
    <div className="flex items-center gap-[2px] h-8 w-full max-w-md opacity-70">
      {Array.from({ length: 60 }).map((_, i) => {
        // Generate a random height, but keeping it aesthetically pleasing
        const height = Math.max(10, Math.min(100, Math.sin(i * 0.2) * 40 + 40 + Math.random() * 30));
        return (
          <div 
            key={i} 
            className={`w-1 rounded-full bg-primary transition-all duration-300 ${playing ? 'animate-pulse' : ''}`}
            style={{ 
              height: `${height}%`,
              opacity: i > 20 && i < 40 ? 1 : 0.5 
            }}
          />
        );
      })}
    </div>
  );
};

export const PlayerBar: React.FC = () => {
  const { currentTrack, isPlaying, togglePlay, playNext, playPrev, volume, setVolume } = useStore();
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Handle Play/Pause and Source Change
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (currentTrack.url) {
      // It's a real imported file
      if (audio.src !== currentTrack.url) {
        audio.src = currentTrack.url;
      }
      
      if (isPlaying) {
        audio.play().catch(e => console.error("Playback failed", e));
      } else {
        audio.pause();
      }
    } else {
      // It's a mock track (no audio file)
      // Just simulate playing state without audio
      audio.pause();
      audio.src = "";
    }
  }, [currentTrack, isPlaying]);

  // Handle Progress (Real Audio vs Simulated)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    // If we have a real URL, progress is handled by onTimeUpdate in the audio tag
    // If it's a mock track, we simulate progress
    if (currentTrack && !currentTrack.url && isPlaying) {
      interval = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            togglePlay();
            return 0;
          }
          return p + (100 / currentTrack.duration); 
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isPlaying, currentTrack, togglePlay]);

  const handleTimeUpdate = () => {
    if (audioRef.current && currentTrack) {
      const duration = audioRef.current.duration || currentTrack.duration;
      const current = audioRef.current.currentTime;
      setProgress((current / duration) * 100);
    }
  };

  const handleEnded = () => {
    playNext();
  };

  if (!currentTrack) {
    return (
      <div className="h-20 bg-surface border-t border-border flex items-center justify-center text-textMuted text-sm">
        Select a track to start playing
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <div className="h-24 bg-surface border-t border-border flex flex-col shadow-2xl z-50">
      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Progress Bar */}
      <div className="w-full h-1 bg-surfaceHighlight cursor-pointer group relative">
        <div 
          className="h-full bg-primary group-hover:bg-primaryHover transition-all relative"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-between px-6">
        
        {/* Track Info */}
        <div className="flex items-center gap-4 w-1/4">
          <div className="w-14 h-14 bg-surfaceHighlight rounded-md overflow-hidden flex items-center justify-center text-textMuted border border-border">
             {/* Fallback art */}
             <span className="text-xs font-bold">{currentTrack.key}</span>
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-semibold text-white truncate">{currentTrack.title}</div>
            <div className="text-xs text-textMuted truncate">{currentTrack.artist}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-1 flex-1">
          <div className="flex items-center gap-6">
            <button className="text-textMuted hover:text-white transition-colors"><Shuffle size={16} /></button>
            <button onClick={playPrev} className="text-text hover:text-primary transition-colors"><SkipBack size={24} fill="currentColor" /></button>
            <button 
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
            </button>
            <button onClick={playNext} className="text-text hover:text-primary transition-colors"><SkipForward size={24} fill="currentColor" /></button>
            <button className="text-textMuted hover:text-white transition-colors"><Repeat size={16} /></button>
          </div>
          
          <div className="w-full flex justify-center mt-1">
             <Waveform playing={isPlaying} />
          </div>
        </div>

        {/* Metadata & Volume */}
        <div className="w-1/4 flex items-center justify-end gap-6">
          <div className="flex flex-col items-end text-xs font-mono text-accent">
            <span>{currentTrack.bpm.toFixed(1)} BPM</span>
            <span>{currentTrack.camelot} / {currentTrack.key}</span>
            {!currentTrack.url && <span className="text-[10px] text-red-400">Preview (No Audio)</span>}
          </div>

          <div className="flex items-center gap-2 group">
            <Volume2 size={18} className="text-textMuted" />
            <div className="w-24 h-1 bg-surfaceHighlight rounded-full overflow-hidden relative cursor-pointer">
              <div 
                className="h-full bg-textMuted group-hover:bg-primary transition-colors" 
                style={{ width: `${volume * 100}%` }}
              />
              {/* Volume Slider Input Overlay */}
               <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};