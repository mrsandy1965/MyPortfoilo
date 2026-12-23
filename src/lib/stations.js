import { techOf } from './stack.js';
import { slugify, splitProjectName } from './text.js';

// The stops along the line: real projects from the database, and highlights from the résumé in between.
export const buildStations = (projects, experience) => {
    const work = projects.map((project) => {
        const { title, subtitle } = splitProjectName(project.name);
        return {
            id: `project-${project.id}`, title, kind: 'Project',
            text: subtitle || techOf(project).slice(0, 4).join(', '),
            image: project.imageUrl, open: ['projects', slugify(title)],
        };
    });
    const past = experience.filter((entry) => entry.stop).map((entry) => ({
        id: slugify(entry.title), title: entry.stop, kind: entry.dates, text: entry.note, open: ['about', slugify(entry.title)],
    }));
    const stops = [];
    for (let i = 0; i < Math.max(work.length, past.length); i++) {
        if (past[i]) stops.push(past[i]);
        if (work[i]) stops.push(work[i]);
    }
    return stops;
};

const overlap = (a, b) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
    * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

// Finds a clear spot beside each stop for its name or card: off the line, off the text and off the other names.
// `gaps` are the distances to try, and `ahead` holds points the robot is about to drive over, which matter more than the rest of the line.
export const placeLabels = (stops, samples, blocks, view, { ahead = [], gaps = [18, 40] } = {}) => {
    const taken = [...blocks];
    return stops.map(({ x, y, w, h }) => {
        const spots = gaps.flatMap((gap, ring) => [
            [gap, -h / 2], [-w - gap, -h / 2], [-w / 2, gap], [-w / 2, -h - gap],
            [gap * 0.7, gap * 0.6], [gap * 0.7, -h - gap * 0.6], [-w - gap * 0.7, gap * 0.6], [-w - gap * 0.7, -h - gap * 0.6],
        ].map(([dx, dy], order) => {
            const box = { x: x + dx, y: y + dy, w, h };
            const near = { x: box.x - 8, y: box.y - 5, w: w + 16, h: h + 10 };
            const inside = (p) => p.x > near.x && p.x < near.x + near.w && p.y > near.y && p.y < near.y + near.h;
            const outside = w * h - overlap(box, view);
            const cost = samples.filter(inside).length * 90 + ahead.filter(inside).length * 400 + outside * 40
                + taken.reduce((sum, other) => sum + overlap(near, other), 0) * 30 + order * 6 + ring * 500;
            return { box, cost };
        }));
        const { box } = spots.reduce((best, spot) => (spot.cost < best.cost ? spot : best));
        taken.push(box);
        return { x: Math.round(box.x), y: Math.round(box.y) };
    });
};
