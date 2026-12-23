import SystemPicker from './SystemPicker';
import WallpaperPicker from './WallpaperPicker';
import usePrefs from '#store/prefs';
import { detected, SYSTEMS } from '#lib/systems';
import useSystem from '#lib/useSystem';

const SettingsPanel = () => {
    const { theme, setTheme } = usePrefs();
    const system = useSystem();
    return (
        <div className="settings">
            <fieldset>
                <legend>System</legend>
                <SystemPicker />
                <p className="hint">Your device uses {SYSTEMS[detected(system.phone)].title}.</p>
            </fieldset>
            <fieldset>
                <legend>Appearance</legend>
                <div className="segmented">
                    {['light', 'dark', 'system'].map((value) => (
                        <label key={value}>
                            <input type="radio" name="theme" value={value} checked={theme === value} onChange={() => setTheme(value)} />
                            <span>{value[0].toUpperCase() + value.slice(1)}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
            <fieldset>
                <legend>Wallpaper</legend>
                <WallpaperPicker name="settings-wallpaper" />
            </fieldset>
        </div>
    );
};

export default SettingsPanel;
