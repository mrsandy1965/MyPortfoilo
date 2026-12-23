import { useCallback, useEffect, useRef, useState } from 'react';
import Robot from './Robot';
import usePrefs from '#store/prefs';
import { useIsPhone, useReducedMotion } from '#lib/useMedia';
import { defaultTrack } from '#lib/tracks';
import {
    TAPE_WIDTH, createRobot, isLoop, lineLength, nearestStart, needsRescue, smoothPath, startOfLine, stepRobot, thinPoints,
} from '#lib/robot';

const STEP = 1 / 120;
const SHORTEST_LINE = 140;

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

// The desktop surface: a cutting mat with a tape line, and a robot that follows whatever line is on it.
const Mat = ({ area, covered }) => {
    const phone = useIsPhone();
    const still = useReducedMotion();
    const { running, speed, trackId, setCustomTrack } = usePrefs();
    const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
    const [drawn, setDrawn] = useState(null); // { points, trackId } while the visitor's own line is on the mat
    const [sketch, setSketch] = useState(null);
    const robotRef = useRef(null);
    const stateRef = useRef(null);
    const sketchRef = useRef(null);

    useEffect(() => {
        const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    const custom = drawn?.trackId === trackId ? drawn.points : null;
    const points = custom ?? (area ? defaultTrack(area, phone) : null);
    const closed = custom ? isLoop(custom) : true;
    const path = points ? smoothPath(points, closed) : '';

    const place = useCallback((robot) => {
        const node = robotRef.current;
        if (!node) return;
        node.setAttribute('transform', `translate(${robot.x.toFixed(1)} ${robot.y.toFixed(1)}) rotate(${(robot.heading * 180 / Math.PI).toFixed(1)})`);
        node.querySelectorAll('.robot-led').forEach((led, i) => {
            led.setAttribute('opacity', 0.2 + 0.8 * robot.sensors[i]);
        });
    }, []);

    // Put the robot at the start whenever the line changes.
    useEffect(() => {
        if (!path) return;
        stateRef.current = createRobot(startOfLine(points));
        place(stateRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `path` is `points` in text form
    }, [path, place]);

    const moving = running && !still && !covered && !sketch;
    useEffect(() => {
        if (!moving || !path) return;
        const sense = paintSensorMap(path, size.w, size.h);
        let frame;
        let last = performance.now();
        let debt = 0;
        const tick = (now) => {
            debt = Math.min(0.1, debt + (now - last) / 1000);
            last = now;
            let robot = stateRef.current;
            while (debt >= STEP) {
                robot = stepRobot(robot, sense, STEP, phone ? speed * 0.75 : speed);
                if (needsRescue(robot)) robot = createRobot(nearestStart(points, robot));
                debt -= STEP;
            }
            stateRef.current = robot;
            place(robot);
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `path` is `points` in text form
    }, [moving, path, size.w, size.h, speed, phone, place]);

    const startLine = (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        sketchRef.current = [{ x: e.clientX, y: e.clientY }];
    };
    const extendLine = (e) => {
        if (!sketchRef.current) return;
        const next = thinPoints([...sketchRef.current, { x: e.clientX, y: e.clientY }]);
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
        setDrawn({ points: line, trackId });
        setCustomTrack(true);
    };
    const cancelLine = () => { sketchRef.current = null; setSketch(null); };

    const sketchPath = sketch && sketch.length > 1 ? smoothPath(sketch) : null;

    return (
        <div className="mat" onPointerDown={startLine} onPointerMove={extendLine} onPointerUp={finishLine} onPointerCancel={cancelLine}>
            <svg width={size.w} height={size.h} aria-hidden="true">
                {path && !sketchPath && (
                    <path key={path} className="tape" d={path} pathLength="1" strokeWidth={TAPE_WIDTH} />
                )}
                {sketchPath && <path className="tape tape-sketch" d={sketchPath} strokeWidth={TAPE_WIDTH} />}
                {path && !sketchPath && <Robot ref={robotRef} still={still} />}
            </svg>
        </div>
    );
};

export default Mat;
