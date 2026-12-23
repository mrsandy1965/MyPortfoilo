import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronLeft } from 'lucide-react';
import Picture from './Picture';
import { layersOf, projectsWith, techOf } from '#lib/stack';
import { slugify } from '#lib/text';
import useWindowStore from '#store/window';

// The technologies in the order a request passes through them. Each one leads to the other projects that use it.
const Layers = ({ project, projects, onPick }) => (
    <ol className="layers">
        {layersOf(project).map(({ id, title, items }) => (
            <li key={id} data-layer={id}>
                <h5>{title}</h5>
                <div>
                    {items.map((name) => {
                        const used = projectsWith(projects, name).length;
                        return used > 1 ? (
                            <button key={name} type="button" className="skill" onClick={() => onPick(`with-${slugify(name)}`)}>
                                {name}<span>in {used} projects</span>
                            </button>
                        ) : <span key={name} className="skill">{name}</span>;
                    })}
                </div>
            </li>
        ))}
    </ol>
);

const ProjectDetail = ({ item, projects, onPick }) => {
    const { project, title, subtitle, slug, live, code, note, image, framed, date } = item;
    const openWindow = useWindowStore((s) => s.openWindow);
    const ref = useRef(null);
    useEffect(() => { ref.current?.scrollTo(0, 0); }, [slug]);

    return (
        <article className="project" ref={ref}>
            <button type="button" className="back" onClick={() => onPick(null)}><ChevronLeft aria-hidden="true" />All projects</button>
            <h3>{title}</h3>
            {(subtitle || date) && <p className="lede">{[subtitle, date].filter(Boolean).join(', ')}</p>}
            <div className="actions">
                {live && framed && <button type="button" className="button button-main" onClick={() => openWindow('browser', slug)}>{note ? 'Look at it here' : 'Try it here'}</button>}
                {live && <a className="button" href={live} target="_blank" rel="noopener noreferrer">Open in a new tab<ArrowUpRight aria-hidden="true" /></a>}
                {code && <a className="button" href={code} target="_blank" rel="noopener noreferrer">View the code<ArrowUpRight aria-hidden="true" /></a>}
            </div>
            {live && note && <p className="hint">{note}</p>}
            <div className="prose">
                {project.description?.map((text) => <p key={text}>{text}</p>)}
            </div>
            <Picture key={image} src={image} title={title} wide />
            {techOf(project).length > 0 && (
                <>
                    <h4>How it is put together</h4>
                    <Layers project={project} projects={projects} onPick={onPick} />
                </>
            )}
            <footer className="project-end">
                <p>Want to know how I built it, or need something like it?</p>
                <button type="button" className="button button-main" onClick={() => openWindow('contact', slug)}>Email me about {title}</button>
            </footer>
        </article>
    );
};

export default ProjectDetail;
