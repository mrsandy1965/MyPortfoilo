import { useState } from 'react';
import useContentStore from '#store/content';
import { education, experience, profile } from '#data/profile';
import { sized } from '#lib/image';

const Entry = ({ title, place, dates, note }) => (
    <li>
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
    const [noPhoto, setNoPhoto] = useState(false);
    const photo = about.photos?.[0];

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
            <ol className="entries">{experience.map((entry) => <Entry key={entry.title + entry.dates} {...entry} />)}</ol>

            <h4>Education</h4>
            <ol className="entries"><Entry {...education} /></ol>

            {techStack.length > 0 && (
                <>
                    <h4>Skills</h4>
                    <dl className="skills">
                        {techStack.map(({ category, items }) => (
                            <div key={category}>
                                <dt>{category}</dt>
                                <dd>{items.join(', ')}</dd>
                            </div>
                        ))}
                    </dl>
                </>
            )}
        </div>
    );
};

export default About;
