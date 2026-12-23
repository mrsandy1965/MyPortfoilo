import { describe, expect, it } from 'vitest';
import { placeLabels } from '../src/lib/stations.js';
import {
    FIRST_TRY, TAPE_WIDTH, createRobot, isLoop, lineLength, nearestStart, needsRescue, smoothPath, startOfLine, stepRobot, thinPoints,
} from '../src/lib/robot.js';

const DT = 1 / 120;
const drive = (robot, sense, seconds, options, watch = () => {}) => {
    for (let i = 0; i < seconds / DT; i++) { robot = stepRobot(robot, sense, DT, options); watch(robot); }
    return robot;
};

// A round line with a radius of 120.
const ring = (x, y) => (Math.abs(Math.hypot(x, y) - 120) < TAPE_WIDTH / 2 ? 1 : 0);

describe('the robot', () => {
    it.each([40, 110, 240])('stays on a curved line at speed %i', (speed) => {
        let worst = 0;
        let turned = 0;
        let last = null;
        drive(createRobot({ x: 120, y: 0, heading: Math.PI / 2 }), ring, 30, { speed }, (r) => {
            worst = Math.max(worst, Math.abs(Math.hypot(r.x, r.y) - 120));
            const angle = Math.atan2(r.y, r.x);
            if (last !== null) turned += Math.atan2(Math.sin(angle - last), Math.cos(angle - last));
            last = angle;
        });
        expect(worst).toBeLessThan(16);
        expect(turned).toBeGreaterThan(Math.PI * 2);
    });

    it('turns round at the end of a line and comes back', () => {
        const segment = (x, y) => (Math.abs(y) < TAPE_WIDTH / 2 && x > 0 && x < 400 ? 1 : 0);
        let farthest = 0;
        const robot = drive(createRobot({ x: 200, y: 0 }), segment, 7, { speed: 110 }, (r) => { farthest = Math.max(farthest, r.x); });
        expect(farthest).toBeGreaterThan(370);
        expect(robot.x).toBeLessThan(farthest - 50);
    });

    // Tape along straight strokes between the corners.
    const strokes = (corners) => (x, y) => corners.slice(1).some((b, i) => {
        const a = corners[i];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / length ** 2));
        return Math.hypot(x - a.x - t * (b.x - a.x), y - a.y - t * (b.y - a.y)) < TAPE_WIDTH / 2;
    }) ? 1 : 0;

    it('takes a sharp corner instead of driving back the way it came', () => {
        const corners = [{ x: 0, y: 0 }, { x: 150, y: 300 }, { x: 300, y: 0 }];
        let arrived = false;
        drive(createRobot({ x: 0, y: 0, heading: Math.atan2(300, 150) }), strokes(corners), 12, {}, (r) => {
            if (Math.hypot(r.x - 300, r.y) < 30) arrived = true;
        });
        expect(arrived).toBe(true);
    });

    it('goes round an obstacle and carries on along the line', () => {
        const straight = (x, y) => (Math.abs(y) < TAPE_WIDTH / 2 ? 1 : 0);
        const obstacle = { x: 200, y: 0 };
        let closest = Infinity;
        const robot = drive(createRobot({ x: 0, y: 0 }), straight, 8, { obstacle }, (r) => {
            closest = Math.min(closest, Math.hypot(r.x - obstacle.x, r.y - obstacle.y));
        });
        expect(closest).toBeGreaterThan(30);
        expect(robot.x).toBeGreaterThan(400);
        expect(robot.mode).toBe('follow');
    });

    it('wobbles more without tuning', () => {
        const miss = (tuning) => {
            let total = 0;
            drive(createRobot({ x: 120, y: 0, heading: Math.PI / 2 }), ring, 10, { speed: 200, tuning }, (r) => { total += Math.abs(r.error); });
            return total;
        };
        expect(miss(FIRST_TRY)).toBeGreaterThan(miss(undefined) * 1.2);
    });

    it('asks for help when there is no line', () => {
        const robot = drive(createRobot({ x: 0, y: 0 }), () => 0, 5);
        expect(needsRescue(robot)).toBe(true);
        expect([robot.x, robot.y]).toEqual([0, 0]);
    });
});

describe('lines', () => {
    const square = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }];

    it('measures and thins points', () => {
        expect(lineLength(square)).toBe(300);
        expect(thinPoints([{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 20, y: 0 }])).toEqual([{ x: 0, y: 0 }, { x: 20, y: 0 }]);
    });

    it('closes a line only when its ends meet', () => {
        const loop = [...square, { x: 0, y: 60 }, { x: 0, y: 20 }];
        expect(isLoop(loop)).toBe(true);
        expect(isLoop([...square, { x: 0, y: 200 }, { x: 0, y: 300 }])).toBe(false);
    });

    it('draws a path through the points', () => {
        expect(smoothPath([])).toBe('');
        expect(smoothPath(square, true).endsWith('Z')).toBe(true);
        expect(smoothPath(square).match(/C/g)).toHaveLength(3);
    });

    it('starts along the line', () => {
        expect(startOfLine(square)).toEqual({ x: 0, y: 0, heading: 0 });
        expect(nearestStart(square, { x: 105, y: 95 })).toMatchObject({ x: 100, y: 100 });
        expect(nearestStart(square, { x: 0, y: 101 })).toMatchObject({ x: 100, y: 100 });
    });
});

describe('stops', () => {
    it('puts names clear of the line and of each other', () => {
        const samples = Array.from({ length: 60 }, (_, i) => ({ x: 200 + i * 10, y: 300 }));
        const size = { w: 100, h: 24 };
        const [a, b] = placeLabels([{ ...samples[20], ...size }, { ...samples[24], ...size }], samples, [], { x: 0, y: 0, w: 1000, h: 600 });
        for (const spot of [a, b]) expect(spot.y > 300 || spot.y + 24 < 300).toBe(true);
        expect(Math.abs(a.x - b.x) >= 100 || Math.abs(a.y - b.y) >= 24).toBe(true);
    });
});
