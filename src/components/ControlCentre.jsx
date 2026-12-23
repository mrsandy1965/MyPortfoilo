import { Bell, BellOff, LayoutPanelTop, Moon, Sun } from 'lucide-react';
import SystemPicker from './SystemPicker';
import WallpaperPicker from './WallpaperPicker';
import usePrefs from '#store/prefs';
import { useIsDark } from '#lib/useMedia';
import useSystem from '#lib/useSystem';

const Toggle = ({ icon: Icon, title, state, on, onClick }) => (
    <button type="button" className="tile" aria-pressed={on} onClick={onClick}>
        <span className="tile-icon"><Icon aria-hidden="true" /></span>
        <span><strong>{title}</strong><small>{state}</small></span>
    </button>
);

const ControlCentre = () => {
    const { theme, setTheme, widgets, setWidgets, silent, setSilent } = usePrefs();
    const system = useSystem();
    const dark = useIsDark(theme);

    return (
        <div className="control" role="group" aria-label={system.panel}>
            <Toggle icon={dark ? Moon : Sun} title="Dark mode" state={dark ? 'On' : 'Off'} on={dark} onClick={() => setTheme(dark ? 'light' : 'dark')} />
            <Toggle icon={LayoutPanelTop} title="Widgets" state={widgets ? 'Shown' : 'Hidden'} on={widgets} onClick={() => setWidgets(!widgets)} />
            <Toggle icon={silent ? BellOff : Bell} title="Notifications" state={silent ? 'Off' : 'On'} on={!silent} onClick={() => setSilent(!silent)} />
            <div className="tile tile-wide"><strong>System</strong><SystemPicker /></div>
            <fieldset className="tile tile-wide"><legend>Wallpaper</legend><WallpaperPicker name="control-wallpaper" /></fieldset>
        </div>
    );
};

export default ControlCentre;
