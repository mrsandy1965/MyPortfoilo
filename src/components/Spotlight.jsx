import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import AppIcon from './AppIcon';
import useContentStore from '#store/content';
import usePrefs from '#store/prefs';
import useWindowStore from '#store/window';
import { useAllApps } from '#lib/useDockApps';
import { buildIndex, search } from '#lib/search';
import { history, moreLinks, profile } from '#owner';
import { allProjects } from '#lib/projects';
import useStart from '#lib/useStart';
import { safeHref } from '#lib/text';

const Spotlight = ({ onClose }) => {
    const ref = useRef(null);
    const [query, setQuery] = useState('');
    const [picked, setPicked] = useState(0);
    const content = useContentStore();
    const apps = useAllApps();
    const openWindow = useWindowStore((s) => s.openWindow);
    const setTheme = usePrefs((s) => s.setTheme);
    const { system, systems, start } = useStart();

    const index = buildIndex({
        content: { ...content, projects: allProjects(content.projects), socials: [...content.socials, ...moreLinks] }, apps, history,
        actions: [
            { key: 'hire', title: `Email ${profile.shortName}`, words: 'hire job salary available recruit interview offer contact message', icon: 'contact', open: ['contact', null] },
            { key: 'dark', title: 'Switch to dark', words: 'theme appearance night', run: () => setTheme('dark') },
            { key: 'light', title: 'Switch to light', words: 'theme appearance day', run: () => setTheme('light') },
            ...systems.filter(({ id }) => id !== system.id).map(({ id, title }) => ({ key: id, title: `Look like ${title}`, words: 'system theme switch', run: () => start(id) })),
        ],
    });
    const results = search(index, query);

    useEffect(() => { ref.current.showModal(); }, []);

    const choose = (item) => {
        if (!item) return;
        onClose();
        if (item.open) openWindow(...item.open);
        else if (item.run) item.run();
        else if (safeHref(item.href)) window.open(item.href, '_blank', 'noopener,noreferrer');
    };

    const onKeyDown = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); choose(results[picked]); }
        if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !results.length) return;
        e.preventDefault();
        setPicked((picked + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
    };

    return (
        <dialog ref={ref} className="spotlight" aria-label="Search" onClose={onClose}
            onClick={(e) => { if (e.target === ref.current) onClose(); }}>
            <div className="spotlight-box">
                <label className="spotlight-field">
                    <Search aria-hidden="true" />
                    <input autoFocus type="text" value={query} placeholder="Search projects, experience and skills"
                        role="combobox" aria-expanded="true" aria-controls="spotlight-list" aria-autocomplete="list"
                        aria-activedescendant={results[picked] ? `result-${picked}` : undefined}
                        onChange={(e) => { setQuery(e.target.value); setPicked(0); }} onKeyDown={onKeyDown} />
                </label>
                <ul id="spotlight-list" role="listbox" aria-label="Results">
                    {results.map((item, i) => (
                        <li key={item.key} id={`result-${i}`} role="option" aria-selected={i === picked}
                            onPointerMove={() => setPicked(i)} onClick={() => choose(item)}>
                            <AppIcon id={item.icon} />
                            <span>{item.title}</span>
                            <small>{item.kind}</small>
                        </li>
                    ))}
                </ul>
                {!results.length && (
                    <div className="empty">
                        <p>Nothing here matches “{query}”. You can ask me instead.</p>
                        <button type="button" className="button button-main" onClick={() => { onClose(); openWindow('contact', null); }}>Email {profile.shortName}</button>
                    </div>
                )}
            </div>
        </dialog>
    );
};

export default Spotlight;
