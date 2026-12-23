import { memo, useEffect, useRef } from 'react';

// The desktop pictures, all drawn here. Each system starts with its own.
const WIDTH = 1600;
const HEIGHT = 1000;
const range = (count, make) => Array.from({ length: count }, (_, i) => make(i));

const Fade = ({ id, stops, ...box }) => (
    <linearGradient id={id} {...box}>{stops.map(([offset, color, opacity = 1]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />)}</linearGradient>
);

// A part that follows the pointer a little. The nearer it is, the more it moves.
const Layer = ({ depth, children }) => <g className="layer" style={{ '--depth': depth }}>{children}</g>;

/* Dunes: slopes that catch the last light on one side. */
const DUNES = [['#e9b797', '#b07d93'], ['#cc9194', '#7f5a8c'], ['#a06f92', '#574683'], ['#705592', '#3a3470'], ['#4a427c', '#242652'], ['#2d2f5e', '#121530']];
const dune = (i) => {
    const base = 700 + i * 52;
    const line = range(81, (k) => {
        const x = -40 + (k / 80) * (WIDTH + 80);
        const y = base - (92 - i * 8) * Math.sin(x / (330 - i * 14) + i * 1.9) - 26 * Math.sin(x / 191 + i * 3.1);
        return `${x} ${y.toFixed(1)}`;
    });
    return `M-40 ${HEIGHT + 90}L${line.join('L')}L${WIDTH + 40} ${HEIGHT + 90}z`;
};
const Waves = () => (
    <>
        <defs>
            <Fade id="w-sky" x1="0" y1="0" x2="0.3" y2="1" stops={[[0, '#1b2349'], [0.4, '#3d4577'], [0.62, '#8d7094'], [0.8, '#eebb9b']]} />
            {DUNES.map(([light, deep], i) => <Fade key={light} id={`w-${i}`} x1="0.1" y1="0" x2="0.5" y2="1" stops={[[0, light], [0.7, deep]]} />)}
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#w-sky)" />
        {DUNES.map(([light], i) => <Layer key={light} depth={(i + 1) / DUNES.length}><path className="rise" style={{ '--i': i }} d={dune(i)} fill={`url(#w-${i})`} /></Layer>)}
    </>
);

/* Ribbons: one band of light, folded over itself. */
const ribbon = (i) => {
    const t = i / 21;
    return `M${-60 + t * 40} ${1080 - t * 250}C${420 + t * 220} ${1060 - t * 520} ${560 + t * 330} ${470 + t * 480} ${980 + t * 190} ${560 - t * 90}S${1420 + t * 90} ${90 + t * 420} ${1680} ${-40 + t * 330}`;
};
const Ribbons = () => (
    <>
        <defs>
            <Fade id="r-back" x1="0" y1="0" x2="1" y2="1" stops={[[0, '#062a66'], [0.55, '#0b4fae'], [1, '#0a2f78']]} />
            <Fade id="r-band" x1="0" y1="1" x2="1" y2="0" stops={[[0, '#1258c9', 0.1], [0.35, '#2f8dff', 0.75], [0.62, '#a5e1ff', 0.95], [1, '#4d7dff', 0.5]]} />
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#r-back)" />
        <Layer depth={0.7}><g fill="none" stroke="url(#r-band)">{range(22, (i) => <path key={i} d={ribbon(i)} strokeWidth={4 + 26 * Math.sin((i / 21) * Math.PI)} opacity={0.35 + 0.4 * Math.sin((i / 21) * Math.PI)} />)}</g></Layer>
    </>
);

/* Contours: the height lines of a map. */
const contour = (cx, cy, r, turn) => {
    const points = range(73, (k) => {
        const a = (k / 72) * Math.PI * 2;
        const wobble = 1 + 0.16 * Math.sin(a * 2 + turn) + 0.1 * Math.sin(a * 3 - turn * 1.7) + 0.045 * Math.sin(a * 5 + r / 170);
        return `${(cx + Math.cos(a) * r * wobble * 1.25).toFixed(1)} ${(cy + Math.sin(a) * r * wobble).toFixed(1)}`;
    });
    return `M${points.join('L')}z`;
};
const Contours = () => (
    <>
        <defs><Fade id="c-back" x1="0" y1="0" x2="1" y2="1" stops={[[0, '#2a0a2c'], [0.55, '#6b1a4c'], [1, '#d6491f']]} /></defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#c-back)" />
        <Layer depth={0.6}><g fill="#ffb27a" fillOpacity="0.045" stroke="#ffc9a6" strokeOpacity="0.28" strokeWidth="1.5">
            {range(13, (i) => <path key={i} d={contour(1130, 640, 60 + i * 52, 0.6)} />)}
            {range(7, (i) => <path key={i} d={contour(240, 900, 40 + i * 46, 2.4)} />)}
        </g></Layer>
    </>
);

/* Bubbles: soft glass balls. */
const BALLS = [[1090, 230, 210, '#d9a9bd', '#9a5b86'], [560, 300, 150, '#ecc9a4', '#bd7f72'], [720, 700, 330, '#8ba6d6', '#3f569f'], [1010, 860, 190, '#ab9ad4', '#5f4c9c']];
const Bubbles = () => (
    <>
        <defs>
            <Fade id="b-back" x1="0" y1="0" x2="0.4" y2="1" stops={[[0, '#1e2a5c'], [0.5, '#46417f'], [1, '#171b42']]} />
            {BALLS.map(([, , r, light, deep]) => <radialGradient key={r} id={`b-${r}`} cx="0.32" cy="0.26" r="0.85"><stop offset="0" stopColor={light} /><stop offset="1" stopColor={deep} /></radialGradient>)}
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#b-back)" />
        {BALLS.map(([x, y, r]) => <circle key={r} cx={x} cy={y} r={r} fill={`url(#b-${r})`} opacity="0.86" />)}
    </>
);

/* Shapes: cut paper, a few calm colours. */
const flower = (cx, cy, r, petals) => {
    const points = range(121, (k) => {
        const a = (k / 120) * Math.PI * 2;
        const at = r * (1 + 0.09 * Math.cos(a * petals));
        return `${(cx + Math.cos(a) * at).toFixed(1)} ${(cy + Math.sin(a) * at).toFixed(1)}`;
    });
    return `M${points.join('L')}z`;
};
const Shapes = () => (
    <>
        <rect width={WIDTH} height={HEIGHT} fill="#14312f" />
        <path d={flower(1040, 210, 230, 12)} fill="#1f4a45" />
        <rect x="380" y="330" width="560" height="250" rx="125" transform="rotate(-32 660 455)" fill="#2b615a" />
        <path d={flower(620, 830, 210, 8)} fill="#c79a55" />
        <rect x="860" y="600" width="330" height="330" rx="90" transform="rotate(18 1025 765)" fill="#a35a47" />
        <circle cx="1330" cy="560" r="130" fill="#7fa89b" />
    </>
);

/* Hills: the flat-topped ridges around Pune, one behind another. */
const ridge = (base, height, seed, flat) => {
    const points = range(81, (i) => {
        const x = (i / 80) * WIDTH;
        const wave = Math.sin(x / 210 + seed) * 0.55 + Math.sin(x / 93 + seed * 2.3) * 0.28 + Math.sin(x / 47 + seed * 4.1) * 0.1;
        return `${x.toFixed(0)} ${(base - Math.min(flat, wave) * height).toFixed(1)}`;
    });
    return `M0 ${HEIGHT}L${points.join('L')}L${WIDTH} ${HEIGHT}z`;
};
const RIDGES = [[ridge(470, 150, 0.4, 0.42), '#6d9aa6'], [ridge(545, 130, 2.2, 0.5), '#4b8590'], [ridge(610, 105, 4.4, 0.36), '#2f7371'], [ridge(690, 90, 1.3, 0.6), '#1e6355'], [ridge(800, 60, 5.4, 1), '#164b3f']];
const Hills = () => (
    <>
        <defs>
            <Fade id="h-sky" x1="0" y1="0" x2="0.35" y2="1" stops={[[0, '#1f5a86'], [0.6, '#7fb3b8']]} />
            <radialGradient id="h-sun"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#h-sky)" />
        <ellipse cx="1010" cy="430" rx="620" ry="420" fill="url(#h-sun)" />
        <circle cx="1010" cy="352" r="46" fill="#fff3d6" />
        {RIDGES.map(([d, fill]) => <path key={fill} d={d} fill={fill} />)}
    </>
);

const SCENES = { waves: Waves, ribbons: Ribbons, contours: Contours, bubbles: Bubbles, shapes: Shapes, hills: Hills };

const EASE = 0.07;

const Wallpaper = memo(({ scene, still }) => {
    const Scene = SCENES[scene];
    const ref = useRef(null);
    useEffect(() => {
        if (still || !window.matchMedia('(pointer: fine)').matches) return;
        let frame = 0;
        let x = 0;
        let to = 0;
        const step = () => {
            x += (to - x) * EASE;
            const done = Math.abs(to - x) < 0.002;
            ref.current.style.setProperty('--x', (done ? to : x).toFixed(4));
            frame = done ? 0 : requestAnimationFrame(step);
        };
        const move = (e) => {
            if (e.target.closest?.('.window')) return; // nothing drifts while someone works in a window
            to = 1 - (2 * e.clientX) / window.innerWidth;
            frame ||= requestAnimationFrame(step);
        };
        window.addEventListener('pointermove', move);
        return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(frame); };
    }, [still]);
    return (
        <svg ref={ref} className="wallpaper" data-scene={scene} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Scene /></svg>
    );
});

export default Wallpaper;
