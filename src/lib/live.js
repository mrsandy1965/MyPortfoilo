import { create } from 'zustand';

// What the robot is doing right now. It changes 60 times a second, so it lives outside React:
// the mat writes it and the Robot lab reads it on each frame.
const HISTORY = 360;
export const live = { robot: null, samples: [], offsets: new Float32Array(HISTORY), at: 0 };

export const recordOffset = (value) => {
    live.offsets[live.at % HISTORY] = value;
    live.at += 1;
};

// The slower facts, updated a few times a second.
const empty = { covered: 0, lapTime: 0, lastLap: null, bestLap: null, miss: 0, station: null };
export const useRun = create((set) => ({
    ...empty,
    report: (facts) => set(facts),
    restart: () => set(empty),
}));

const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// A point on the line some way ahead of the robot, with no other part of the line close by.
export const spotAhead = ({ robot, samples } = live) => {
    if (!robot || !samples.length) return null;
    const n = samples.length;
    const here = samples.reduce((best, p, i) => (far(p, robot) < far(samples[best], robot) ? i : best), 0);
    const next = samples[(here + 3) % n];
    const way = Math.cos(robot.heading) * (next.x - samples[here].x) + Math.sin(robot.heading) * (next.y - samples[here].y) >= 0 ? 1 : -1;
    const gap = Math.min(18, Math.floor(n / 4));
    const spots = Array.from({ length: n - gap * 2 }, (_, i) => (((here + way * (i + gap)) % n) + n) % n);
    const clear = (i) => samples.every((p, j) => {
        const apart = Math.abs(i - j);
        return Math.min(apart, n - apart) < 14 || far(p, samples[i]) > 70;
    });
    const spot = samples[spots.find(clear) ?? spots[0] ?? here];
    return { x: spot.x, y: spot.y };
};
