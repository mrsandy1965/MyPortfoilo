import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import Picture from './Picture';
import { techOf } from '#lib/stack';
import useProjects from '#lib/useProjects';
import useUi from '#store/ui';
import useWindowStore from '#store/window';

// The preview that Space opens: a large picture and the short facts, without leaving the folder.
const QuickLook = () => {
    const ref = useRef(null);
    const projects = useProjects();
    const { look, setLook } = useUi();
    const openWindow = useWindowStore((s) => s.openWindow);
    const at = projects.findIndex(({ slug }) => slug === look);
    const item = projects[at];

    useEffect(() => { ref.current?.showModal(); }, []);
    if (!item) return null;

    const close = () => setLook(null);
    const step = (by) => setLook(projects[(at + by + projects.length) % projects.length].slug);
    const go = (...target) => { close(); openWindow(...target); };
    const onKeyDown = (e) => {
        if (e.key === ' ' && !e.target.closest('a')) { e.preventDefault(); close(); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); step(1); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
    };

    return (
        <dialog ref={ref} className="look" aria-label={`${item.title}, Quick Look`} onClose={close} onKeyDown={onKeyDown}
            onClick={(e) => { if (e.target === ref.current) close(); }}>
            <div className="look-box">
                <header>
                    <button type="button" onClick={close} aria-label="Close"><X aria-hidden="true" /></button>
                    <h2>{item.title}</h2>
                    <button type="button" onClick={() => step(-1)} aria-label="Previous project"><ChevronLeft aria-hidden="true" /></button>
                    <button type="button" onClick={() => step(1)} aria-label="Next project"><ChevronRight aria-hidden="true" /></button>
                </header>
                <Picture key={item.slug} src={item.image} title={item.title} wide />
                <div className="look-text">
                    <p>{item.subtitle || item.project.description?.[0]}</p>
                    <p className="muted">{techOf(item.project).join(', ')}</p>
                    <div className="actions">
                        <button type="button" className="button button-main" onClick={() => go('projects', item.slug)}>Read more</button>
                        {item.live && <button type="button" className="button" onClick={() => go('browser', item.slug)}>Try it here</button>}
                        {item.code && <a className="button" href={item.code} target="_blank" rel="noopener noreferrer">View the code<ArrowUpRight aria-hidden="true" /></a>}
                    </div>
                </div>
            </div>
        </dialog>
    );
};

export default QuickLook;
