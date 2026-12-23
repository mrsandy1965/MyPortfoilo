import { Fragment, useRef } from 'react';
import AppIcon from './AppIcon';
import useDock from '#lib/useDock';
import { useReducedMotion } from '#lib/useMedia';
import useSystem from '#lib/useSystem';
import useUi from '#store/ui';

const REACH = 120;
const HOP = [0, -16, 0, -6, 0].map((y) => ({ transform: `translateY(${y}px)`, easing: y ? 'ease-in' : 'ease-out' }));

// Along the bottom on macOS, where icons near the pointer grow. Down the left side on Linux.
const Dock = () => {
    const ref = useRef(null);
    const toggle = useUi((s) => s.toggle);
    const system = useSystem();
    const { items, press, anyOpen } = useDock();
    const mac = system.id === 'macos';
    const still = useReducedMotion();
    const launch = (e, { id, open }) => {
        if (mac && !open && !still) e.currentTarget.querySelector('svg').animate(HOP, { duration: 620 });
        press(id);
    };

    const grow = (e) => {
        if (!mac || e.pointerType !== 'mouse') return;
        ref.current.querySelectorAll('.dock-item').forEach((item) => {
            const { left, width } = item.getBoundingClientRect();
            const near = Math.max(0, 1 - Math.abs(e.clientX - (left + width / 2)) / REACH);
            item.style.setProperty('--grow', (Math.sin((near * Math.PI) / 2) ** 2).toFixed(3));
        });
    };
    const settle = () => ref.current.querySelectorAll('.dock-item').forEach((item) => item.style.setProperty('--grow', 0));

    const all = (
        <button type="button" className="dock-item" onClick={() => toggle('launchpad')}>
            <AppIcon id="launchpad" /><span className="dock-label">All apps</span>
        </button>
    );
    return (
        <nav className="dock" aria-label="Apps" ref={ref} onPointerMove={grow} onPointerLeave={settle}>
            {mac && all}
            {items.map(({ id, title, open, front, last }) => (
                <Fragment key={id}>
                    <button type="button" className="dock-item" data-dock={id} data-open={open} data-front={front} onClick={(e) => launch(e, { id, open })}>
                        <AppIcon id={id} />
                        <span className="dock-label">{title}</span>
                    </button>
                    {last && <hr />}
                </Fragment>
            ))}
            <hr />
            {mac && (
                <button type="button" className="dock-item" disabled={!anyOpen} onClick={() => toggle('mission')}>
                    <AppIcon id="mission" /><span className="dock-label">{system.overview}</span>
                </button>
            )}
            {!mac && all}
        </nav>
    );
};

export default Dock;
