import useSystem from '#lib/useSystem';

const gear = Array.from({ length: 8 }, (_, i) => `rotate(${i * 45} 32 32)`);

// Each app is a pair of colours and a drawing. The drawing gets `main`, `soft` and `cut` (what shows through it):
// white on a coloured tile, or the app's own colour where the tile is light or, as on Windows, missing.
// `tile: 'light'` is a pale tile, `tile: 'solid'` keeps its tile on every system.
const art = {
    projects: { colors: ['#6ab7f7', '#1f66cc'], draw: ({ main, soft }) => <>
        <path d="M12 20a4 4 0 0 1 4-4h10.5l5 5H48a4 4 0 0 1 4 4v8H12z" fill={soft} />
        <path d="M12 29a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v16a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill={main} />
    </> },
    about: { colors: ['#f7b77a', '#d9683a'], draw: ({ main }) => <>
        <circle cx="32" cy="23.5" r="9.5" fill={main} />
        <path d="M14 51c0-9.5 8-14.5 18-14.5S50 41.5 50 51z" fill={main} />
    </> },
    resume: { colors: ['#93a2c0', '#4a5a80'], draw: ({ main, cut }) => <>
        <path d="M21 10h15l11 11v30a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" fill={main} />
        <path d="M36 10v8a3 3 0 0 0 3 3h8z" fill={cut} opacity="0.45" />
        <path d="M24 31h17M24 38h17M24 45h10" stroke={cut} strokeWidth="3" strokeLinecap="round" /><circle cx="26" cy="22" r="3" fill={cut} />
    </> },
    browser: { colors: ['#36c3ff', '#0a63e0'], tile: 'light', draw: ({ main }) => <>
        <circle cx="32" cy="32" r="22" fill={main} />
        <path d="M10 32h44M32 10c-14 13-14 31 0 44M32 10c14 13 14 31 0 44" fill="none" stroke="#fff" strokeWidth="2" opacity="0.6" />
        <path d="m45 19-9 17-17 9 9-17z" fill="#fff" /><path d="m45 19-9 17-8-8z" fill="#ff5a36" />
    </> },
    flow: { colors: ['#ab92ee', '#5b3cbf'], draw: ({ main, soft }) => <>
        <path d="M22 32h9m0 0c5 0 3-13 9-13m-9 13c5 0 3 13 9 13" fill="none" stroke={soft} strokeWidth="3.5" />
        <rect x="11" y="24" width="15" height="16" rx="4.5" fill={main} /><rect x="38" y="11" width="15" height="16" rx="4.5" fill={main} /><rect x="38" y="37" width="15" height="16" rx="4.5" fill={main} />
    </> },
    racer: { colors: ['#4a5262', '#1a1e27'], tile: 'solid', draw: () => <>
        <path d="M23 4 11 60h42L41 4z" fill="#69738a" opacity="0.55" /><path d="M32 6v7M32 18v7" stroke="#fff" strokeWidth="2.5" opacity="0.8" />
        <path d="M22 33c1-5 3-7 10-7s9 2 10 7l4 4v13a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-1H25v1a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V37z" fill="#ff4b3e" />
        <path d="M24.5 34c.7-3 2-4.5 7.5-4.5s6.8 1.5 7.5 4.5z" fill="#d9f1ff" /><circle cx="23" cy="42" r="2.5" fill="#ffe08a" /><circle cx="41" cy="42" r="2.5" fill="#ffe08a" />
    </> },
    regression: { colors: ['#ff7a59', '#e23d5c'], tile: 'light', draw: ({ main }) => <>
        <path d="M13 11v37a4 4 0 0 0 4 4h36" fill="none" stroke="#9aa5ba" strokeWidth="3.5" strokeLinecap="round" />
        <path d="m20 43 30-27" stroke={main} strokeWidth="5" strokeLinecap="round" />
        <g fill="#2a62e8"><circle cx="24" cy="31" r="3.6" /><circle cx="33" cy="41" r="3.6" /><circle cx="35" cy="21" r="3.6" /><circle cx="45" cy="31" r="3.6" /></g>
    </> },
    opensource: { colors: ['#5cc48a', '#177a4c'], draw: ({ main, soft }) => <>
        <path d="M21 20v24M21 27c0 10 22 4 22 13" fill="none" stroke={soft} strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="21" cy="17" r="6.5" fill={main} /><circle cx="21" cy="47" r="6.5" fill={main} /><circle cx="43" cy="43" r="6.5" fill={main} />
    </> },
    terminal: { colors: ['#454c5c', '#12151c'], tile: 'solid', draw: () => <>
        <path d="m16 22 10 9-10 9" fill="none" stroke="#5df2a0" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M32 42h15" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
    </> },
    contact: { colors: ['#58cdbd', '#0d7f8c'], draw: ({ main, cut }) => <>
        <rect x="11" y="17" width="42" height="31" rx="5" fill={main} />
        <path d="m14 21 15.5 13a4 4 0 0 0 5 0L50 21" fill="none" stroke={cut} strokeWidth="3" strokeLinecap="round" />
    </> },
    activity: { colors: ['#454c5c', '#12151c'], tile: 'solid', draw: () => (
        <path d="M10 33h11l4.5-13 8.5 25 5.5-17 3 5H54" fill="none" stroke="#ffd24a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    ) },
    photos: { colors: ['#ffc94d', '#f58a1f'], tile: 'light', draw: ({ main }) => <>
        <rect x="10" y="14" width="44" height="36" rx="6" fill="#45b4f5" /><circle cx="42" cy="25" r="5" fill={main} />
        <path d="M10 42l13-14 11 12 6-6 14 13a6 6 0 0 1-6 3H16a6 6 0 0 1-6-6z" fill="#17915a" />
    </> },
    reading: { colors: ['#ef8fa8', '#bf3a62'], draw: ({ main, soft }) => <>
        <path d="M31 19c-5-3.5-11-4.5-19-4v30c8-.5 14 .5 19 4z" fill={main} /><path d="M33 19c5-3.5 11-4.5 19-4v30c-8-.5-14 .5-19 4z" fill={soft} />
    </> },
    settings: { colors: ['#b3bccb', '#667084'], draw: ({ main, cut }) => <>
        <g fill={main}>{gear.map((turn) => <rect key={turn} x="27.5" y="9" width="9" height="12" rx="2.5" transform={turn} />)}<circle cx="32" cy="32" r="16.5" /></g>
        <circle cx="32" cy="32" r="7" fill={cut} />
    </> },
    launchpad: { colors: ['#7f8ae6', '#3c43a8'], draw: ({ main, soft }) => <>
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={13.5 + (i % 3) * 14} y={13.5 + Math.floor(i / 3) * 14} width="9" height="9" rx="3" fill={i % 2 ? soft : main} />)}
    </> },
    mission: { colors: ['#8a9ab8', '#46546f'], draw: ({ main, soft }) => <>
        <rect x="11" y="14" width="25" height="17" rx="3" fill={main} /><rect x="40" y="14" width="13" height="17" rx="3" fill={soft} />
        <rect x="11" y="35" width="13" height="15" rx="3" fill={soft} /><rect x="28" y="35" width="25" height="15" rx="3" fill={main} />
    </> },
    admin: { colors: ['#6b7486', '#363d4b'], draw: ({ main, cut }) => <>
        <path d="M23 30v-6a9 9 0 0 1 18 0v6" fill="none" stroke={main} strokeWidth="4.5" /><rect x="16" y="28" width="32" height="24" rx="5" fill={main} />
        <circle cx="32" cy="38" r="3.5" fill={cut} /><path d="M32 40v5" stroke={cut} strokeWidth="3" strokeLinecap="round" />
    </> },
};

// The rounded square whose sides keep curving, instead of a square with round corners.
const squircle = (() => {
    const side = (value) => Math.sign(value) * Math.abs(value) ** 0.4;
    const points = Array.from({ length: 72 }, (_, i) => {
        const t = (i / 72) * Math.PI * 2;
        return `${(32 + 32 * side(Math.cos(t))).toFixed(2)} ${(32 + 32 * side(Math.sin(t))).toFixed(2)}`;
    });
    return `M${points.join('L')}z`;
})();

const TILE = {
    macos: (props) => <path d={squircle} {...props} />,
    ios: (props) => <path d={squircle} {...props} />,
    windows: (props) => <rect x="8" y="8" width="48" height="48" rx="9" {...props} />,
    linux: (props) => <rect width="64" height="64" rx="13" {...props} />,
    android: (props) => <circle cx="32" cy="32" r="32" {...props} />,
};

// The colours every icon uses. App.jsx puts them on the page once.
export const IconColors = () => (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        {Object.entries({ ...Object.fromEntries(Object.entries(art).map(([id, { colors }]) => [id, colors])), paper: ['#ffffff', '#e6eaf2'] }).map(([id, [top, bottom]]) => (
            <linearGradient key={id} id={`icon-${id}`} x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
        ))}
        <linearGradient id="icon-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.4" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id="icon-white" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="54"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#dfe5f1" /></linearGradient>
        <filter id="icon-lift" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.3" floodColor="#0a1230" floodOpacity="0.34" /></filter>
    </svg>
);

const AppIcon = ({ id, className }) => {
    const system = useSystem().id;
    const { colors, tile, draw } = art[id];
    const own = `url(#icon-${id})`;
    const free = system === 'windows' && tile !== 'solid';
    const onColor = !free && tile !== 'light';
    // White drawings stand a little above their tile.
    const drawing = draw(onColor ? { main: 'url(#icon-white)', soft: 'rgb(255 255 255 / 0.6)', cut: colors[1] } : { main: own, soft: colors[0], cut: '#fff' });
    const shape = TILE[system];
    return (
        <svg viewBox={system === 'windows' ? '7 7 50 50' : '0 0 64 64'} className={className} aria-hidden="true" focusable="false">
            {!free && shape({ fill: tile === 'light' ? 'url(#icon-paper)' : own })}
            <g filter={onColor ? 'url(#icon-lift)' : undefined} transform={system === 'android' ? 'translate(5.8 5.8) scale(0.82)' : undefined}>{drawing}</g>
            {['macos', 'ios'].includes(system) && <path d={squircle} fill="none" stroke="url(#icon-edge)" strokeWidth="1.2" transform="translate(0.6 0.6) scale(0.981)" />}
        </svg>
    );
};

export default AppIcon;
