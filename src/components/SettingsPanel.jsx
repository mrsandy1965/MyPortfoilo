import usePrefs from '#store/prefs';
import { MATS } from '#constants';
import { useReducedMotion } from '#lib/useMedia';

const SettingsPanel = () => {
    const { theme, setTheme, mat, setMat, running, setRunning, speed, setSpeed, customTrack, resetTrack } = usePrefs();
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
                <legend>Mat</legend>
                <div className="swatches">
                    {MATS.map(({ id, title, light }) => (
                        <label key={id}>
                            <input type="radio" name="mat" value={id} checked={mat === id} onChange={() => setMat(id)} />
                            <span className="swatch" style={{ background: light }} />
                            <span>{title}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
            <fieldset>
                <legend>Robot</legend>
                <label className="switch">
                    <span>Follow the line</span>
                    <input type="checkbox" role="switch" checked={running && !still} disabled={still} onChange={(e) => setRunning(e.target.checked)} />
                </label>
                {still && <p className="hint">Off because your device asks for reduced motion.</p>}
                <label className="range">
                    <span>Speed</span>
                    <input type="range" min="40" max="240" step="10" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
                </label>
                {customTrack && <button type="button" className="button" onClick={resetTrack}>Put the original line back</button>}
            </fieldset>
        </div>
    );
};

export default SettingsPanel;
