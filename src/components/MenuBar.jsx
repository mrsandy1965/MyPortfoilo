import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, ToggleLeft } from 'lucide-react';
import ControlCentre from './ControlCentre';
import Menu from './Menu';
import NoticeList from './NoticeList';
import Robot from './Robot';
import useDismiss from '#lib/useDismiss';
import useProjects from '#lib/useProjects';
import { buildMenus } from '#lib/menus';
import { FIRST_TRY, TUNED } from '#lib/robot';
import useNotices from '#store/notices';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore, { frontWindow } from '#store/window';
import { apps } from '#constants';
import { profile } from '#data/profile';

const TUNINGS = [{ title: 'Tuned steering', values: TUNED }, { title: 'Untuned steering', values: FIRST_TRY }];
const clock = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const Clock = () => {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 10000);
        return () => clearInterval(timer);
    }, []);
    return <time dateTime={now.toISOString()}>{clock.format(now)}</time>;
};

const MenuBar = () => {
    const ref = useRef(null);
    const [open, setOpen] = useState(null); // a menu's id, 'control' or 'notices'
    const windowStore = useWindowStore();
    const { windows } = windowStore;
    const prefs = usePrefs();
    const { show, setLook, send } = useUi();
    const projects = useProjects();
    const front = frontWindow(windows);
    const project = projects.find(({ slug }) => slug === windows[front]?.param);
    const close = useCallback(() => setOpen(null), []);
    useDismiss(ref, open, close);

    const menus = buildMenus({
        ...windowStore, front, apps, prefs, project, show, setLook, send, tunings: TUNINGS, name: profile.name,
        minimize: windowStore.minimizeWindow,
        tour: useNotices.getState().start,
        go: (url) => window.open(url, '_blank', 'noopener,noreferrer'),
    });
    const titleOf = (id) => ref.current?.querySelector(`[data-menu="${id}"]`);
    const toSide = (by) => {
        const at = menus.findIndex(({ id }) => id === open);
        setOpen(menus[(at + by + menus.length) % menus.length].id);
    };
    const finish = () => { const id = open; close(); titleOf(id)?.focus(); };

    return (
        <header className="menubar" ref={ref}>
            <nav aria-label="Menu bar">
                {menus.map(({ id, title, strong, items }) => (
                    <div key={id} className="menubar-item">
                        <button type="button" data-menu={id} data-strong={strong} aria-haspopup="menu" aria-expanded={open === id}
                            aria-label={id === 'system' ? title : undefined}
                            onClick={() => setOpen(open === id ? null : id)}
                            onPointerEnter={() => { if (menus.some((menu) => menu.id === open)) setOpen(id); }}>
                            {id === 'system'
                                ? <svg viewBox="-27 -27 54 54" aria-hidden="true"><g transform="rotate(-90)"><Robot still /></g></svg>
                                : title}
                        </button>
                        {open === id && <Menu label={title} items={items} onClose={finish} onSide={toSide} />}
                    </div>
                ))}
            </nav>
            <div className="menubar-tools">
                <button type="button" onClick={() => { close(); show('search'); }} aria-label="Search" title="Search (⌘K or Ctrl+K)"><Search /></button>
                <button type="button" onClick={() => setOpen(open === 'control' ? null : 'control')} aria-label="Control Centre" aria-expanded={open === 'control'} title="Control Centre"><ToggleLeft /></button>
                <button type="button" onClick={() => setOpen(open === 'notices' ? null : 'notices')} aria-label="Notifications" aria-expanded={open === 'notices'}><Clock /></button>
                {open === 'control' && <ControlCentre onClose={close} />}
                {open === 'notices' && <NoticeList onClose={close} />}
            </div>
        </header>
    );
};

export default MenuBar;
