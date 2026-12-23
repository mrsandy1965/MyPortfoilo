import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Robot from './Robot';
import Stations from './Stations';
import Wallpaper from './Wallpaper';
import usePrefs from '#store/prefs';
import useWindowStore from '#store/window';
import { live, recordOffset, useRun } from '#lib/live';
import { useIsPhone, useReducedMotion } from '#lib/useMedia';
import { MATS } from '#constants';
import { buildTrack } from '#lib/tracks';
import {
    OBSTACLE_RADIUS, TAPE_WIDTH, createRobot, isLoop, lineLength, nearestStart, needsRescue, smoothPath, startOfLine, stepRobot, thinPoints,
} from '#lib/robot';

const STEP = 1 / 120;
const SHORTEST_LINE = 140;
const SAMPLE = 10;
const MARGIN = 28;

// Paints the line into a small picture, so the sensors can look up any point quickly.
const paintSensorMap = (d, width, height) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    g.lineWidth = TAPE_WIDTH;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke(new Path2D(d));
    const { data } = g.getImageData(0, 0, width, height);
    return (x, y) => {
        const px = Math.round(x);
        const py = Math.round(y);
        if (px < 0 || py < 0 || px >= width || py >= height) return 0;
        return data[(py * width + px) * 4 + 3] / 255;
    };
};

const samplePath = (d) => {
    if (!d) return [];
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    const count = Math.max(2, Math.round(length / SAMPLE));
    return Array.from({ length: count }, (_, i) => {
        const { x, y } = path.getPointAtLength((i / count) * length);
        return { x, y };
    });
};

// Keeps the time and works out how much of the line the robot has driven.
const createLap = (samples) => {
    let seen = new Uint8Array(samples.length);
    let count = 0;
    let time = 0;
    let missed = 0;
    let steps = 0;
    const lap = { last: null, best: null, station: null };
    return {
        lap,
        step(robot, dt) {
            time += dt;
            if (robot.mode === 'follow') { missed += Math.abs(robot.error) * 14; steps += 1; }
        },
        look(robot, stops) {
            samples.forEach((p, i) => {
                if (!seen[i] && Math.abs(p.x - robot.x) < 15 && Math.abs(p.y - robot.y) < 15) { seen[i] = 1; count += 1; }
            });
            if (count >= samples.length * 0.95) {
                lap.last = time;
                lap.best = Math.min(time, lap.best ?? Infinity);
                seen = new Uint8Array(samples.length);
                count = 0;
                time = 0;
            }
            const at = stops.findIndex((i) => Math.hypot(samples[i].x - robot.x, samples[i].y - robot.y) < 20);
            if (at >= 0) lap.station = at;
        },
        facts() {
            const miss = steps ? missed / steps : 0;
            if (steps > 600) { missed /= 2; steps /= 2; }
            return { covered: count / samples.length, lapTime: time, lastLap: lap.last, bestLap: lap.best, miss, station: lap.station };
        },
    };
};

const clampTo = (area) => ({ x, y }) => ({
    x: Math.max(area.x + MARGIN, Math.min(area.x + area.w - MARGIN, x)),
    y: Math.max(area.y + MARGIN, Math.min(area.y + area.h - MARGIN, y)),
});

// The desktop picture: a tape line, and a robot that follows whatever line is on it.
// `area` is where the line may go, `trackArea` the part of it that windows leave free.
const Mat = ({ area, trackArea = area, covered, stations, quiet }) => {
    const phone = useIsPhone();
    const still = useReducedMotion();
    const { running, motionAllowed, mat, speed, tuning, track, obstacle, drawTrack, setObstacle } = usePrefs();
    const openWindow = useWindowStore((s) => s.openWindow);
    const { report, restart } = useRun();
    const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
    const [sketch, setSketch] = useState(null);
    const robotRef = useRef(null);
    const sketchRef = useRef(null);
    const settings = useRef({});

    useEffect(() => {
        const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    const points = track.points ?? (trackArea ? buildTrack(track.id, trackArea, phone) : null);
    const closed = track.points ? isLoop(track.points) : true;
    const path = points ? smoothPath(points, closed) : '';
    const samples = useMemo(() => samplePath(path), [path]);
    const stops = useMemo(
        () => (samples.length ? stations.map((_, i) => Math.floor(((i + 0.5) / stations.length) * samples.length)) : []),
        [samples, stations],
    );

    // Tuning can change on any frame, so the loop below reads it from here and never has to restart.
    useEffect(() => {
        settings.current = { speed: phone ? speed * 0.75 : speed, tuning, obstacle, stops };
    }, [phone, speed, tuning, obstacle, stops]);

    const place = useCallback((robot) => {
        live.robot = robot;
        const node = robotRef.current;
        if (!node) return;
        node.setAttribute('transform', `translate(${robot.x.toFixed(1)} ${robot.y.toFixed(1)}) rotate(${(robot.heading * 180 / Math.PI).toFixed(1)})`);
        node.querySelectorAll('.robot-led').forEach((led, i) => {
            led.setAttribute('opacity', 0.2 + 0.8 * robot.sensors[i]);
        });
    }, []);

    const lapRef = useRef(null);
    // Put the robot at the start whenever the line changes.
    useEffect(() => {
        if (!samples.length) return;
        live.samples = samples;
        lapRef.current = createLap(samples);
        restart();
        place(createRobot(startOfLine(samples)));
    }, [samples, place, restart]);

    const moving = running && (!still || motionAllowed) && !covered && !sketch;
    useEffect(() => {
        if (!moving || !samples.length) return;
        const sense = paintSensorMap(path, size.w, size.h);
        let frame;
        let last = performance.now();
        let debt = 0;
        let ticks = 0;
        const tick = (now) => {
            debt = Math.min(0.1, debt + (now - last) / 1000);
            last = now;
            let { robot } = live;
            while (debt >= STEP) {
                robot = stepRobot(robot, sense, STEP, settings.current);
                if (needsRescue(robot)) robot = createRobot(nearestStart(samples, robot));
                lapRef.current.step(robot, STEP);
                debt -= STEP;
            }
            place(robot);
            recordOffset(robot.mode === 'follow' ? robot.error : NaN);
            lapRef.current.look(robot, settings.current.stops);
            ticks += 1;
            if (ticks % 12 === 0) report(lapRef.current.facts());
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [moving, path, samples, size.w, size.h, place, report]);

    const clamp = area ? clampTo(area) : (p) => p;
    const pointOf = (e) => clamp({ x: e.clientX, y: e.clientY });

    const startLine = (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        sketchRef.current = [pointOf(e)];
    };
    const extendLine = (e) => {
        if (!sketchRef.current) return;
        const next = thinPoints([...sketchRef.current, pointOf(e)]);
        if (next.length === sketchRef.current.length) return;
        sketchRef.current = next;
        setSketch(next);
    };
    const finishLine = () => {
        const line = sketchRef.current;
        sketchRef.current = null;
        setSketch(null);
        if (!line || lineLength(line) < SHORTEST_LINE) return;
        // A hand rarely stops exactly where it started, so the overlap at the end of a loop is cut off.
        while (isLoop(line) && Math.hypot(line.at(-1).x - line[0].x, line.at(-1).y - line[0].y) < 24) line.pop();
        drawTrack(line);
    };
    const cancelLine = () => { sketchRef.current = null; setSketch(null); };

    const stop = (e) => e.stopPropagation();
    const holdObstacle = (e) => { stop(e); e.currentTarget.setPointerCapture(e.pointerId); };
    const moveObstacle = (e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) { stop(e); setObstacle(pointOf(e)); }
    };

    const sketchPath = sketch && sketch.length > 1 ? smoothPath(sketch) : null;

    return (
        <>
            <div className="mat" onPointerDown={startLine} onPointerMove={extendLine} onPointerUp={finishLine} onPointerCancel={cancelLine}>
                {MATS.find(({ id }) => id === mat)?.scene && <Wallpaper />}
                <svg width={size.w} height={size.h} aria-hidden="true">
                    {path && !sketchPath && <path key={`edge-${path}`} className="tape-edge" d={path} pathLength="1" strokeWidth={TAPE_WIDTH + 5} />}
                    {path && !sketchPath && (
                        <path key={path} className="tape" d={path} pathLength="1" strokeWidth={TAPE_WIDTH} />
                    )}
                    {sketchPath && <path className="tape tape-sketch" d={sketchPath} strokeWidth={TAPE_WIDTH} />}
                    {!sketchPath && stops.map((i, n) => (
                        <circle key={stations[n].id} className="stop-dot" cx={samples[i].x} cy={samples[i].y} r={phone ? 5 : 8} />
                    ))}
                    {obstacle && !sketchPath && (
                        <g className="obstacle" transform={`translate(${obstacle.x} ${obstacle.y})`} onPointerDown={holdObstacle} onPointerMove={moveObstacle}>
                            <circle r="26" fill="transparent" />
                            <rect x={-OBSTACLE_RADIUS} y={-OBSTACLE_RADIUS} width={OBSTACLE_RADIUS * 2} height={OBSTACLE_RADIUS * 2} rx="4" fill="#e4572e" />
                            <circle r="11" fill="#f3f5ef" /><circle r="7" fill="#e4572e" /><circle r="2.5" fill="#15211e" />
                        </g>
                    )}
                    {path && !sketchPath && <Robot ref={robotRef} still={still} onPointerDown={stop} onClick={() => openWindow('robot')} />}
                </svg>
            </div>
            {!phone && !sketchPath && samples.length > 0 && (
                <Stations stations={stations} stops={stops} samples={samples} area={area} quiet={quiet} />
            )}
        </>
    );
};

export default Mat;
