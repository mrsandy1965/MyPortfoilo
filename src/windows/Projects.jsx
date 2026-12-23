import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, LayoutGrid, List, Search } from 'lucide-react';
import Folder from '#components/Folder';
import ProjectDetail from '#components/ProjectDetail';
import { apps } from '#constants';
import { playground } from '#owner';
import useContentStore from '#store/content';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore from '#store/window';
import useProjects from '#lib/useProjects';
import { layerOf, projectsWith, techIn, techOf } from '#lib/stack';
import { slugify } from '#lib/text';

const MADE = apps.filter(({ id }) => playground[id]);
const OPEN_SOURCE = apps.some(({ id }) => id === 'opensource');

const Sidebar = ({ param, tags, onPick }) => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const isTag = param?.startsWith('with-');
    return (
        <nav className="sidebar" aria-label="Folders and tags">
            <h4>Favourites</h4>
            <button type="button" aria-current={!isTag || undefined} onClick={() => onPick(null)}>Projects</button>
            {OPEN_SOURCE && <button type="button" onClick={() => openWindow('opensource')}>Open source</button>}
            <button type="button" onClick={() => openWindow('resume')}>Résumé</button>
            {MADE.length > 0 && <h4>Play with</h4>}
            {MADE.map(({ id, title }) => <button key={id} type="button" onClick={() => openWindow(id)}>{title}</button>)}
            <h4>Tags</h4>
            {tags.map(({ name, slug, layer, count }) => (
                <button key={slug} type="button" aria-current={param === `with-${slug}` || undefined} onClick={() => onPick(`with-${slug}`)}>
                    <i data-layer={layer} />{name}<small>{count}</small>
                </button>
            ))}
        </nav>
    );
};

// Finder: the projects as folders, by icon or in a list. Space opens a preview of the one in focus.
const Projects = () => {
    const items = useProjects();
    const loading = useContentStore((s) => s.isLoading);
    const { finderView, setFinderView } = usePrefs();
    const setLook = useUi((s) => s.setLook);
    const param = useWindowStore((s) => s.windows.projects?.param) ?? null;
    const setParam = useWindowStore((s) => s.setParam);
    const [query, setQuery] = useState('');
    const [trail, setTrail] = useState({ past: [], ahead: [] });
    const list = useRef(null);
    const projects = useMemo(() => items.map(({ project }) => project), [items]);
    const tags = useMemo(() => techIn(projects).map((name) => ({
        name, slug: slugify(name), layer: layerOf(name), count: projectsWith(projects, name).length,
    })), [projects]);

    const go = (next) => {
        if (next === param) return;
        setTrail({ past: [...trail.past, param], ahead: [] });
        setQuery('');
        setParam('projects', next);
    };
    const back = () => { setTrail({ past: trail.past.slice(0, -1), ahead: [param, ...trail.ahead] }); setParam('projects', trail.past.at(-1)); };
    const forward = () => { setTrail({ past: [...trail.past, param], ahead: trail.ahead.slice(1) }); setParam('projects', trail.ahead[0]); };

    const current = items.find(({ slug }) => slug === param);
    const tag = tags.find(({ slug }) => param === `with-${slug}`);
    const wanted = query.trim().toLowerCase();
    const matches = tag ? projectsWith(projects, tag.name) : projects;
    const shown = items.filter(({ project, title, subtitle }) => matches.includes(project)
        && [title, subtitle, ...techOf(project)].join(' ').toLowerCase().includes(wanted));

    // The arrow keys move between folders, Space previews and Enter opens.
    const onKeyDown = (e) => {
        const buttons = [...list.current.querySelectorAll('[data-slug]')];
        const at = buttons.indexOf(e.target.closest('[data-slug]'));
        if (at < 0) return;
        if (e.key === ' ') { e.preventDefault(); setLook(buttons[at].dataset.slug); return; }
        const top = buttons[0].getBoundingClientRect().top;
        const cols = buttons.filter((node) => Math.abs(node.getBoundingClientRect().top - top) < 4).length;
        const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
        if (!by) return;
        e.preventDefault();
        buttons[at + by]?.focus();
    };

    const open = (slug, label) => ({ type: 'button', 'data-slug': slug, 'aria-label': label, onClick: () => go(slug) });

    return (
        <div className="split finder">
            <Sidebar param={param} tags={tags} onPick={go} />
            <div className="pane">
                <div className="finder-bar">
                    <button type="button" className="plain" disabled={!trail.past.length} onClick={back} aria-label="Back"><ChevronLeft /></button>
                    <button type="button" className="plain" disabled={!trail.ahead.length} onClick={forward} aria-label="Forward"><ChevronRight /></button>
                    <strong>{current?.title ?? (tag ? `Built with ${tag.name}` : 'Projects')}</strong>
                    {current && <button type="button" className="plain" onClick={() => setLook(current.slug)} aria-label="Quick Look"><Eye /></button>}
                    {!current && (
                        <>
                            <div className="segmented" role="group" aria-label="View">
                                <button type="button" aria-pressed={finderView === 'icons'} onClick={() => setFinderView('icons')} aria-label="Icons"><LayoutGrid /></button>
                                <button type="button" aria-pressed={finderView === 'list'} onClick={() => setFinderView('list')} aria-label="List"><List /></button>
                            </div>
                            <label className="finder-search"><Search aria-hidden="true" />
                                <input type="search" value={query} placeholder="Search" aria-label="Search projects" onChange={(e) => setQuery(e.target.value)} />
                            </label>
                        </>
                    )}
                </div>

                {!items.length && <p className="empty">{loading ? 'Loading projects.' : 'Projects could not be loaded. Check your connection and reload the page.'}</p>}
                {current && <ProjectDetail item={current} projects={projects} onPick={go} />}
                {!current && items.length > 0 && (
                    <>
                        <div className="finder-items" ref={list} onKeyDown={onKeyDown}>
                            {finderView === 'icons' ? (
                                <ul className="folders">
                                    {shown.map(({ slug, title, subtitle, image, project }) => (
                                        <li key={slug}>
                                            <button {...open(slug)}>
                                                <Folder image={image} />
                                                <strong>{title}</strong>
                                                <span>{subtitle || techOf(project).slice(0, 3).join(', ')}</span>
                                            </button>
                                            <button type="button" className="peek" tabIndex={-1} onClick={() => setLook(slug)} aria-label={`Quick Look at ${title}`}><Eye /></button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <table className="table">
                                    <thead><tr><th>Name</th><th>What it is</th><th>Built with</th></tr></thead>
                                    <tbody>
                                        {shown.map(({ slug, title, subtitle, image, project }) => (
                                            <tr key={slug} onClick={(e) => { if (!e.target.closest('button')) go(slug); }}>
                                                <td><button {...open(slug)}><Folder image={image} />{title}</button></td>
                                                <td>{subtitle}</td>
                                                <td>{techOf(project).join(', ')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                            {!shown.length && <p className="empty">No project matches “{query}”.</p>}
                        </div>
                        <p className="finder-status">{shown.length === 1 ? '1 project' : `${shown.length} projects`}<span>. Press Space on a folder for a quick look</span></p>
                    </>
                )}
            </div>
        </div>
    );
};

export default Projects;
