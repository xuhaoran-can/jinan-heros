import { useState } from "react";
import { Volume2, VolumeX, Music } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMusicStore } from "@/stores/musicStore";

export default function MusicPlayer() {
  const { isPlaying, isMuted, volume, togglePlay, toggleMute, setVolume } = useMusicStore();
  const [showTooltip, setShowTooltip] = useState(true);

  const handleTogglePlay = () => {
    togglePlay();
    setShowTooltip(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex items-center gap-2 bg-ink-dark/80 backdrop-blur-md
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
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        <button
          onClick={handleTogglePlay}
          className={`w-10 h-10 rounded-full flex items-center justify-center
                     transition-all duration-300 border
                     ${isPlaying
                       ? "bg-gold/10 border-gold/25 text-gold/70 shadow-[0_0_15px_rgba(212,168,83,0.15)]"
                       : "bg-ink-dark/80 border-gold/[0.08] text-slate/40 hover:text-paper/60 backdrop-blur-md"
                     }`}
        >
          <Music size={16} className={isPlaying ? "animate-pulse" : ""} />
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
