import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const KEPT = ['theme', 'wallpaper', 'desktopSystem', 'phoneSystem', 'widgets', 'finderView', 'toured', 'silent'];

// Choices a visitor makes. They stay on the visitor's own device.
const usePrefs = create(persist((set) => ({
    theme: 'system',
    wallpaper: 'auto', // the system's own picture, or one from lib/systems.js
    desktopSystem: 'auto', // the visitor's own system, or one they picked
    phoneSystem: 'auto',
    widgets: true, // the live panels on the desktop
    finderView: 'icons', // or 'list'
    toured: false, // the notifications have been shown
    silent: false, // notifications are switched off

    setTheme: (theme) => set({ theme }),
    setWallpaper: (wallpaper) => set({ wallpaper }),
    setSystem: (id, phone) => set(phone ? { phoneSystem: id } : { desktopSystem: id }),
    setWidgets: (widgets) => set({ widgets }),
    setFinderView: (finderView) => set({ finderView }),
    setToured: (toured) => set({ toured }),
    setSilent: (silent) => set({ silent }),
}), {
    name: 'portfolio-prefs',
    version: 3,
    migrate: ({ theme = 'system' } = {}) => ({ theme }), // earlier versions had other wallpapers
    partialize: (state) => Object.fromEntries(KEPT.map((key) => [key, state[key]])),
}));

export default usePrefs;
