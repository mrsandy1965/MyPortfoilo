import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import useContentStore from '#store/content';
import useProjects from '#lib/useProjects';
import useWindowStore from '#store/window';
import { LAYER_NAMES, layerOf, projectsWith, techIn, techKey } from '#lib/stack';
import { splitProjectName } from '#lib/text';

const COLUMNS = [['name', 'Technology'], ['count', 'Projects'], ['kind', 'Where it runs']];

// How often this page is really being drawn, counted over the last second.
const FrameRate = () => {
    const ref = useRef(null);
    useEffect(() => {
        let frames = 0;
        let since = performance.now();
        let frame;
        const count = (now) => {
            frames += 1;
            if (now - since >= 1000) {
                ref.current.textContent = Math.round((frames * 1000) / (now - since));
                frames = 0;
                since = now;
            }
            frame = requestAnimationFrame(count);
        };
        frame = requestAnimationFrame(count);
        return () => cancelAnimationFrame(frame);
    }, []);
    return <dd ref={ref}>…</dd>;
};

// Activity Monitor for skills: the technologies as running processes, and the projects that keep them busy.
const Activity = () => {
    const items = useProjects();
    const techStack = useContentStore((s) => s.techStack);
    const openWindow = useWindowStore((s) => s.openWindow);
    const [layer, setLayer] = useState('all');
    const [sort, setSort] = useState({ by: 'count', up: false });
    const [picked, setPicked] = useState(null);

    const rows = useMemo(() => {
        const projects = items.map(({ project }) => project);
        const used = techIn(projects);
        const known = new Set(used.map(techKey));
        const listed = techStack.flatMap(({ items: names }) => names).filter((name) => !known.has(techKey(name)) && known.add(techKey(name)));
        return [...used, ...listed].map((name) => {
            const users = projectsWith(projects, name);
            return { name, layer: layerOf(name), kind: LAYER_NAMES[layerOf(name)], count: users.length, users: users.map((p) => splitProjectName(p.name).title) };
        });
    }, [items, techStack]);

    const most = Math.max(1, ...rows.map(({ count }) => count));
    const layers = Object.entries(LAYER_NAMES).filter(([id]) => rows.some((row) => row.layer === id));
    const shown = rows
        .filter((row) => layer === 'all' || row.layer === layer)
        .sort((a, b) => (sort.up ? 1 : -1) * (typeof a[sort.by] === 'number' ? a[sort.by] - b[sort.by] : a[sort.by].localeCompare(b[sort.by])) || a.name.localeCompare(b.name));
    const selected = shown.find(({ name }) => name === picked) ?? shown[0];

    return (
        <div className="monitor">
            <div className="toolbar">
                <div className="segmented" role="group" aria-label="Where it runs">
                    {[['all', 'All'], ...layers].map(([id, title]) => (
                        <button key={id} type="button" aria-pressed={layer === id} onClick={() => setLayer(id)}>{title}</button>
                    ))}
                </div>
            </div>
            <div className="monitor-rows">
                <table className="table">
                    <thead>
                        <tr>{COLUMNS.map(([id, title]) => (
                            <th key={id} aria-sort={sort.by === id ? (sort.up ? 'ascending' : 'descending') : undefined}>
                                <button type="button" onClick={() => setSort({ by: id, up: sort.by === id ? !sort.up : id !== 'count' })}>
                                    {title}{sort.by === id && (sort.up ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />)}
                                </button>
                            </th>
                        ))}</tr>
                    </thead>
                    <tbody>
                        {shown.map(({ name, count, kind }) => (
                            <tr key={name} aria-selected={name === selected.name} onClick={() => setPicked(name)}>
                                <td><button type="button" onClick={() => setPicked(name)}>{name}</button></td>
                                <td><span className="load"><i style={{ width: `${(count / most) * 100}%` }} /></span><b>{count}</b></td>
                                <td>{kind}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <footer className="monitor-foot">
                {selected && (
                    <div>
                        <h4>{selected.name}</h4>
                        {selected.count > 0
                            ? <p>Kept busy by {items.filter(({ title }) => selected.users.includes(title)).map(({ slug, title }) => (
                                <button key={slug} type="button" className="skill" onClick={() => openWindow('projects', slug)}>{title}</button>
                            ))}</p>
                            : <p className="muted">On my skills list, but not used by a project shown here.</p>}
                    </div>
                )}
                <dl>
                    <div><dt>Technologies</dt><dd>{rows.length}</dd></div>
                    <div><dt>Projects</dt><dd>{items.length}</dd></div>
                    <div><dt>Frames a second</dt><FrameRate /></div>
                </dl>
            </footer>
        </div>
    );
};

export default Activity;
