import { FileText } from 'lucide-react';
import Folder from './Folder';
import FeaturedWidget from './widgets/FeaturedWidget';
import GithubWidget from './widgets/GithubWidget';
import RobotWidget from './widgets/RobotWidget';
import useProjects from '#lib/useProjects';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore from '#store/window';

// The right of the desktop: folders at the edge, widgets beside them.
const DeskSide = ({ innerRef }) => {
    const projects = useProjects();
    const widgets = usePrefs((s) => s.widgets);
    const setLook = useUi((s) => s.setLook);
    const openWindow = useWindowStore((s) => s.openWindow);

    return (
        <div className="desk-side" ref={innerRef}>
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
            {widgets && (
                <div className="widgets">
                    <RobotWidget />
                    <FeaturedWidget projects={projects} />
                    <GithubWidget />
                </div>
            )}
        </div>
    );
};

export default DeskSide;
