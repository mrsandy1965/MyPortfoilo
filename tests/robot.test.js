import { describe, expect, it } from 'vitest';
import {
    TAPE_WIDTH, createRobot, isLoop, lineLength, nearestStart, needsRescue, smoothPath, startOfLine, stepRobot, thinPoints,
} from '../src/lib/robot.js';

const DT = 1 / 120;
const drive = (robot, sense, seconds, speed, watch = () => {}) => {
    for (let i = 0; i < seconds / DT; i++) { robot = stepRobot(robot, sense, DT, speed); watch(robot); }
    return robot;
};

// A round line with a radius of 120.
const ring = (x, y) => (Math.abs(Math.hypot(x, y) - 120) < TAPE_WIDTH / 2 ? 1 : 0);

describe('the robot', () => {
    it.each([40, 110, 240])('stays on a curved line at speed %i', (speed) => {
        let worst = 0;
        let turned = 0;
        let last = null;
        drive(createRobot({ x: 120, y: 0, heading: Math.PI / 2 }), ring, 30, speed, (r) => {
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
        const robot = drive(createRobot({ x: 200, y: 0 }), segment, 6, 110, (r) => { farthest = Math.max(farthest, r.x); });
        expect(farthest).toBeGreaterThan(370);
        expect(robot.x).toBeLessThan(farthest - 50);
    });

    it('asks for help when there is no line', () => {
        const robot = drive(createRobot({ x: 0, y: 0 }), () => 0, 4, 110);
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
