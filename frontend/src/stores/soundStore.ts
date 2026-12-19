import { create } from "zustand";

interface SoundState {
    isSoundEnabled: boolean;
    setIsSoundEnabled: (isSoundEnabled: boolean) => void;
    volume: number;
    setVolume: (volume: number) => void;
}

export const useSoundStore = create<SoundState>((set) => ({
    isSoundEnabled: true,
    setIsSoundEnabled: (isSoundEnabled) => set({ isSoundEnabled }),
    volume: 100,
    setVolume: (volume) => set({ volume }),
}));
