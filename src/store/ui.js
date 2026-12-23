import { useEffect, useRef } from 'react';
import { create } from 'zustand';

// What is open on top of the windows, and messages from the menu bar to the apps.
const useUi = create((set) => ({
    overlay: null, // 'search', 'launchpad' or 'mission'
    look: null, // the project shown by Quick Look, as a slug
    command: null, // { app, name, n }

    starting: null, // the system that is starting up, after the visitor picked it

    startSystem: (starting) => set({ starting, overlay: null, look: null }),
    show: (overlay) => set({ overlay }),
    toggle: (overlay) => set((state) => ({ overlay: state.overlay === overlay ? null : overlay })),
    hide: () => set({ overlay: null }),
    setLook: (look) => set({ look }),
    send: (app, name) => set((state) => ({ command: { app, name, n: (state.command?.n ?? 0) + 1 } })),
}));

// Runs an app's own handler when its menu is used, e.g. useCommand('racer', { restart }).
export const useCommand = (app, handlers) => {
    const latest = useRef(handlers);
    useEffect(() => { latest.current = handlers; });
    useEffect(() => useUi.subscribe(({ command }, before) => {
        if (command !== before.command && command?.app === app) latest.current[command.name]?.();
    }), [app]);
};

export default useUi;
