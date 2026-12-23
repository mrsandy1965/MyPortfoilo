import { useEffect, useRef, useState } from 'react';
import { FileText, Search } from 'lucide-react';
import AppIcon from './AppIcon';
import Folder from './Folder';
import SystemPicker from './SystemPicker';
import useDismiss from '#lib/useDismiss';
import { useAllApps } from '#lib/useDockApps';
import useProjects from '#lib/useProjects';
import useWindowStore from '#store/window';

const StartMenu = ({ onClose }) => {
    const ref = useRef(null);
    const [query, setQuery] = useState('');
    const openWindow = useWindowStore((s) => s.openWindow);
    const wanted = query.trim().toLowerCase();
    const apps = useAllApps().filter(({ title }) => title.toLowerCase().includes(wanted));
    const projects = useProjects().filter(({ title }) => title.toLowerCase().includes(wanted));
    useDismiss(ref, true, onClose, '.start');
    useEffect(() => { ref.current.querySelector('input').focus(); }, []);
    const open = (...to) => { onClose(); openWindow(...to); };

    return (
        <section className="startmenu" ref={ref} aria-label="Start">
            <label className="startmenu-search"><Search aria-hidden="true" />
                <input type="search" value={query} placeholder="Search apps and projects" aria-label="Search apps and projects" onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key !== 'Enter') return;
                        if (apps.length) open(apps[0].id, null);
                        else if (projects.length) open('projects', projects[0].slug);
                    }} />
            </label>
            {apps.length > 0 && <h2>Pinned</h2>}
            <ul className="startmenu-apps">
                {apps.map(({ id, title }) => <li key={id}><button type="button" onClick={() => open(id, null)}><AppIcon id={id} />{title}</button></li>)}
            </ul>
            {projects.length > 0 && <h2>Recommended</h2>}
            <ul className="startmenu-files">
                {projects.slice(0, 5).map(({ slug, title, date, image }) => (
                    <li key={slug}><button type="button" onClick={() => open('projects', slug)}><Folder image={image} /><span>{title}<small>{date ?? 'Project'}</small></span></button></li>
                ))}
                {!wanted && <li><button type="button" onClick={() => open('resume', null)}><FileText aria-hidden="true" /><span>Résumé.pdf<small>December 2026</small></span></button></li>}
            </ul>
            {!apps.length && !projects.length && <p className="empty">Nothing is called “{query}”.</p>}
            <footer><span>Try another system</span><SystemPicker /></footer>
        </section>
    );
};

export default StartMenu;
