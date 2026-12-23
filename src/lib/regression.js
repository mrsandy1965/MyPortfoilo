// The sums behind the Linear Regression app: the same line, error and gradient descent as the Python original.
export const TRUE_LINE = { m: 2, b: 3 };

const randomFrom = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Points around y = 2x + 3. The outliers are the original's two.
export const makePoints = ({ seed = 42, count = 50, noise = 1, outliers = false } = {}) => {
    const random = randomFrom(seed);
    const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    const points = Array.from({ length: count }, (_, i) => {
        const x = count > 1 ? (i / (count - 1)) * 10 : 5;
        return { x, y: TRUE_LINE.m * x + TRUE_LINE.b + normal() * noise };
    });
    return outliers ? [...points, { x: 2, y: 30 }, { x: 8, y: -10 }] : points;
};

export const errorOf = (points, { m, b }) => points.reduce((sum, { x, y }) => sum + (y - m * x - b) ** 2, 0) / points.length;

// The exact answer, to compare with.
export const bestLine = (points) => {
    const n = points.length;
    const mx = points.reduce((sum, { x }) => sum + x, 0) / n;
    const my = points.reduce((sum, { y }) => sum + y, 0) / n;
    const spread = points.reduce((sum, { x }) => sum + (x - mx) ** 2, 0);
    const m = spread ? points.reduce((sum, { x, y }) => sum + (x - mx) * (y - my), 0) / spread : 0;
    return { m, b: my - m * mx };
};

export const descendOnce = (points, { m, b }, rate) => {
    const n = points.length;
    const dm = (-2 * points.reduce((sum, { x, y }) => sum + x * (y - m * x - b), 0)) / n;
    const db = (-2 * points.reduce((sum, { x, y }) => sum + (y - m * x - b), 0)) / n;
    return { m: m - rate * dm, b: b - rate * db };
};

// The error after every step, starting from a flat line.
export const errorsAt = (points, rate, steps = 50) => {
    let line = { m: 0, b: 0 };
    return Array.from({ length: steps }, () => {
        const error = errorOf(points, line);
        line = descendOnce(points, line, rate);
        return error;
    });
};
