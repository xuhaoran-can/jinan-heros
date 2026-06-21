import { create } from "zustand";

interface MusicState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  audio: HTMLAudioElement | null;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (v: number) => void;
}

export const useMusicStore = create<MusicState>((set, get) => ({
  isPlaying: false,
  isMuted: false,
  volume: 0.3,
  audio: null,

  togglePlay: () => {
    let { audio, volume } = get();
    if (!audio) {
      audio = new Audio("/bgm.mp4");
      audio.loop = true;
      audio.volume = volume;
      set({ audio });
    }

    const { isPlaying } = get();
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
    set({ isPlaying: !isPlaying });
  },

  toggleMute: () => {
    const { isMuted, volume, audio } = get();
    const newMuted = !isMuted;
    if (audio) audio.volume = newMuted ? 0 : volume;
    set({ isMuted: newMuted });
  },

  setVolume: (v: number) => {
    const { isMuted, audio } = get();
    if (audio && !isMuted) audio.volume = v;
    set({ volume: v });
  },
}));
