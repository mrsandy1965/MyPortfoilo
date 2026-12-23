import { useEffect, useRef } from 'react';
import { Pause, Play } from 'lucide-react';
import { live, useRun } from '#lib/live';
import { DOING } from '#lib/robot';
import { useReducedMotion } from '#lib/useMedia';
import usePrefs from '#store/prefs';
import useWindowStore from '#store/window';

// The robot on the wallpaper, as its own five sensors see the line.
const RobotWidget = () => {
    const ref = useRef(null);
    const { running, motionAllowed, setRunning, track, resetTrack } = usePrefs();
    const { covered, bestLap } = useRun();
    const openWindow = useWindowStore((s) => s.openWindow);
    const still = useReducedMotion();
    const on = running && (!still || motionAllowed);

    useEffect(() => {
        const root = ref.current;
        const lamps = root.querySelectorAll('.lamps i');
        const doing = root.querySelector('[data-doing]');
        const timer = setInterval(() => {
            const { robot } = live;
            if (!robot || document.hidden) return;
            lamps.forEach((lamp, i) => { lamp.style.opacity = 0.18 + 0.82 * robot.sensors[i]; });
            if (doing.textContent !== DOING[robot.mode]) doing.textContent = DOING[robot.mode];
        }, 80);
        return () => clearInterval(timer);
    }, []);

    return (
        <section className="widget widget-robot" ref={ref} aria-label="Robot">
            <button type="button" className="widget-main" onClick={() => openWindow('robot')} aria-label="Open the Robot lab">
                <span className="lamps" aria-hidden="true"><i /><i /><i /><i /><i /></span>
                <strong data-doing>Following the line</strong>
                <span>{Math.round(covered * 100)}% of the line driven{bestLap ? `, best lap ${bestLap.toFixed(1)} s` : ''}</span>
            </button>
            <button type="button" className="widget-round" onClick={() => setRunning(!on)} aria-label={on ? 'Stop the robot' : 'Start the robot'}>{on ? <Pause /> : <Play />}</button>
            {track.id === 'original'
                ? <p>Draw a line on the wallpaper. It follows that too.</p>
                : <button type="button" className="widget-link" onClick={resetTrack}>Put the original line back</button>}
        </section>
    );
};

export default RobotWidget;
