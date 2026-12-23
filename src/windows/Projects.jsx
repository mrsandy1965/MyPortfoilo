import { Fragment, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { ArrowUpRight, ChevronLeft } from 'lucide-react';
import useContentStore from '#store/content';
import useWindowStore from '#store/window';
import { sized } from '#lib/image';
import { layersOf, projectsWith, techOf } from '#lib/stack';
import { safeHref, slugify, splitProjectName } from '#lib/text';

// A project without a picture gets its name on the mat instead of an empty box.
const Picture = ({ src, title, wide }) => {
    const [failed, setFailed] = useState(false);
    if (!src || failed) return <span className={clsx('shot', 'shot-name')} aria-hidden="true">{title}</span>;
    return (
        <img className="shot" src={sized(src, wide ? 'c_limit,w_1400' : 'c_fill,g_north,w_720,h_450')} alt={wide ? `${title}, screenshot` : ''}
            width="1280" height="800" onError={() => setFailed(true)} />
    );
};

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

const Detail = ({ project, projects, onBack, onPick }) => {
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
            <Picture key={project.imageUrl} src={project.imageUrl} title={title} wide />
            <div className="prose">
                {project.description?.map((text) => <p key={text}>{text}</p>)}
            </div>
            {techOf(project).length > 0 && (
                <>
                    <h4>How it is put together</h4>
                    <Layers project={project} projects={projects} onPick={onPick} />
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
    const go = (next) => setParam('projects', next);
    const named = projects.map((project) => {
        const { title, subtitle } = splitProjectName(project.name);
        return { project, title, subtitle, slug: slugify(title) };
    });
    const current = named.find(({ slug }) => slug === param);
    const tech = !current && param?.startsWith('with-')
        && projects.flatMap(techOf).find((name) => slugify(name) === param.slice(5));
    const matches = tech ? projectsWith(projects, tech) : projects;
    const shown = named.filter(({ project }) => matches.includes(project));

    if (!projects.length) {
        return <p className="empty">{loading ? 'Loading projects.' : 'Projects could not be loaded. Check your connection and reload the page.'}</p>;
    }
    if (current) return <Detail project={current.project} projects={projects} onBack={() => go(null)} onPick={go} />;

    return (
        <div className="page page-wide">
            {tech && (
                <Fragment>
                    <button type="button" className="back" onClick={() => go(null)}><ChevronLeft aria-hidden="true" />All projects</button>
                    <h3>Built with {tech}</h3>
                </Fragment>
            )}
            <ul className="cards">
                {shown.map(({ project, title, subtitle, slug }) => (
                    <li key={slug}>
                        <button type="button" onClick={() => go(slug)}>
                            <Picture key={project.imageUrl} src={project.imageUrl} title={title} />
                            <strong>{title}</strong>
                            {subtitle && <span className="card-subtitle">{subtitle}</span>}
                            <span className="card-tech">{techOf(project).slice(0, 5).join(', ')}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Projects;
