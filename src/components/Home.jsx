import { FileText } from 'lucide-react';
import Folder from './Folder';
import Intro from './Intro';
import FeaturedWidget from './widgets/FeaturedWidget';
import GithubWidget from './widgets/GithubWidget';
import NowWidget from './widgets/NowWidget';
import SystemWidget from './widgets/SystemWidget';
import useProjects from '#lib/useProjects';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore from '#store/window';

// What stands on the desktop itself. Each system puts the three parts in its own place.
const Home = () => {
    const projects = useProjects();
    const widgets = usePrefs((s) => s.widgets);
    const setLook = useUi((s) => s.setLook);
    const openWindow = useWindowStore((s) => s.openWindow);

    return (
        <div className="home">
            <Intro />
            {widgets && (
                <div className="widgets">
                    <SystemWidget />
                    <NowWidget />
                    <FeaturedWidget projects={projects} />
                    <GithubWidget />
                </div>
            )}
            <ul className="desk-icons" aria-label="On the desktop">
                {projects.map(({ slug, title, image }) => (
                    <li key={slug}>
                        <button type="button" onClick={() => openWindow('projects', slug)}
                            onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); setLook(slug); } }}>
                            <Folder image={image} /><span>{title}</span>
                        </button>
                    </li>
                ))}
                <li>
                    <button type="button" onClick={() => openWindow('resume')}>
                        <span className="desk-file" aria-hidden="true"><FileText /></span><span>Résumé.pdf</span>
                    </button>
                </li>
            </ul>
        </div>
    );
};

export default Home;
