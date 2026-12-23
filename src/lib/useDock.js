import useDockApps from './useDockApps';
import useWindowStore, { frontWindow } from '#store/window';
import { apps } from '#constants';

// What stands in the dock or taskbar, and what a press on it does.
const useDock = () => {
    const { windows, openWindow, focusWindow } = useWindowStore();
    const pinned = useDockApps();
    const front = frontWindow(windows);
    const items = [...pinned, ...apps.filter((app) => windows[app.id]?.open && !pinned.includes(app))]
        .map(({ id, title, last }) => ({ id, title, last, open: !!windows[id]?.open, front: id === front }));
    const press = (id) => {
        const win = windows[id];
        if (win?.open && !win.minimized && front !== id) focusWindow(id);
        else openWindow(id);
    };
    return { items, press, anyOpen: items.some(({ open }) => open) };
};

export default useDock;
