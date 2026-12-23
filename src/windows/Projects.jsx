import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { ArrowUpRight, ChevronLeft } from 'lucide-react';
import Folder from '#components/Folder';
import useContentStore from '#store/content';
import useWindowStore from '#store/window';
import { sized } from '#lib/image';
import { safeHref, slugify, splitProjectName } from '#lib/text';

const Screenshot = ({ src, title }) => {
    const [failed, setFailed] = useState(false);
    if (!src || failed) return null;
    return (
        <img className="shot" src={sized(src, 'c_limit,w_1400')} alt={`${title}, screenshot`} width="1280" height="800" onError={() => setFailed(true)} />
    );
};

const Detail = ({ project, onBack }) => {
    const { title, subtitle } = splitProjectName(project.name);
    const ref = useRef(null);
    useEffect(() => { ref.current?.scrollTo(0, 0); }, [project.id]);
    const live = safeHref(project.link);
    const code = safeHref(project.githubLink);

    return (
        <article className="project" ref={ref}>
            <button type="button" className="back" onClick={onBack}><ChevronLeft aria-hidden="true" />All projects</button>
            <h3>{title}</h3>
            {subtitle && <p className="lede">{subtitle}</p>}
            <div className="actions">
                {live && <a className="button button-main" href={live} target="_blank" rel="noopener noreferrer">Open the live site<ArrowUpRight aria-hidden="true" /></a>}
                {code && <a className="button" href={code} target="_blank" rel="noopener noreferrer">View the code<ArrowUpRight aria-hidden="true" /></a>}
            </div>
            <Screenshot key={project.imageUrl} src={project.imageUrl} title={title} />
            <div className="prose">
                {project.description?.map((text) => <p key={text}>{text}</p>)}
            </div>
            {project.techStack?.length > 0 && (
                <>
                    <h4>Built with</h4>
                    <ul className="chips">{project.techStack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
                </>
            )}
        </article>
    );
};

const Projects = () => {
    const projects = useContentStore((s) => s.projects);
    const loading = useContentStore((s) => s.isLoading);
    const param = useWindowStore((s) => s.windows.projects?.param);
    const setParam = useWindowStore((s) => s.setParam);
    const named = projects.map((project) => {
        const { title } = splitProjectName(project.name);
        return { project, title, slug: slugify(title) };
    });
    const current = named.find(({ slug }) => slug === param);

    if (!projects.length) {
        return <p className="empty">{loading ? 'Loading projects.' : 'Projects could not be loaded. Check your connection and reload the page.'}</p>;
    }

    return (
        <div className="split">
            <nav className={clsx('sidebar', 'sidebar-wide-only')} aria-label="Project list">
                <button type="button" aria-current={!current || undefined} onClick={() => setParam('projects', null)}>All projects</button>
                {named.map(({ title, slug }) => (
                    <button key={slug} type="button" aria-current={slug === param || undefined} onClick={() => setParam('projects', slug)}>{title}</button>
                ))}
            </nav>
            {current ? <Detail project={current.project} onBack={() => setParam('projects', null)} /> : (
                <ul className="folders">
                    {named.map(({ project, title, slug }) => (
                        <li key={slug}>
                            <button type="button" onClick={() => setParam('projects', slug)}>
                                <Folder image={project.imageUrl} />
                                <strong>{title}</strong>
                                <span>{project.techStack?.slice(0, 3).join(', ')}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default Projects;
