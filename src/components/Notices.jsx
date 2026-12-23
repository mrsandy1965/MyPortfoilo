import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import AppIcon from './AppIcon';
import { buildNotices } from '#lib/notices';
import useProjects from '#lib/useProjects';
import useNotices from '#store/notices';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore, { frontWindow } from '#store/window';

const FIRST = 20000; // time to look around first
const BETWEEN = 6000;
const STAY = 9000;

const Banner = ({ notice, last, guided, onOpen, onNext, onClose }) => {
    const [held, setHeld] = useState(false); // stays while the pointer or the keyboard is on it

    useEffect(() => {
        if (guided || held) return;
        const timer = setTimeout(onNext, STAY);
        return () => clearTimeout(timer);
    }, [guided, held, onNext]);

    return (
        <div className="notice" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
            <button type="button" className="notice-main" onClick={onOpen}>
                <AppIcon id={notice.id} />
                <span><strong>{notice.title}</strong><span>{notice.text}</span></span>
            </button>
            <button type="button" className="notice-close" onClick={onClose} aria-label={guided ? 'End the tour' : 'Dismiss'}><X aria-hidden="true" /></button>
            {guided && <button type="button" className="notice-next" onClick={onNext}>{last ? 'Finish' : 'Next'}</button>}
        </div>
    );
};

const Notices = () => {
    const projects = useProjects();
    const notices = useMemo(() => buildNotices(projects), [projects]);
    const { at, guided, next, end } = useNotices();
    const { toured, setToured, silent } = usePrefs();
    const openWindow = useWindowStore((s) => s.openWindow);
    const busy = useWindowStore((s) => !!frontWindow(s.windows));
    const covered = useUi((s) => !!s.overlay || !!s.look);
    const [due, setDue] = useState(-1); // the one whose turn has come

    const allowed = guided || (!toured && !silent && !busy && !covered);
    const notice = notices[at];

    // Wait before each one, and start waiting again when the visitor returns to the desktop.
    useEffect(() => {
        if (!allowed || guided || !notice) return;
        const timer = setTimeout(() => setDue(at), at ? BETWEEN : FIRST);
        return () => clearTimeout(timer);
    }, [allowed, guided, notice, at]);

    useEffect(() => { if (at > 0 && at >= notices.length) { setToured(true); end(); } }, [at, notices.length, setToured, end]);

    const shown = allowed && notice && !covered && (guided || due === at);
    return (
        <div className="notices" aria-live="polite">
            {shown && (
                <Banner key={notice.id} notice={notice} guided={guided} last={at === notices.length - 1} onNext={next}
                    onOpen={() => { openWindow(...notice.open); if (!guided) next(); }}
                    onClose={() => { if (guided) { setToured(true); end(); } else next(); }} />
            )}
        </div>
    );
};

export default Notices;
