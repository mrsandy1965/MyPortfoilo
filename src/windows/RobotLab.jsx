import { useEffect, useRef } from 'react';
import usePrefs from '#store/prefs';
import useWindowStore from '#store/window';
import { useReducedMotion } from '#lib/useMedia';
import { live, spotAhead, useRun } from '#lib/live';
import { FIRST_TRY, SPEED, TUNED } from '#lib/robot';
import { TRACKS } from '#lib/tracks';

const DOING = {
    follow: 'Following the line',
    search: 'Lost the line, looking around for it',
    avoid: 'Going round the obstacle',
    rejoin: 'Finding the line again',
};
const signed = (value) => `${value < 0 ? '−' : ''}${Math.abs(value).toFixed(2)}`;
const seconds = (value) => (value === null ? 'None yet' : `${value.toFixed(1)} s`);

// Sensors, steering sum and graph follow the robot on every frame, so they are drawn directly.
const Instruments = () => {
    const ref = useRef(null);
    const { kp, kd } = usePrefs((s) => s.tuning);

    useEffect(() => {
        const root = ref.current;
        const canvas = root.querySelector('canvas');
        const g = canvas.getContext('2d');
        const lamps = root.querySelectorAll('.lamps i');
        const [doing, error, change, turn] = root.querySelectorAll('[data-live]');
        const colors = getComputedStyle(root);
        let frame;
        const draw = () => {
            frame = requestAnimationFrame(draw);
            const { robot, offsets, at } = live;
            if (!robot) return;
            lamps.forEach((lamp, i) => { lamp.style.opacity = 0.15 + 0.85 * robot.sensors[i]; });
            const text = DOING[robot.mode];
            if (doing.textContent !== text) doing.textContent = text;
            if (at % 6 === 0) {
                error.textContent = signed(robot.error);
                change.textContent = signed(robot.change);
                turn.textContent = signed(robot.steer);
            }
            const ratio = window.devicePixelRatio || 1;
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (canvas.width !== Math.round(w * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
            g.setTransform(ratio, 0, 0, ratio, 0, 0);
            g.clearRect(0, 0, w, h);
            g.fillStyle = colors.getPropertyValue('--line');
            g.fillRect(0, h / 2, w, 1);
            g.strokeStyle = colors.getPropertyValue('--accent');
            g.lineWidth = 2;
            g.beginPath();
            let pen = false;
            offsets.forEach((_, i) => {
                const value = at < offsets.length ? (i < at ? offsets[i] : NaN) : offsets[(at + i) % offsets.length];
                if (Number.isNaN(value)) { pen = false; return; }
                const x = (i / (offsets.length - 1)) * w;
                const y = h / 2 + value * (h / 2 - 4);
                if (pen) g.lineTo(x, y); else g.moveTo(x, y);
                pen = true;
            });
            g.stroke();
        };
        frame = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(frame);
    }, []);

    return (
        <div className="instruments" ref={ref}>
            <div className="lamps" aria-hidden="true"><i /><i /><i /><i /><i /></div>
            <p className="doing" data-live>Following the line</p>
            <canvas role="img" aria-label="Graph of how far the robot is from the middle of the line" />
            <p className="hint">Distance from the middle of the line, last six seconds</p>
            <p className="formula">
                turn = {kp.toFixed(1)} × error + {kd.toFixed(2)} × change<br />
                error <span data-live>0.00</span>, change <span data-live>0.00</span>, turn <span data-live>0.00</span>
            </p>
        </div>
    );
};

const Slider = ({ label, help, value, text, ...range }) => (
    <label className="tuner">
        <span>{label}</span><output>{text}</output>
        <input type="range" value={value} {...range} />
        <small>{help}</small>
    </label>
);

const RobotLab = () => {
    const { running, motionAllowed, setRunning, speed, setSpeed, tuning, setTuning, track, setTrack, drawn, obstacle, setObstacle } = usePrefs();
    const { covered, lapTime, lastLap, bestLap, miss } = useRun();
    const openWindow = useWindowStore((s) => s.openWindow);
    const still = useReducedMotion();
    const on = running && (!still || motionAllowed);
    const isTuning = (preset) => preset.kp === tuning.kp && preset.kd === tuning.kd;

    return (
        <div className="page lab">
            <p>
                Nothing here is animated along a path. Five sensors look for the tape, and a controller steers the two wheels.
                I led the team that <button type="button" className="link" onClick={() => openWindow('about', 'team-leader-line-follower-robomaze')}>won Robomaze</button> with a real one.
            </p>

            <Instruments />

            <div className="segmented" role="group" aria-label="Steering">
                <button type="button" aria-pressed={isTuning(FIRST_TRY)} onClick={() => setTuning(FIRST_TRY)}>Untuned</button>
                <button type="button" aria-pressed={isTuning(TUNED)} onClick={() => setTuning(TUNED)}>Tuned</button>
            </div>
            <Slider label="Steering (Kp)" help="How hard it turns towards the line" min="0" max="20" step="0.5"
                value={tuning.kp} text={tuning.kp.toFixed(1)} onChange={(e) => setTuning({ kp: Number(e.target.value) })} />
            <Slider label="Damping (Kd)" help="Calms the wobble that steering causes" min="0" max="1" step="0.05"
                value={tuning.kd} text={tuning.kd.toFixed(2)} onChange={(e) => setTuning({ kd: Number(e.target.value) })} />
            <Slider label="Speed" help="Faster laps need better steering" min={SPEED.min} max={SPEED.max} step="10"
                value={speed} text={speed} onChange={(e) => setSpeed(Number(e.target.value))} />

            <dl className="laps">
                <div><dt>This lap</dt><dd>{lapTime.toFixed(1)} s</dd></div>
                <div><dt>Line driven</dt><dd>{Math.round(covered * 100)}%</dd></div>
                <div><dt>Last lap</dt><dd>{seconds(lastLap)}</dd></div>
                <div><dt>Best lap</dt><dd>{seconds(bestLap)}</dd></div>
                <div><dt>Average miss</dt><dd>{miss.toFixed(1)} px</dd></div>
            </dl>

            <div className="actions">
                <button type="button" className="button button-main" onClick={() => setRunning(!on)}>{on ? 'Stop' : 'Start'}</button>
                <button type="button" className="button" onClick={() => setObstacle(obstacle ? null : spotAhead())}>
                    {obstacle ? 'Remove the obstacle' : 'Put an obstacle in its way'}
                </button>
            </div>
            {obstacle && <p className="hint">Drag the obstacle to move it.</p>}

            <h4>Line</h4>
            <div className="tracks" role="group" aria-label="Line">
                {[...TRACKS, ...(drawn ? [{ id: 'drawn', title: 'Yours' }] : [])].map(({ id, title }) => (
                    <button key={id} type="button" className="button" aria-pressed={track.id === id} onClick={() => setTrack(id)}>{title}</button>
                ))}
            </div>
            <p className="hint">Or draw your own on the mat.</p>

            <h4>The code</h4>
            <p>
                This version is new and written in JavaScript for this page. It is not the competition code.{' '}
                <a className="link" href="https://github.com/mrsandy1965/MyPortfoilo/blob/main/src/lib/robot.js" target="_blank" rel="noopener noreferrer">Read how it steers</a>
            </p>
        </div>
    );
};

export default RobotLab;
