import { useState } from 'react';
import { FileText, Github, Linkedin, Mail } from 'lucide-react';
import Hello from './Hello';
import useContentStore from '#store/content';
import useWindowStore from '#store/window';
import { profile } from '#data/profile';
import { sized } from '#lib/image';
import { safeHref } from '#lib/text';

const BRANDS = [['github', Github], ['linkedin', Linkedin]];

// Who this is and how to reach them: the first thing on every system.
const Intro = () => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const photo = useContentStore((s) => s.about.photos?.[0]);
    const socials = useContentStore((s) => s.socials);
    const [failed, setFailed] = useState(null);
    const [first, last] = profile.name.split(' ');
    const links = BRANDS.flatMap(([name, Icon]) => {
        const href = safeHref(socials.find(({ link }) => link?.includes(`${name}.com`))?.link);
        return href ? [{ name, Icon, href, text: socials.find(({ link }) => link === href)?.text ?? name }] : [];
    });
    return (
        <div className="intro">
            <div className="intro-hello">
                {photo && failed !== photo && (
                    <button type="button" className="portrait" onClick={() => openWindow('about', null)} aria-label="About me">
                        <img src={sized(photo, 'c_thumb,g_face,z_0.7,w_200,h_200')} alt="" width="76" height="76" onError={() => setFailed(photo)} />
                    </button>
                )}
                <Hello />
            </div>
            <h1><span>{first}</span> <span>{last}</span></h1>
            <p>{profile.intro}</p>
            <div className="intro-actions">
                <button type="button" className="button button-first" onClick={() => openWindow('contact', null)}><Mail aria-hidden="true" />Email me</button>
                <button type="button" className="button button-glass" onClick={() => openWindow('resume', null)}><FileText aria-hidden="true" />Résumé</button>
                {links.map(({ name, Icon, href, text }) => (
                    <a key={name} className="button button-glass button-round" href={href} target="_blank" rel="noopener noreferrer" aria-label={text} title={text}><Icon aria-hidden="true" /></a>
                ))}
            </div>
        </div>
    );
};

export default Intro;
