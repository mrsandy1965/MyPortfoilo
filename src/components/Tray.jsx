import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal, ToggleLeft } from 'lucide-react';
import ControlCentre from './ControlCentre';
import NoticeList from './NoticeList';
import useDismiss from '#lib/useDismiss';
import useSystem from '#lib/useSystem';
import useUi from '#store/ui';
import { profile } from '#owner';

const whole = new Intl.DateTimeFormat(profile.locale, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const time = new Intl.DateTimeFormat(profile.locale, { hour: 'numeric', minute: '2-digit' });
const date = new Intl.DateTimeFormat(profile.locale, { day: '2-digit', month: '2-digit', year: 'numeric' });

const Clock = ({ stacked }) => {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 10000);
        return () => clearInterval(timer);
    }, []);
    return <time dateTime={now.toISOString()}>{stacked ? <><span>{time.format(now)}</span><span>{date.format(now)}</span></> : whole.format(now)}</time>;
};

// Search, quick controls and the clock, which every system keeps in some corner.
const Tray = () => {
    const ref = useRef(null);
    const [open, setOpen] = useState(null); // 'control' or 'notices'
    const show = useUi((s) => s.show);
    const system = useSystem();
    const close = useCallback(() => setOpen(null), []);
    useDismiss(ref, open, close);
    const flip = (id) => () => setOpen(open === id ? null : id);
    const Panel = system.id === 'macos' ? ToggleLeft : SlidersHorizontal;

    return (
        <div className="tray" ref={ref}>
            <button type="button" className="tray-search" onClick={() => { close(); show('search'); }} aria-label="Search" title="Search (⌘K or Ctrl+K)"><Search /></button>
            <button type="button" onClick={flip('control')} aria-label={system.panel} aria-expanded={open === 'control'} title={system.panel}><Panel /></button>
            <button type="button" className="tray-clock" onClick={flip('notices')} aria-label="Notifications" aria-expanded={open === 'notices'}><Clock stacked={system.id === 'windows'} /></button>
            {open === 'control' && <ControlCentre />}
            {open === 'notices' && <NoticeList onClose={close} />}
        </div>
    );
};

export default Tray;
