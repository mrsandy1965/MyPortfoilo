import { useRef } from 'react';
import AppIcon from './AppIcon';
import useDockApps from '#lib/useDockApps';
import useWindowStore, { frontWindow } from '#store/window';
import { apps } from '#constants';

const REACH = 120;

const Dock = () => {
    const ref = useRef(null);
    const windows = useWindowStore((s) => s.windows);
    const { openWindow, focusWindow } = useWindowStore();
    const pinned = useDockApps();
    const extra = apps.filter((app) => windows[app.id]?.open && !pinned.includes(app));
    const front = frontWindow(windows);

    // Icons near the pointer grow and push their neighbours aside.
    const grow = (e) => {
        if (e.pointerType !== 'mouse') return;
        ref.current.querySelectorAll('.dock-item').forEach((item) => {
            const { left, width } = item.getBoundingClientRect();
            const near = Math.max(0, 1 - Math.abs(e.clientX - (left + width / 2)) / REACH);
            item.style.setProperty('--grow', (Math.sin((near * Math.PI) / 2) ** 2).toFixed(3));
        });
    };
    const settle = () => ref.current.querySelectorAll('.dock-item').forEach((item) => item.style.setProperty('--grow', 0));

    const press = (id) => {
        const win = windows[id];
        if (win?.open && !win.minimized && front !== id) focusWindow(id);
        else openWindow(id);
    };

    return (
        <nav className="dock" aria-label="Apps" ref={ref} onPointerMove={grow} onPointerLeave={settle}>
            {[...pinned, ...extra].map(({ id, title }) => (
                <button key={id} type="button" className="dock-item" data-dock={id} data-open={!!windows[id]?.open} onClick={() => press(id)}>
                    <AppIcon id={id} />
                    <span className="dock-label">{title}</span>
                </button>
            ))}
        </nav>
    );
};

export default Dock;
