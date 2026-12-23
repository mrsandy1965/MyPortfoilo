import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Choices a visitor makes in Settings. They stay on the visitor's own device.
const usePrefs = create(persist((set) => ({
    theme: 'system',
    mat: 'green',
    running: true,
    speed: 110,
    trackId: 0, // changes when the original line should come back
    customTrack: false,

    setTheme: (theme) => set({ theme }),
    setMat: (mat) => set({ mat }),
    setRunning: (running) => set({ running }),
    setSpeed: (speed) => set({ speed: Math.max(40, Math.min(240, speed)) }),
    setCustomTrack: (customTrack) => set({ customTrack }),
    resetTrack: () => set((state) => ({ trackId: state.trackId + 1, customTrack: false })),
}), {
    name: 'portfolio-prefs',
    partialize: ({ theme, mat, running, speed }) => ({ theme, mat, running, speed }),
}));

export default usePrefs;
