import { useEffect, useRef, useState } from 'react';
import AppIcon from './AppIcon';
import { useAllApps } from '#lib/useDockApps';
import useWindowStore from '#store/window';

// Every app in a grid. Also the "All apps" screen on a phone.
const Launchpad = ({ onClose }) => {
    const ref = useRef(null);
    const [query, setQuery] = useState('');
    const openWindow = useWindowStore((s) => s.openWindow);
    const apps = useAllApps().filter(({ title }) => title.toLowerCase().includes(query.trim().toLowerCase()));

    useEffect(() => { ref.current.showModal(); }, []);
    const open = (id) => { onClose(); openWindow(id, null); };

    return (
        <dialog ref={ref} className="launchpad" aria-label="All apps" onClose={onClose}
            onClick={(e) => { if (!e.target.closest('button, input')) onClose(); }}>
            <input type="search" value={query} placeholder="Search apps" aria-label="Search apps"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && apps.length) open(apps[0].id); }} />
            <ul>
                {apps.map(({ id, title }) => (
                    <li key={id}><button type="button" onClick={() => open(id)}><AppIcon id={id} />{title}</button></li>
                ))}
            </ul>
            {!apps.length && <p>No app is called “{query}”.</p>}
        </dialog>
    );
};

export default Launchpad;
