import { useState, useEffect, useRef, useCallback } from "react";
import { Volume2, VolumeX, Music, Pause } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMusicStore } from "@/stores/musicStore";

export default function MusicPlayer() {
  const { isPlaying, isMuted, volume, togglePlay, toggleMute, setVolume, audio } = useMusicStore();
  const [showTooltip, setShowTooltip] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const rafRef = useRef<number>(0);
  const [progress, setProgress] = useState(0);

  // Setup audio analyser
  useEffect(() => {
    if (!isPlaying || !audio) return;

    try {
      if (!audioCtxRef.current) {
        const ctx = new AudioContext();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.8;

        const source = ctx.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(ctx.destination);

        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        sourceRef.current = source;
      }
    } catch {
      // AudioContext may already be created
    }
  }, [isPlaying, audio]);

  // Draw circular spectrum
  const drawSpectrum = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      const size = 80;
      canvas.width = size * 2;
      canvas.height = size * 2;
      const cx = size;
      const cy = size;
      const innerR = 22;
      const maxBarH = 14;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw frequency bars in a circle
      const bars = Math.min(bufferLength, 24);
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
        const amplitude = dataArray[i] / 255;
        const barH = amplitude * maxBarH + 1;

        const x1 = cx + Math.cos(angle) * innerR;
        const y1 = cy + Math.sin(angle) * innerR;
        const x2 = cx + Math.cos(angle) * (innerR + barH);
        const y2 = cy + Math.sin(angle) * (innerR + barH);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = `rgba(212, 168, 83, ${0.3 + amplitude * 0.5})`;
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // Subtle glow ring
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(212, 168, 83, 0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    draw();
  }, []);

  useEffect(() => {
    if (isPlaying) {
      drawSpectrum();
    } else {
      cancelAnimationFrame(rafRef.current);
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, drawSpectrum]);

  // Track progress
  useEffect(() => {
    if (!audio || !isPlaying) return;
    const update = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    audio.addEventListener("timeupdate", update);
    return () => audio.removeEventListener("timeupdate", update);
  }, [audio, isPlaying]);

  const handleTogglePlay = () => {
    togglePlay();
    setShowTooltip(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      {/* Track name */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex items-center gap-3 bg-ink-dark/80 backdrop-blur-md
                       rounded-full px-3 py-2 border border-gold/[0.08]"
          >
            <button
              onClick={toggleMute}
              className="text-slate/50 hover:text-paper/70 transition-colors"
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 h-1 appearance-none bg-crimson rounded-full cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5
                         [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full
                         [&::-webkit-slider-thumb]:bg-gold/60 [&::-webkit-slider-thumb]:cursor-pointer"
            />
            <span className="text-gold/40 text-[10px] tracking-wider font-serif whitespace-nowrap">
              古风雅韵
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        {/* Spectrum canvas */}
        {isPlaying && (
          <canvas
            ref={canvasRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                       w-[80px] h-[80px] pointer-events-none"
          />
        )}

        {/* Progress ring */}
        {isPlaying && (
          <svg
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 -rotate-90"
            viewBox="0 0 40 40"
          >
            <circle cx="20" cy="20" r="18" fill="none" stroke="rgba(212,168,83,0.08)" strokeWidth="1" />
            <circle
              cx="20" cy="20" r="18" fill="none"
              stroke="rgba(212,168,83,0.3)" strokeWidth="1"
              strokeDasharray={`${progress * 1.13} 113`}
              strokeLinecap="round"
            />
          </svg>
        )}

        <button
          onClick={handleTogglePlay}
          className={`relative w-10 h-10 rounded-full flex items-center justify-center
                     transition-all duration-300 border
                     ${isPlaying
                       ? "bg-gold/10 border-gold/25 text-gold/70 shadow-[0_0_15px_rgba(212,168,83,0.15)]"
                       : "bg-ink-dark/80 border-gold/[0.08] text-slate/40 hover:text-paper/60 backdrop-blur-md"
                     }`}
        >
          {isPlaying ? <Pause size={16} /> : <Music size={16} />}
        </button>

        <AnimatePresence>
          {showTooltip && !isPlaying && (
            <motion.div
              initial={{ opacity: 0, y: 5, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.9 }}
              className="absolute bottom-full right-0 mb-2 px-3 py-1.5 rounded-lg
                         bg-crimson-dark/90 backdrop-blur-md border border-gold/[0.08]
                         text-paper/60 text-xs whitespace-nowrap tracking-wider"
            >
              点击播放古风音乐
              <div className="absolute top-full right-4 w-0 h-0
                              border-l-4 border-r-4 border-t-4 border-transparent border-t-crimson-dark/90" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
