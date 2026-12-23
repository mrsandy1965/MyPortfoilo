// A small line follower: five sensors in front of two driven wheels, steered by a PD controller.
// It only knows what its sensors see, so it behaves like the real thing on any line it is given.

export const TAPE_WIDTH = 13;
export const TUNED = { kp: 8, kd: 0.4 };
export const FIRST_TRY = { kp: 14, kd: 0 };
export const SPEED = { min: 40, max: 240, normal: 120 };
export const OBSTACLE_RADIUS = 15;

// What each mode is called on screen.
export const DOING = {
    follow: 'Following the line',
    search: 'Lost the line, looking around for it',
    avoid: 'Going round the obstacle',
    rejoin: 'Finding the line again',
};

const SENSOR_REACH = 21; // from the wheel axle to the sensor bar
export const SENSOR_OFFSETS = [-14, -7, 0, 7, 14];
const SEES_LINE = 0.25;
const MAX_TURN = 9;
const MOTOR_LAG = 0.24; // seconds the wheels need to catch up with the steering
const PIVOT_TURN = 3.6;
const PIVOT_SPEED = 90;
const RESCUE_AFTER = 4; // seconds without a line
const TAIL = 30; // how far behind the robot its remembered direction is measured
const SAME_LINE = 0.6; // radians: closer than this to where it came from is the line it was already on
const LOOK_AHEAD = 48;
const CLEARANCE = OBSTACLE_RADIUS + 30;

const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

// `mode` is what the robot is doing: 'follow' the line, 'search' for it on the spot,
// 'avoid' an obstacle, or 'rejoin' the line on the far side of one.
export const createRobot = ({ x, y, heading = 0 }) => ({
    x, y, heading, mode: 'follow', error: 0, change: 0, steer: 0, turnRate: 0, lastSide: 1, lostFor: 0, sensors: [0, 0, 0, 0, 0],
    tail: { x: x - Math.cos(heading) * TAIL, y: y - Math.sin(heading) * TAIL },
    memo: null,
});

export const sensorPositions = ({ x, y, heading }) => {
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    return SENSOR_OFFSETS.map((side) => ({
        x: x + cos * SENSOR_REACH - sin * side,
        y: y + sin * SENSOR_REACH + cos * side,
    }));
};

const sum = (values) => values.reduce((a, b) => a + b, 0);

const obstacleAhead = (robot, obstacle) => {
    if (!obstacle) return false;
    const dx = obstacle.x - robot.x;
    const dy = obstacle.y - robot.y;
    return Math.hypot(dx, dy) < LOOK_AHEAD && Math.abs(wrap(Math.atan2(dy, dx) - robot.heading)) < 0.7;
};

const startSearch = (robot) => ({
    mode: 'search',
    memo: { from: Math.atan2(robot.y - robot.tail.y, robot.x - robot.tail.x), turned: 0, side: robot.lastSide },
});

// Each mode answers with the turn rate and speed it wants, and what to change about the robot.
const MODES = {
    follow: (robot, { sensors, dt, topSpeed, tuning, obstacle }) => {
        if (obstacleAhead(robot, obstacle)) {
            const angle = Math.atan2(robot.y - obstacle.y, robot.x - obstacle.x);
            // Go round on whichever side needs the smaller turn.
            const way = wrap(angle + Math.PI - robot.heading) >= 0 ? 1 : -1;
            return { mode: 'avoid', turn: 0, speed: 0, memo: { way, last: angle, swept: 0 } };
        }
        const total = sum(sensors);
        if (total <= SEES_LINE) return { ...startSearch(robot), turn: 0, speed: 0 };
        const error = sum(sensors.map((value, i) => value * SENSOR_OFFSETS[i])) / total / 14;
        const change = (error - robot.error) / dt;
        const wanted = tuning.kp * error + tuning.kd * change;
        return {
            turn: Math.max(-MAX_TURN, Math.min(MAX_TURN, wanted)),
            speed: topSpeed * (1 - 0.5 * Math.min(1, Math.abs(error))),
            error,
            change,
            lastSide: Math.abs(error) > 0.08 ? Math.sign(error) : robot.lastSide,
        };
    },

    // Turns on the spot. The line it arrived on only counts after a full turn finds nothing else,
    // which is how it takes a sharp corner without driving back the way it came.
    search: (robot, { sensors, dt }) => {
        const { from, side } = robot.memo;
        const turned = robot.memo.turned + PIVOT_TURN * dt;
        const fromStart = Math.abs(wrap(robot.heading - from));
        const newLine = fromStart < 1.6
            ? sum(sensors) > SEES_LINE
            : sensors[2] > 0.5 && (Math.PI - fromStart > SAME_LINE || turned > Math.PI * 2);
        if (newLine) return { mode: 'follow', turn: 0, speed: 0, memo: null, error: 0 };
        return { turn: PIVOT_TURN * side, speed: 0, instant: true, memo: { ...robot.memo, turned } };
    },

    // Circles the obstacle at a fixed distance until the line shows up behind it.
    avoid: (robot, { sensors, obstacle }) => {
        if (!obstacle) return { ...startSearch(robot), turn: 0, speed: 0 };
        const angle = Math.atan2(robot.y - obstacle.y, robot.x - obstacle.x);
        const distance = Math.hypot(robot.x - obstacle.x, robot.y - obstacle.y);
        const { way } = robot.memo;
        const swept = robot.memo.swept + wrap(angle - robot.memo.last) * way;
        if (swept > 1.7 && sum(sensors) > SEES_LINE) return { mode: 'rejoin', turn: 0, speed: PIVOT_SPEED, memo: { way, search: 45, ahead: 21 } };
        if (swept > 5.6) return { ...startSearch(robot), turn: 0, speed: 0 };
        const pull = Math.max(-1.2, Math.min(1.2, (distance - CLEARANCE) / 14));
        const wanted = angle + way * (Math.PI / 2 + pull);
        const turn = Math.max(-MAX_TURN, Math.min(MAX_TURN, wrap(wanted - robot.heading) * 9));
        return { turn, speed: PIVOT_SPEED * Math.max(0, 1 - Math.abs(turn) / MAX_TURN * 0.9), instant: true, memo: { way, last: angle, swept } };
    },

    rejoin: (robot, { sensors, dt }) => {
        const { way, search, ahead } = robot.memo;
        const moved = PIVOT_SPEED * dt;
        // Straight on until the middle sensor is over the line, then as far again as the wheels are behind it.
        if (search > 0) return { turn: 0, speed: PIVOT_SPEED, instant: true, memo: { way, ahead, search: sensors[2] > 0.5 ? 0 : search - moved } };
        if (ahead > 0) return { turn: 0, speed: PIVOT_SPEED, instant: true, memo: { way, search, ahead: ahead - moved } };
        const turned = (robot.memo.turned ?? 0) + PIVOT_TURN * dt;
        if (turned > 0.35 && sensors[2] > 0.5) return { mode: 'follow', turn: 0, speed: 0, memo: null, error: 0 };
        if (turned > Math.PI * 2) return { mode: 'follow', turn: 0, speed: 0, memo: null };
        return { turn: -PIVOT_TURN * way, speed: 0, instant: true, memo: { ...robot.memo, turned } };
    },
};

// `sense(x, y)` returns how much tape is under that point, from 0 to 1.
export const stepRobot = (robot, sense, dt, { speed: topSpeed = SPEED.normal, tuning = TUNED, obstacle = null } = {}) => {
    const sensors = sensorPositions(robot).map((p) => sense(p.x, p.y));
    const { turn, speed, instant, ...changes } = MODES[robot.mode](robot, { sensors, dt, topSpeed, tuning, obstacle });

    const turnRate = instant ? turn : robot.turnRate + (turn - robot.turnRate) * Math.min(1, dt / MOTOR_LAG);
    const heading = robot.heading + turnRate * dt;
    const x = robot.x + Math.cos(heading) * speed * dt;
    const y = robot.y + Math.sin(heading) * speed * dt;

    const reach = Math.hypot(x - robot.tail.x, y - robot.tail.y);
    const tail = reach > TAIL
        ? { x: x + ((robot.tail.x - x) * TAIL) / reach, y: y + ((robot.tail.y - y) * TAIL) / reach }
        : robot.tail;
    const seesLine = sum(sensors) > SEES_LINE;

    return {
        ...robot, ...changes, x, y, heading, turnRate, tail, sensors, steer: turn,
        lostFor: seesLine || robot.mode === 'avoid' ? 0 : robot.lostFor + dt,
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
