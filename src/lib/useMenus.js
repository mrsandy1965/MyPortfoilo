import { buildMenus } from './menus';
import useProjects from './useProjects';
import useStart from './useStart';
import useNotices from '#store/notices';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import useWindowStore from '#store/window';
import { apps } from '#constants';
import { profile } from '#data/profile';

// The menus for one app, or for the desktop when `front` is null.
const useMenus = (front) => {
    const windowStore = useWindowStore();
    const prefs = usePrefs();
    const { show, setLook, send } = useUi();
    const { system, systems, start } = useStart();
    const project = useProjects().find(({ slug }) => slug === windowStore.windows[front]?.param);
    return buildMenus({
        ...windowStore, front, apps, prefs, project, show, setLook, send, system, systems, startSystem: start, name: profile.name,
        minimize: windowStore.minimizeWindow,
        tour: useNotices.getState().start,
        go: (url) => window.open(url, '_blank', 'noopener,noreferrer'),
    });
};

export default useMenus;
