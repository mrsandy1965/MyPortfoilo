import { useEffect, useState } from 'react';
import useContentStore from '#store/content';
import { education, experience, profile } from '#data/profile';
import useWindowStore from '#store/window';
import { sized } from '#lib/image';
import { projectsWith } from '#lib/stack';
import { slugify } from '#lib/text';

const Entry = ({ title, place, dates, note, picked }) => (
    <li id={`about-${slugify(title)}`} data-picked={picked || undefined}>
        <p className="entry-dates">{dates}</p>
        <div>
            <h5>{title}</h5>
            <p className="entry-place">{place}</p>
            {note && <p>{note}</p>}
        </div>
    </li>
);

const About = () => {
    const about = useContentStore((s) => s.about);
    const techStack = useContentStore((s) => s.techStack);
    const projects = useContentStore((s) => s.projects);
    const param = useWindowStore((s) => s.windows.about?.param);
    const openWindow = useWindowStore((s) => s.openWindow);
    const [noPhoto, setNoPhoto] = useState(false);
    const photo = about.photos?.[0];

    // A link such as #/about/web-developer-intern goes straight to that entry.
    useEffect(() => {
        if (param) document.getElementById(`about-${param}`)?.scrollIntoView({ block: 'center' });
    }, [param]);

    return (
        <div className="page">
            <div className="about-top">
                {photo && !noPhoto && (
                    <img src={sized(photo, 'c_thumb,g_face,z_0.6,w_400,h_480')} alt={profile.name} width="200" height="240" onError={() => setNoPhoto(true)} />
                )}
                <div className="prose">
                    <h3>{profile.name}</h3>
                    {about.bio.map((text) => <p key={text}>{text}</p>)}
                </div>
            </div>

            <h4>Experience</h4>
            <ol className="entries">{experience.map((entry) => <Entry key={entry.title + entry.dates} {...entry} picked={slugify(entry.title) === param} />)}</ol>

            <h4>Education</h4>
            <ol className="entries"><Entry {...education} picked={slugify(education.title) === param} /></ol>

            {techStack.length > 0 && (
                <>
                    <h4>Skills</h4>
                    <p className="muted">Pick one to see the projects that use it.</p>
                    <dl className="skills">
                        {techStack.map(({ category, items }) => (
                            <div key={category}>
                                <dt>{category}</dt>
                                <dd>{items.map((item) => {
                                    const used = projectsWith(projects, item).length;
                                    return used
                                        ? <button key={item} type="button" className="skill" onClick={() => openWindow('projects', `with-${slugify(item)}`)}>{item}<span>{used === 1 ? '1 project' : `${used} projects`}</span></button>
                                        : <span key={item} className="skill">{item}</span>;
                                })}</dd>
                            </div>
                        ))}
                    </dl>
                </>
            )}
        </div>
    );
};

export default About;
