import usePrefs from '#store/prefs';
import useWindowStore from '#store/window';
import { MATS } from '#constants';
import { useReducedMotion } from '#lib/useMedia';

const SettingsPanel = () => {
    const { theme, setTheme, mat, setMat, running, motionAllowed, setRunning } = usePrefs();
    const openWindow = useWindowStore((s) => s.openWindow);
    const still = useReducedMotion();

    return (
        <div className="settings">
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
                <div className="swatches">
                    {MATS.map(({ id, title, light, scene }) => (
                        <label key={id}>
                            <input type="radio" name="mat" value={id} checked={mat === id} onChange={() => setMat(id)} />
                            <span className="swatch" data-scene={scene} style={{ '--swatch': light }} />
                            <span>{title.replace(' mat', '')}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
            <fieldset>
                <legend>Robot</legend>
                <label className="switch">
                    <span>Follow the line</span>
                    <input type="checkbox" role="switch" checked={running && (!still || motionAllowed)} onChange={(e) => setRunning(e.target.checked)} />
                </label>
                {still && <p className="hint">It starts off because your device asks for reduced motion.</p>}
                <button type="button" className="button" onClick={() => openWindow('robot')}>Open the Robot lab</button>
            </fieldset>
        </div>
    );
};

export default SettingsPanel;
