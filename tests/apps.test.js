import { describe, expect, it, vi } from 'vitest';
import { KINDS, canConnect, runFlow, starterFlow } from '../src/lib/flow.js';
import { CAR, ROAD, clampToRoad, newRace, playerY, scoreOf, stepRace } from '../src/lib/racer.js';
import { bestLine, descendOnce, errorOf, errorsAt, makePoints } from '../src/lib/regression.js';
import { missionSlots } from '../src/lib/mission.js';
import { buildMenus } from '../src/lib/menus.js';
import { buildNotices } from '../src/lib/notices.js';
import { describeProject, featuredOf } from '../src/lib/sites.js';
import { layerOf, techIn } from '../src/lib/stack.js';
import { fit } from '../src/store/window.js';
import { ago } from '../src/lib/github.js';
import { contributions, linkOf } from '../src/data/contributions.js';
import { apps } from '../src/constants/index.js';

const project = (values) => ({ id: 1, name: 'Shop', link: 'https://shop.example/', imageUrl: '/shop.png', techStack: ['React.js', 'Express'], ...values });

describe('NextFlow mini', () => {
    it('gives the starter flow its answer', async () => {
        const results = await runFlow(starterFlow());
        expect(results.n5.output).toBe('IDEAS START SMALL.\nCONNECTED STEPS MAKE THEM WORK.\n8 words\nConnected');
    });

    it('runs branches together and waits for all of them', async () => {
        vi.useFakeTimers();
        const flow = starterFlow();
        const running = new Set();
        let most = 0;
        const done = runFlow(flow, {
            pause: () => new Promise((resolve) => setTimeout(resolve, 100)),
            clock: () => Date.now(),
            report: (id, { state }) => { if (state === 'running') running.add(id); else running.delete(id); most = Math.max(most, running.size); },
        });
        await vi.runAllTimersAsync();
        const results = await done;
        vi.useRealTimers();
        expect(most).toBe(3);
        expect(results.n5.start).toBe(200);
        expect(results.n5.end).toBe(300);
    });

    it('refuses circles, repeats and wrong ends', () => {
        const flow = starterFlow();
        expect(canConnect(flow, 'n2', 'n3')).toBe(true);
        expect(canConnect(flow, 'n1', 'n2')).toBe(false);
        expect(canConnect(flow, 'n2', 'n2')).toBe(false);
        expect(canConnect(flow, 'n2', 'n1')).toBe(false);
        expect(canConnect(flow, 'n5', 'n2')).toBe(false);
        expect(canConnect({ nodes: flow.nodes, edges: [...flow.edges, { from: 'n2', to: 'n3' }] }, 'n3', 'n2')).toBe(false);
    });

    it('leaves steps without an input alone', async () => {
        const results = await runFlow({ nodes: [{ id: 'n1', kind: 'count' }], edges: [] });
        expect(results.n1.state).toBe('idle');
        expect(KINDS.keep.work('a cat\na dog', { word: 'Cat' })).toBe('a cat');
    });
});

describe('Car Racer', () => {
    const drive = (race, seconds, random) => {
        for (let t = 0; t < seconds; t += 1 / 60) race = stepRace(race, 1 / 60, random);
        return race;
    };

    it('keeps the car on the road', () => {
        expect(clampToRoad(-50)).toBe(ROAD.x);
        expect(clampToRoad(999)).toBe(ROAD.x + ROAD.w - CAR.w);
    });

    it('crashes into a car in the way, and stops', () => {
        const race = drive(newRace(), 8, () => 0.5);
        expect(race.crashed).toBe(true);
        expect(stepRace(race, 1)).toBe(race);
        expect(race.cars.some((car) => Math.abs(car.y - playerY) < CAR.h)).toBe(true);
    });

    it('scores distance and overtaking like the phone game', () => {
        const race = drive({ ...newRace(), x: ROAD.x, target: ROAD.x }, 10, () => 0.99);
        expect(race.crashed).toBe(false);
        expect(race.distance).toBeCloseTo(7.5, 0);
        expect(race.overtakes).toBeGreaterThan(2);
        expect(scoreOf({ distance: 10, overtakes: 2 })).toBe(80);
    });
});

describe('Linear Regression', () => {
    it('finds the line the points were made from', () => {
        const { m, b } = bestLine(makePoints({ noise: 0 }));
        expect(m).toBeCloseTo(2);
        expect(b).toBeCloseTo(3);
        expect(errorOf(makePoints({ noise: 0 }), { m: 2, b: 3 })).toBeCloseTo(0);
    });

    it('steps down to the best line with a small rate, and away with a big one', () => {
        const points = makePoints();
        let line = { m: 0, b: 0 };
        for (let i = 0; i < 4000; i++) line = descendOnce(points, line, 0.01);
        expect(line.m).toBeCloseTo(bestLine(points).m, 2);
        const errors = errorsAt(points, 0.1);
        expect(errors.at(-1)).toBeGreaterThan(errors[0]);
        expect(errorsAt(points, 0.01).at(-1)).toBeLessThan(5);
    });

    it('makes the same points for the same seed, and adds two outliers', () => {
        expect(makePoints({ seed: 7 })).toEqual(makePoints({ seed: 7 }));
        expect(makePoints({ outliers: true })).toHaveLength(52);
    });
});

describe('Mission Control', () => {
    it.each([1, 2, 3, 5, 9])('fits %i windows without overlap', (count) => {
        const view = { x: 0, y: 36, w: 1440, h: 770 };
        const rects = Array.from({ length: count }, (_, i) => ({ x: 200 + i * 28, y: 50 + i * 28, w: 900, h: 620 }));
        const boxes = missionSlots(rects, view).map(({ scale, dx, dy }, i) => {
            const { x, y, w, h } = rects[i];
            return { left: x + dx + (w * (1 - scale)) / 2, top: y + dy + (h * (1 - scale)) / 2, w: w * scale, h: h * scale };
        });
        boxes.forEach((a, i) => {
            expect(a.left).toBeGreaterThanOrEqual(view.x);
            expect(a.top).toBeGreaterThanOrEqual(view.y);
            expect(a.left + a.w).toBeLessThanOrEqual(view.w);
            expect(a.top + a.h).toBeLessThanOrEqual(view.y + view.h);
            boxes.slice(i + 1).forEach((b) => {
                expect(a.left + a.w <= b.left || b.left + b.w <= a.left || a.top + a.h <= b.top || b.top + b.h <= a.top).toBe(true);
            });
        });
    });
});

describe('windows', () => {
    it('stay on the screen when the system changes', () => {
        const view = { x: 72, y: 32, w: 900, h: 600 };
        expect(fit({ x: 0, y: 0, w: 1000, h: 300 }, view)).toEqual({ x: 72, y: 32, w: 900, h: 300 });
        expect(fit({ x: 800, y: 500, w: 400, h: 400 }, view)).toEqual({ x: 572, y: 232, w: 400, h: 400 });
    });
});

describe('menus', () => {
    const ctx = (front, more) => ({
        front, apps, windows: front ? { [front]: { open: true } } : {}, name: 'Sandesh Lendve', tour: () => {}, system: { id: 'macos', overview: 'Mission Control' },
        prefs: { finderView: 'icons' }, send: vi.fn(), openWindow: vi.fn(), ...more,
    });
    const titles = (front) => buildMenus(ctx(front)).map(({ title }) => title);

    it('changes with the front app', () => {
        expect(titles(null)).toEqual(['Sandesh Lendve', 'Desktop', 'File', 'View', 'Window']);
        expect(titles('terminal')).toContain('Shell');
        expect(titles('racer')).toContain('Game');
    });

    it('only offers a live site that works', () => {
        const file = (item) => buildMenus(ctx('projects', { project: item })).find(({ id }) => id === 'file').items;
        const down = describeProject(project({ link: 'https://event-management-system-lemon-phi.vercel.app/' }));
        expect(file(describeProject(project()))[1].disabled).toBe(false);
        expect(file(down)[1].disabled).toBe(true);
    });
});

describe('sites, notices and tags', () => {
    it('hides a site that is down and features one that works', () => {
        const items = [project({ link: 'https://event-management-system-lemon-phi.vercel.app/' }), project({ name: 'Works' })].map(describeProject);
        expect(items[0].live).toBeUndefined();
        expect(featuredOf(items, 0).title).toBe('Works');
        expect(featuredOf([])).toBeNull();
        expect(buildNotices(items).find(({ id }) => id === 'browser').open).toEqual(['browser', 'works']);
        expect(buildNotices([]).some(({ id }) => id === 'browser')).toBe(false);
        expect(describeProject(project({ link: 'https://webs-jyoti-corporate-training.vercel.app/' })).framed).toBe(false);
    });

    it('opens only apps that exist', () => {
        buildNotices([describeProject(project())]).forEach(({ open }) => expect(apps.some(({ id }) => id === open[0])).toBe(true));
    });

    it('lists each technology once, the most used first', () => {
        expect(techIn([project({ techStack: ['Express', 'React'] }), project({ techStack: ['React.js'] })])).toEqual(['React', 'Express']);
        expect(layerOf('React')).toBe('browser');
        expect(layerOf('Something new')).toBe('other');
    });

    it('says how long ago', () => {
        const now = Date.parse('2026-12-23T12:00:00Z');
        expect(ago('2026-12-23T09:30:00Z', now)).toBe('2 hours ago');
        expect(ago('2026-12-22T09:30:00Z', now)).toBe('yesterday');
    });

    it('links every contribution to its pull request', () => {
        contributions.forEach((item) => expect(linkOf(item)).toMatch(/^https:\/\/github\.com\/(Automattic\/mongoose|axios\/axios)\/pull\/\d+$/));
    });
});
