// The lines a visitor can pick, as fractions of the free area. The first one is on the mat on arrival.
const DESK = [
    [0.07, 0.70], [0.17, 0.62], [0.27, 0.72], [0.36, 0.83], [0.47, 0.78], [0.50, 0.64],
    [0.60, 0.56], [0.69, 0.66], [0.79, 0.74], [0.85, 0.60], [0.77, 0.47], [0.70, 0.36],
    [0.76, 0.22], [0.70, 0.10], [0.62, 0.17], [0.61, 0.34], [0.54, 0.50], [0.40, 0.56],
    [0.36, 0.69], [0.26, 0.82], [0.13, 0.84],
];
const PHONE = [
    [0.08, 0.45], [0.18, 0.08], [0.36, 0.12], [0.52, 0.42], [0.68, 0.62], [0.78, 0.42],
    [0.72, 0.10], [0.92, 0.10], [0.95, 0.55], [0.86, 0.94], [0.58, 0.92], [0.38, 0.72], [0.16, 0.92],
];

const eight = Array.from({ length: 24 }, (_, i) => {
    const t = (i / 24) * Math.PI * 2;
    return [0.5 + 0.42 * Math.cos(t), 0.5 + 0.62 * Math.sin(t) * Math.cos(t) * 1.3];
});

// Straight runs with corners the robot has to stop and look around for.
const between = (corners) => corners.flatMap(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % corners.length];
    return Array.from({ length: 6 }, (_, k) => [x + ((nx - x) * k) / 6, y + ((ny - y) * k) / 6]);
});
const corners = between([[0.04, 0.9], [0.24, 0.15], [0.4, 0.75], [0.56, 0.15], [0.72, 0.75], [0.96, 0.1], [0.96, 0.95]]);

export const TRACKS = [
    { id: 'original', title: 'Original' },
    { id: 'eight', title: 'Figure eight' },
    { id: 'corners', title: 'Sharp corners' },
];

export const buildTrack = (id, area, phone) => {
    const shape = { eight, corners }[id] ?? (phone ? PHONE : DESK);
    // The practice lines keep clear of the name on a desktop; on a phone the area is already clear.
    const box = phone || id === 'original' ? area
        : { x: area.x + area.w * 0.06, y: area.y + area.h * 0.52, w: area.w * 0.8, h: area.h * 0.3 };
    return shape.map(([x, y]) => ({ x: box.x + x * box.w, y: box.y + y * box.h }));
};
