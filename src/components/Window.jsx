import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu as MenuIcon, Minus, Plus, Square, X } from 'lucide-react';
import AppIcon from './AppIcon';
import Menu from './Menu';
import MenuStrip from './MenuStrip';
import useDismiss from '#lib/useDismiss';
import useMenus from '#lib/useMenus';
import useUi from '#store/ui';
import useWindowStore, { frontWindow, workArea } from '#store/window';
import { useReducedMotion } from '#lib/useMedia';
import { views } from '#windows';

const MIN = { w: 380, h: 280 };
const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

const dockTarget = (id) => document.querySelector(`[data-dock="${id}"]`) ?? document.querySelector('.dock, .taskbar');

// Where a window lands when it is dragged to an edge of the screen.
const snapZone = (x, y) => {
    const view = workArea();
    if (y <= view.y + 2) return view;
    if (x <= view.x + 4) return { ...view, w: view.w / 2 };
    if (x >= view.x + view.w - 5) return { x: view.x + view.w / 2, y: view.y, w: view.w / 2, h: view.h };
    return null;
};

const resize = (rect, dir, dx, dy) => {
    const next = { ...rect };
    const view = workArea();
    if (dir.includes('e')) next.w = Math.max(MIN.w, rect.w + dx);
    if (dir.includes('s')) next.h = Math.max(MIN.h, rect.h + dy);
    if (dir.includes('w')) { next.w = Math.max(MIN.w, rect.w - dx); next.x = rect.x + rect.w - next.w; }
    if (dir.includes('n')) {
        next.h = Math.max(MIN.h, Math.min(rect.y + rect.h - view.y, rect.h - dy));
        next.y = rect.y + rect.h - next.h;
    }
    return next;
};

const Buttons = ({ title, maximized, order, icons, onClose, onMinimize, onMaximize }) => {
    const all = {
        close: ['light-close', onClose, `Close ${title}`, icons.close],
        min: ['light-min', onMinimize, `Minimise ${title}`, icons.min],
        max: ['light-max', onMaximize, `${maximized ? 'Restore' : 'Maximise'} ${title}`, icons.max],
    };
    return (
        <div className="lights">
            {order.map((id) => {
                const [name, run, label, Icon] = all[id];
                return <button key={id} type="button" className={name} onClick={run} aria-label={label}><Icon /></button>;
            })}
        </div>
    );
};

// On macOS an app's menus are in the menu bar. The other systems keep them in the window.
const OwnMenus = ({ id, joined }) => {
    const menus = useMenus(id).filter((menu) => ['file', 'view', 'extra'].includes(menu.id));
    const ref = useRef(null);
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    useDismiss(ref, open, close);
    if (!joined) return <MenuStrip menus={menus} label="App menus" />;
    return (
        <div className="own-menu" ref={ref}>
            <button type="button" aria-label="Menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><MenuIcon /></button>
            {open && <Menu label="Menu" onClose={close} items={menus.toReversed().flatMap(({ items }, i) => (i ? [null, ...items] : items))} />}
        </div>
    );
};

const FRAMES = {
    macos: { order: ['close', 'min', 'max'], icons: { close: X, min: Minus, max: Plus } },
    windows: { order: ['min', 'max', 'close'], icons: { close: X, min: Minus, max: Square } },
    linux: { order: ['min', 'max', 'close'], icons: { close: X, min: Minus, max: Square } },
};

// `slot` is where Mission Control puts the window: { scale, dx, dy }.
const Window = ({ app, system, slot, onSnapPreview }) => {
    const { id, title } = app;
    const win = useWindowStore((s) => s.windows[id]);
    const active = useWindowStore((s) => frontWindow(s.windows) === id);
    const { closeWindow, minimizeWindow, toggleMaximize, focusWindow, setRect } = useWindowStore();
    const hideOverlay = useUi((s) => s.hide);
    const still = useReducedMotion();
    const ref = useRef(null);
    const drag = useRef(null);
    const [live, setLive] = useState(null); // the position while it is being dragged or resized
    const [opener] = useState(() => (document.activeElement?.closest('.window') ? null : document.activeElement));
    const View = views[id];

    const view = workArea();
    const rect = win.maximized ? workArea() : (live ?? win.rect);

    // Fly out of, and back into, the app's dock icon.
    const fly = (reverse) => {
        const node = ref.current;
        // A window opened from the desktop grows out of what was pressed there.
        const source = !reverse && opener?.closest?.('.home') ? opener : dockTarget(id);
        const target = source?.getBoundingClientRect();
        if (still || !node?.animate || !target) return Promise.resolve();
        const from = node.getBoundingClientRect();
        const dx = target.left + target.width / 2 - (from.left + from.width / 2);
        const dy = target.top + target.height / 2 - (from.top + from.height / 2);
        const small = { transform: `translate(${dx}px, ${dy}px) scale(${Math.min(0.9, Math.max(0.05, target.width / from.width))})`, opacity: 0 };
        const full = { transform: 'none', opacity: 1 };
        return node.animate(reverse ? [full, small] : [small, full], {
            duration: reverse ? 260 : 380, easing: 'cubic-bezier(.22,1,.36,1)',
        }).finished.catch(() => {});
    };

    useLayoutEffect(() => {
        if (!win.minimized) fly(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- runs only when the window appears
    }, [win.minimized]);

    useEffect(() => {
        if (active && !ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });
    }, [active]);

    // When the window goes away, the keyboard goes back to whatever opened it.
    useEffect(() => {
        return () => queueMicrotask(() => {
            if (document.activeElement !== document.body || frontWindow(useWindowStore.getState().windows)) return;
            (opener?.isConnected && opener !== document.body ? opener : dockTarget(id))?.focus?.({ preventScroll: true });
        });
    }, [id, opener]);

    const minimize = async () => { await fly(true); minimizeWindow(id); };
    const pick = () => { focusWindow(id); hideOverlay(); };

    const begin = (dir) => (e) => {
        if (e.button !== 0 || e.target.closest('button, .menu')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { dir, x: e.clientX, y: e.clientY, rect };
    };
    const move = (e) => {
        const start = drag.current;
        if (!start) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (!start.moved && Math.hypot(dx, dy) < 4) return;
        if (!start.moved && !start.dir && win.maximized) {
            // Pull a full-size window off the top: it returns to its own size under the pointer.
            start.rect = { ...win.rect, x: e.clientX - win.rect.w / 2, y: view.y };
        }
        start.moved = true;
        if (win.maximized) toggleMaximize(id);
        if (start.dir) { setLive(resize(start.rect, start.dir, dx, dy)); return; }
        setLive({
            ...start.rect,
            x: Math.max(view.x + 80 - start.rect.w, Math.min(view.x + view.w - 80, start.rect.x + dx)),
            y: Math.max(view.y, Math.min(view.y + view.h - 40, start.rect.y + dy)),
        });
        onSnapPreview(snapZone(e.clientX, e.clientY));
    };
    const end = (e) => {
        const start = drag.current;
        drag.current = null;
        onSnapPreview(null);
        if (!start?.moved) return;
        const zone = !start.dir && e.type === 'pointerup' && snapZone(e.clientX, e.clientY);
        if (zone || live) setRect(id, zone || live);
        setLive(null);
    };
    const handlers = (dir) => ({
        onPointerDown: begin(dir), onPointerMove: move, onPointerUp: end, onPointerCancel: end,
    });

    return (
        <section
            ref={ref}
            id={`window-${id}`}
            className="window"
            data-active={active}
            data-maximized={win.maximized}
            aria-label={title}
            tabIndex={-1}
            hidden={win.minimized}
            style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: win.z, transform: slot && `translate(${slot.dx}px, ${slot.dy}px) scale(${slot.scale})` }}
            onPointerDownCapture={() => { if (!slot) focusWindow(id); }}
        >
            <header className="titlebar" inert={!!slot} {...handlers(null)} onDoubleClick={(e) => { if (!e.target.closest('button, .menu')) toggleMaximize(id); }}>
                {system.id === 'windows' && <AppIcon id={id} className="titlebar-icon" />}
                <h2>{title}</h2>
                {system.id === 'linux' && <OwnMenus id={id} joined />}
                {/* While the page narrows to a phone, a window can be drawn once more before it goes. */}
                <Buttons title={title} maximized={win.maximized} {...(FRAMES[system.id] ?? FRAMES.macos)} onClose={() => closeWindow(id)} onMinimize={minimize} onMaximize={() => toggleMaximize(id)} />
            </header>
            {system.id === 'windows' && <OwnMenus id={id} />}
            <div className="window-body" inert={!!slot}>
                <Suspense fallback={null}><View /></Suspense>
            </div>
            {slot && (
                <button type="button" className="mission-pick" onClick={pick} aria-label={`Show ${title}`}>
                    <span style={{ transform: `translateX(-50%) scale(${1 / slot.scale})` }}>{title}</span>
                </button>
            )}
            {!win.maximized && HANDLES.map((dir) => <div key={dir} className={`handle handle-${dir}`} {...handlers(dir)} />)}
        </section>
    );
};

export default Window;
