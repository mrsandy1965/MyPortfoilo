import { useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import SettingsPanel from './SettingsPanel';
import useWindowStore from '#store/window';
import { profile } from '#data/profile';

const clock = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const Clock = () => {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 10000);
        return () => clearInterval(timer);
    }, []);
    return <time dateTime={now.toISOString()}>{clock.format(now)}</time>;
};

const MenuBar = ({ onSearch }) => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const [settings, setSettings] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!settings) return;
        const dismiss = (e) => {
            if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setSettings(false);
        };
        document.addEventListener('pointerdown', dismiss);
        document.addEventListener('keydown', dismiss);
        return () => {
            document.removeEventListener('pointerdown', dismiss);
            document.removeEventListener('keydown', dismiss);
        };
    }, [settings]);

    return (
        <header className="menubar">
            <nav aria-label="Menu">
                <button type="button" className="menubar-name" onClick={() => openWindow('about')}>{profile.name}</button>
                <button type="button" onClick={() => openWindow('projects', null)}>Projects</button>
                <button type="button" onClick={() => openWindow('resume')}>Résumé</button>
                <button type="button" onClick={() => openWindow('contact')}>Contact</button>
            </nav>
            <div ref={ref} className="menubar-tools">
                <button type="button" onClick={onSearch} aria-label="Search" title="Search (⌘K or Ctrl+K)"><Search /></button>
                <button type="button" onClick={() => setSettings((open) => !open)} aria-label="Settings" aria-expanded={settings} title="Settings"><SlidersHorizontal /></button>
                <Clock />
                {settings && <div className="popover"><SettingsPanel /></div>}
            </div>
        </header>
    );
};

export default MenuBar;
