import { create } from 'zustand';

// The notifications double as a tour. On a first visit they appear by themselves, one at a time;
// from the menu bar the visitor goes through them at their own pace.
const useNotices = create((set) => ({
    at: 0, // which one is next
    guided: false,
    start: () => set({ at: 0, guided: true }),
    next: () => set((state) => ({ at: state.at + 1 })),
    end: () => set({ guided: false, at: Infinity }),
}));

export default useNotices;
