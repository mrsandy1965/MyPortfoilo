import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import useUi from '#store/ui';
import useWindowStore, { frontWindow, fullArea, workArea } from '#store/window';
import { useReducedMotion } from '#lib/useMedia';
import { views } from '#windows';

const MIN = { w: 380, h: 280 };
const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

const dockTarget = (id) => document.querySelector(`[data-dock="${id}"]`) ?? document.querySelector('.dock');

// Where a window lands when it is dragged to an edge of the screen.
const snapZone = (x, y) => {
    const view = fullArea();
    if (y <= view.y + 2) return { x: 0, y: view.y, w: view.w, h: view.h };
    if (x <= 4) return { x: 0, y: view.y, w: view.w / 2, h: view.h };
    if (x >= view.w - 5) return { x: view.w / 2, y: view.y, w: view.w / 2, h: view.h };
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

// `slot` is where Mission Control puts the window: { scale, dx, dy }.
const Window = ({ app, slot, onSnapPreview }) => {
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
    const rect = win.maximized ? fullArea() : (live ?? win.rect);

    // Fly out of, and back into, the app's dock icon.
    const fly = (reverse) => {
        const node = ref.current;
        const target = dockTarget(id)?.getBoundingClientRect();
        if (still || !node?.animate || !target) return Promise.resolve();
        const from = node.getBoundingClientRect();
        const dx = target.left + target.width / 2 - (from.left + from.width / 2);
        const dy = target.top + target.height / 2 - (from.top + from.height / 2);
        const small = { transform: `translate(${dx}px, ${dy}px) scale(${Math.max(0.05, target.width / from.width)})`, opacity: 0 };
        const full = { transform: 'none', opacity: 1 };
        return node.animate(reverse ? [full, small] : [small, full], {
            duration: reverse ? 240 : 280, easing: 'cubic-bezier(.2,.8,.2,1)',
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
        if (e.button !== 0 || e.target.closest('button')) return;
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
            x: Math.max(80 - start.rect.w, Math.min(view.w - 80, start.rect.x + dx)),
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
            <header className="titlebar" inert={!!slot} {...handlers(null)} onDoubleClick={(e) => { if (!e.target.closest('button')) toggleMaximize(id); }}>
                <div className="lights">
                    <button type="button" className="light-close" onClick={() => closeWindow(id)} aria-label={`Close ${title}`}><X /></button>
                    <button type="button" className="light-min" onClick={minimize} aria-label={`Minimise ${title}`}><Minus /></button>
                    <button type="button" className="light-max" onClick={() => toggleMaximize(id)} aria-label={win.maximized ? `Restore ${title}` : `Maximise ${title}`}><Plus /></button>
                </div>
                <h2>{title}</h2>
            </header>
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
