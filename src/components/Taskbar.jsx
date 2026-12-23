import { Search } from 'lucide-react';
import AppIcon from './AppIcon';
import Mark from './Mark';
import Tray from './Tray';
import useDock from '#lib/useDock';
import useUi from '#store/ui';
import useWindowStore from '#store/window';

const Taskbar = () => {
    const { overlay, toggle, show } = useUi();
    const minimize = useWindowStore((s) => s.minimizeWindow);
    const { items, press, anyOpen } = useDock();
    return (
        <footer className="taskbar">
            <nav aria-label="Taskbar">
                <button type="button" className="task start" aria-expanded={overlay === 'launchpad'} onClick={() => toggle('launchpad')} aria-label="Start"><Mark /></button>
                <button type="button" className="task-search" onClick={() => show('search')}><Search aria-hidden="true" />Search</button>
                <button type="button" className="task" disabled={!anyOpen} onClick={() => toggle('mission')} aria-label="Task view" title="Task view"><AppIcon id="mission" /></button>
                {items.map(({ id, title, open, front }) => (
                    <button key={id} type="button" className="task" data-dock={id} data-open={open} data-front={front} aria-label={title} title={title}
                        onClick={() => (front ? minimize(id) : press(id))}>
                        <AppIcon id={id} />
                    </button>
                ))}
            </nav>
            <Tray />
        </footer>
    );
};

export default Taskbar;
