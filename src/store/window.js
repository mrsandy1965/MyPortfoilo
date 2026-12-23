import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { apps } from '#constants';

const BAR = 36;
const DOCK = 92;
const EDGE = 12;

export const workArea = () => ({
    x: 0, y: BAR, w: window.innerWidth, h: window.innerHeight - BAR,
});

// The largest a window gets when it is maximised or snapped: down to the top of the dock.
export const fullArea = () => {
    const view = workArea();
    return { ...view, h: Math.max(280, view.h - DOCK + EDGE) };
};

// Opens each window to the right of the introduction, cascading so none hides another completely.
export const placeWindow = ({ width, height, side }, openCount, view) => {
    const w = Math.min(width, view.w - EDGE * 2);
    const h = Math.min(height, view.h - DOCK - EDGE);
    if (side === 'right') return { x: view.w - w - EDGE, y: view.y + EDGE, w, h };
    const shift = (openCount % 5) * 28;
    const x = Math.min(view.w - w - EDGE, Math.max(EDGE, (view.w - w) * 0.72 + shift));
    const y = Math.min(view.y + view.h - DOCK - h, view.y + EDGE + shift);
    return { x: Math.round(x), y: Math.round(Math.max(view.y, y)), w, h };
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
    setParam: (id, param) => set((state) => {
        if (state.windows[id]) state.windows[id].param = param;
    }),
})));

export const frontWindow = (windows) =>
    Object.entries(windows)
        .filter(([, win]) => win.open && !win.minimized)
        .sort((a, b) => b[1].z - a[1].z)[0]?.[0] ?? null;

export default useWindowStore;
