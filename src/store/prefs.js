import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SPEED, TUNED } from '#lib/robot';

const within = (value, min, max) => Math.max(min, Math.min(max, value));

// Choices a visitor makes. Appearance stays on the visitor's own device; the robot starts fresh on each visit.
const usePrefs = create(persist((set) => ({
    theme: 'system',
    mat: 'hills',
    widgets: true, // the live panels on the desktop
    finderView: 'icons', // or 'list'
    toured: false, // the notifications have been shown
    silent: false, // notifications are switched off
    running: true,
    motionAllowed: false, // set when someone with reduced motion starts the robot on purpose
    speed: SPEED.normal,
    tuning: TUNED,
    track: { id: 'original' }, // or { id: 'drawn', points }
    drawn: null, // the visitor's last line, so they can come back to it
    obstacle: null, // { x, y }

    setTheme: (theme) => set({ theme }),
    setMat: (mat) => set({ mat }),
    setWidgets: (widgets) => set({ widgets }),
    setFinderView: (finderView) => set({ finderView }),
    setToured: (toured) => set({ toured }),
    setSilent: (silent) => set({ silent }),
    setRunning: (running) => set({ running, motionAllowed: running }),
    setSpeed: (speed) => set({ speed: within(speed, SPEED.min, SPEED.max) }),
    setTuning: (tuning) => set((state) => ({
        tuning: {
            kp: within(tuning.kp ?? state.tuning.kp, 0, 20),
            kd: within(tuning.kd ?? state.tuning.kd, 0, 1),
        },
    })),
    setTrack: (id) => set((state) => ({ track: id === 'drawn' ? { id, points: state.drawn } : { id }, obstacle: null })),
    drawTrack: (points) => set({ track: { id: 'drawn', points }, drawn: points, obstacle: null }),
    resetTrack: () => set({ track: { id: 'original' }, obstacle: null }),
    setObstacle: (obstacle) => set({ obstacle }),
}), {
    name: 'portfolio-prefs',
    version: 2,
    // Version 1 only knew the plain mats, and green was the one everybody started with.
    migrate: ({ theme, mat } = {}) => ({ theme, mat: mat === 'green' ? 'hills' : mat }),
    partialize: ({ theme, mat, widgets, finderView, toured, silent }) => ({ theme, mat, widgets, finderView, toured, silent }),
}));

export default usePrefs;
