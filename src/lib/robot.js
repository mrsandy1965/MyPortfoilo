// A small line follower: five sensors in front of two driven wheels, steered by a PD controller.
// It only knows what its sensors see, so it behaves like the real thing on any line it is given.

export const TAPE_WIDTH = 13;
const SENSOR_REACH = 21; // from the wheel axle to the sensor bar
const SENSOR_OFFSETS = [-14, -7, 0, 7, 14];
const KP = 4.6;
const KD = 0.16;
const MAX_TURN = 6;
const PIVOT_TURN = 3.6;
const RESCUE_AFTER = 3; // seconds without a line

export const createRobot = ({ x, y, heading = 0 }) => ({
    x, y, heading, error: 0, lastSide: 1, lostFor: 0, sensors: [0, 0, 0, 0, 0],
});

export const sensorPositions = ({ x, y, heading }) => {
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    return SENSOR_OFFSETS.map((side) => ({
        x: x + cos * SENSOR_REACH - sin * side,
        y: y + sin * SENSOR_REACH + cos * side,
    }));
};

// `sense(x, y)` returns how much tape is under that point, from 0 to 1.
export const stepRobot = (robot, sense, dt, topSpeed = 110) => {
    const sensors = sensorPositions(robot).map((p) => sense(p.x, p.y));
    const total = sensors.reduce((sum, value) => sum + value, 0);

    let { error, lastSide, lostFor } = robot;
    let turn;
    let speed;

    if (total > 0.25) {
        const seen = sensors.reduce((sum, value, i) => sum + value * SENSOR_OFFSETS[i], 0) / total / 14;
        turn = KP * seen + (KD * (seen - error)) / dt;
        turn = Math.max(-MAX_TURN, Math.min(MAX_TURN, turn));
        speed = topSpeed * (1 - 0.5 * Math.min(1, Math.abs(seen)));
        error = seen;
        if (Math.abs(seen) > 0.08) lastSide = Math.sign(seen);
        lostFor = 0;
    } else {
        // Lost the line: turn on the spot towards the side that saw it last.
        turn = PIVOT_TURN * lastSide;
        speed = 0;
        lostFor += dt;
    }

    const heading = robot.heading + turn * dt;
    return {
        x: robot.x + Math.cos(heading) * speed * dt,
        y: robot.y + Math.sin(heading) * speed * dt,
        heading, error, lastSide, lostFor, sensors,
    };
};

export const needsRescue = (robot) => robot.lostFor > RESCUE_AFTER;

// ---- Lines ----

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const lineLength = (points) =>
    points.reduce((sum, p, i) => (i ? sum + distance(p, points[i - 1]) : 0), 0);

// Drops points that are closer than `gap`, so a slow hand doesn't leave a jagged line.
export const thinPoints = (points, gap = 12) =>
    points.reduce((kept, p) => {
        if (!kept.length || distance(p, kept[kept.length - 1]) >= gap) kept.push(p);
        return kept;
    }, []);

export const isLoop = (points, reach = 60) =>
    points.length > 5 && lineLength(points) > reach * 4 && distance(points[0], points[points.length - 1]) < reach;

const round = (n) => Math.round(n * 10) / 10;

// A smooth SVG path through every point (Catmull-Rom converted to Bézier curves).
export const smoothPath = (points, closed = false) => {
    if (points.length < 2) return '';
    const at = (i) => {
        const n = points.length;
        return closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))];
    };
    const segments = closed ? points.length : points.length - 1;
    let d = `M${round(points[0].x)} ${round(points[0].y)}`;
    for (let i = 0; i < segments; i++) {
        const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        d += `C${round(p1.x + (p2.x - p0.x) / 6)} ${round(p1.y + (p2.y - p0.y) / 6)} `
            + `${round(p2.x - (p3.x - p1.x) / 6)} ${round(p2.y - (p3.y - p1.y) / 6)} `
            + `${round(p2.x)} ${round(p2.y)}`;
    }
    return closed ? `${d}Z` : d;
};

export const startOfLine = (points) => ({
    x: points[0].x,
    y: points[0].y,
    heading: Math.atan2(points[1].y - points[0].y, points[1].x - points[0].x),
});

export const nearestStart = (points, { x, y }) => {
    let best = 0;
    points.forEach((p, i) => { if (distance(p, { x, y }) < distance(points[best], { x, y })) best = i; });
    const i = Math.min(best, points.length - 2);
    return startOfLine([points[i], points[i + 1]]);
};
