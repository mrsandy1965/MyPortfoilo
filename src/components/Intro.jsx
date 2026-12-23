import useWindowStore from '#store/window';
import { profile } from '#data/profile';

const Intro = () => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const [first, last] = profile.name.split(' ');
    return (
        <div className="intro">
            <h1><span>{first}</span> <span>{last}</span></h1>
            <p>{profile.intro}</p>
            <div className="intro-actions">
                <button type="button" className="button button-main" onClick={() => openWindow('projects', null)}>See my projects</button>
                <button type="button" className="button button-glass" onClick={() => openWindow('resume')}>Read my résumé</button>
            </div>
        </div>
    );
};

export default Intro;
