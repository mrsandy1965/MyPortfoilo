import { Bell, BellOff, Bot, LayoutPanelTop, Moon, Sun } from 'lucide-react';
import usePrefs from '#store/prefs';
import useWindowStore from '#store/window';
import { MATS } from '#constants';
import { SPEED } from '#lib/robot';
import { useIsDark, useReducedMotion } from '#lib/useMedia';

const Toggle = ({ icon: Icon, title, state, on, onClick }) => (
    <button type="button" className="tile" aria-pressed={on} onClick={onClick}>
        <span className="tile-icon"><Icon aria-hidden="true" /></span>
        <span><strong>{title}</strong><small>{state}</small></span>
    </button>
);

const ControlCentre = ({ onClose }) => {
    const { theme, setTheme, mat, setMat, running, motionAllowed, setRunning, speed, setSpeed, widgets, setWidgets, silent, setSilent } = usePrefs();
    const openWindow = useWindowStore((s) => s.openWindow);
    const dark = useIsDark(theme);
    const still = useReducedMotion();
    const driving = running && (!still || motionAllowed);

    return (
        <div className="control" role="group" aria-label="Control Centre">
            <Toggle icon={dark ? Moon : Sun} title="Dark mode" state={dark ? 'On' : 'Off'} on={dark} onClick={() => setTheme(dark ? 'light' : 'dark')} />
            <Toggle icon={Bot} title="Robot" state={driving ? 'Driving' : 'Stopped'} on={driving} onClick={() => setRunning(!driving)} />
            <Toggle icon={LayoutPanelTop} title="Widgets" state={widgets ? 'Shown' : 'Hidden'} on={widgets} onClick={() => setWidgets(!widgets)} />
            <Toggle icon={silent ? BellOff : Bell} title="Notifications" state={silent ? 'Off' : 'On'} on={!silent} onClick={() => setSilent(!silent)} />
            <label className="tile tile-wide">
                <strong>Robot speed</strong>
                <input type="range" min={SPEED.min} max={SPEED.max} step="10" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
            </label>
            <fieldset className="tile tile-wide">
                <legend>Wallpaper</legend>
                <div className="wallpapers">
                    {MATS.map(({ id, title, light, scene }) => (
                        <label key={id} title={title}>
                            <input type="radio" name="control-mat" value={id} checked={mat === id} onChange={() => setMat(id)} aria-label={title} />
                            <span className="swatch" data-scene={scene} style={{ '--swatch': light }} />
                        </label>
                    ))}
                </div>
            </fieldset>
            <button type="button" className="tile tile-wide tile-link" onClick={() => { onClose(); openWindow('robot'); }}>Open the Robot lab</button>
        </div>
    );
};

export default ControlCentre;
