import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { apps } from '#constants';
import { systemNow } from '#lib/useSystem';

const EDGE = 12;

// The part of the screen the system's bars leave free.
export const workArea = () => {
    const { top = 0, right = 0, bottom = 0, left = 0 } = systemNow().inset ?? {};
    return { x: left, y: top, w: window.innerWidth - left - right, h: Math.max(280, window.innerHeight - top - bottom) };
};

// Opens each window to the right of the introduction, cascading so none hides another completely.
export const placeWindow = ({ width, height }, openCount, view) => {
    const w = Math.min(width, view.w - EDGE * 2);
    const h = Math.min(height, view.h - EDGE * 2);
    const shift = (openCount % 5) * 28;
    const x = view.x + Math.min(view.w - w - EDGE, Math.max(EDGE, (view.w - w) * 0.72 + shift));
    const y = Math.min(view.y + view.h - EDGE - h, view.y + EDGE + shift);
    return { x: Math.round(x), y: Math.round(Math.max(view.y, y)), w, h };
};

// Brings a window back inside the free part of the screen, for instance after a change of system.
export const fit = (rect, view) => {
    const w = Math.min(rect.w, view.w);
    const h = Math.min(rect.h, view.h);
    return {
        x: Math.max(view.x, Math.min(rect.x, view.x + view.w - w)), y: Math.max(view.y, Math.min(rect.y, view.y + view.h - h)), w, h,
    };
};

const useWindowStore = create(immer((set) => ({
    windows: {}, // id -> { open, minimized, maximized, z, rect, param }
    top: 2, // 1 is the shade behind the windows in Mission Control

    openWindow: (id, param) => set((state) => {
        const app = apps.find((a) => a.id === id);
        if (!app) return;
        const win = state.windows[id];
        state.top += 1;
        if (win?.open) {
            win.minimized = false;
            win.z = state.top;
            if (param !== undefined) win.param = param;
            return;
        }
        const count = Object.values(state.windows).filter((w) => w.open).length;
        state.windows[id] = {
            open: true, minimized: false, maximized: false, z: state.top, param: param ?? null,
            rect: win?.rect ?? placeWindow(app, count, workArea()),
        };
    }),
    closeWindow: (id) => set((state) => {
        const win = state.windows[id];
        if (win) Object.assign(win, { open: false, minimized: false, maximized: false, param: null });
    }),
    closeAll: () => set((state) => {
        Object.values(state.windows).forEach((win) => { win.open = false; win.param = null; });
    }),
    minimizeWindow: (id) => set((state) => {
        if (state.windows[id]) state.windows[id].minimized = true;
    }),
    toggleMaximize: (id) => set((state) => {
        const win = state.windows[id];
        if (win) win.maximized = !win.maximized;
    }),
    focusWindow: (id) => set((state) => {
        const win = state.windows[id];
        if (!win || win.z === state.top) return;
        state.top += 1;
        win.z = state.top;
    }),
    setRect: (id, rect) => set((state) => {
        const win = state.windows[id];
        if (win) { win.rect = rect; win.maximized = false; }
    }),
    refit: () => set((state) => {
        const view = workArea();
        Object.values(state.windows).forEach((win) => { win.rect = fit(win.rect, view); });
    }),
    setParam: (id, param) => set((state) => {
        if (state.windows[id]) state.windows[id].param = param;
    }),
})));

export const frontWindow = (windows) =>
    Object.entries(windows)
        .filter(([, win]) => win.open && !win.minimized)
        .sort((a, b) => b[1].z - a[1].z)[0]?.[0] ?? null;

export default useWindowStore;
