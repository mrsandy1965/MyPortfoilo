import MenuStrip from './MenuStrip';
import Tray from './Tray';
import useMenus from '#lib/useMenus';
import useSystem from '#lib/useSystem';
import useUi from '#store/ui';
import useWindowStore, { frontWindow } from '#store/window';

const MacMenus = () => <MenuStrip label="Menu bar" menus={useMenus(useWindowStore((s) => frontWindow(s.windows)))} />;

const ActivitiesButton = ({ title }) => {
    const toggle = useUi((s) => s.toggle);
    const anyOpen = useWindowStore((s) => !!frontWindow(s.windows));
    return <button type="button" className="activities" onClick={() => toggle(anyOpen ? 'mission' : 'launchpad')}>{title}</button>;
};

// The bar along the top on macOS and Linux.
const MenuBar = () => {
    const system = useSystem();
    return (
        <header className="menubar">
            {system.id === 'macos' ? <MacMenus /> : <ActivitiesButton title={system.overview} />}
            <Tray />
        </header>
    );
};

export default MenuBar;
