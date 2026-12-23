// The flat-topped hills around Pune, one ridge behind another. Drawn for this desktop.
const WIDTH = 1600;
const BOTTOM = 1000;

// Hills are waves with their tops cut off: the Sahyadri range is old lava, worn into steps.
const ridge = (base, height, seed, flat) => {
    const points = Array.from({ length: 81 }, (_, i) => {
        const x = (i / 80) * WIDTH;
        const wave = Math.sin(x / 210 + seed) * 0.55 + Math.sin(x / 93 + seed * 2.3) * 0.28 + Math.sin(x / 47 + seed * 4.1) * 0.1;
        const top = Math.min(flat, wave);
        return `${x.toFixed(0)} ${(base - top * height).toFixed(1)}`;
    });
    return `M0 ${BOTTOM}L${points.join('L')}L${WIDTH} ${BOTTOM}z`;
};

const RIDGES = [
    ridge(470, 150, 0.4, 0.42),
    ridge(545, 130, 2.2, 0.5),
    ridge(610, 105, 4.4, 0.36),
    ridge(690, 90, 1.3, 0.6),
    ridge(800, 60, 5.4, 1),
];
const STARS = Array.from({ length: 70 }, (_, i) => [((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * WIDTH, ((Math.sin(i * 78.233) * 12543.123) % 1 + 1) % 1 * 420, 0.6 + (i % 7) / 6]);

const Wallpaper = () => (
    <svg className="wallpaper" viewBox={`0 0 ${WIDTH} ${BOTTOM}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0.35" y2="1">
                <stop offset="0" className="sky-top" /><stop offset="0.6" className="sky-low" />
            </linearGradient>
            <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" className="sun-in" /><stop offset="0.35" className="sun-mid" /><stop offset="1" className="sun-out" />
            </radialGradient>
        </defs>
        <rect width={WIDTH} height={BOTTOM} fill="url(#sky)" />
        <g className="stars">{STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
        <ellipse cx="1010" cy="430" rx="620" ry="420" fill="url(#sun)" />
        <circle className="sun" cx="1010" cy="352" r="46" />
        {RIDGES.map((d, i) => <path key={d.slice(0, 40)} className={`ridge ridge-${i + 1}`} d={d} />)}
    </svg>
);

export default Wallpaper;
