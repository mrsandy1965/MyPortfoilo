// One icon set, drawn for this desktop. All share a 64-unit tile.
const art = {
    projects: ['#1f4fd8', <>
        <path d="M13 21a4 4 0 0 1 4-4h9l5 5h16a4 4 0 0 1 4 4v3H13z" fill="#a9c1ff" />
        <rect x="13" y="26" width="38" height="23" rx="4" fill="#fff" />
        <path d="m28 33-4.5 4.5L28 42m8-9 4.5 4.5L36 42" fill="none" stroke="#1f4fd8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>],
    about: ['#ffc61a', <>
        <circle cx="32" cy="25" r="9.5" fill="#15211e" />
        <path d="M13 55c1-12 9-17 19-17s18 5 19 17z" fill="#15211e" />
        <path d="M27 38h10l-5 9z" fill="#ffc61a" />
    </>],
    resume: ['#f3f5ef', <>
        <path d="M18 10h20l9 9v33a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" fill="#fff" stroke="#c9d2cb" strokeWidth="1.5" />
        <path d="M38 10v9h9" fill="#dfe6e0" stroke="#c9d2cb" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="21" y="25" width="14" height="4" rx="2" fill="#15211e" />
        <path d="M22 35h19M22 41h19M22 47h12" stroke="#93a099" strokeWidth="2.5" strokeLinecap="round" />
    </>],
    robot: ['#2b8fc4', <>
        <path d="M0 45c14 1 18-5 26-5s18 6 38 2" fill="none" stroke="#f3f5ef" strokeWidth="6" />
        <rect x="19" y="13" width="26" height="29" rx="5" fill="#1f4fd8" stroke="#fff" strokeWidth="2.5" />
        <rect x="11" y="19" width="6" height="18" rx="2.5" fill="#15211e" /><rect x="47" y="19" width="6" height="18" rx="2.5" fill="#15211e" />
        <circle cx="26" cy="22" r="3" fill="#ff4b33" /><circle cx="38" cy="22" r="3" fill="#ff4b33" />
        <rect x="25" y="30" width="14" height="6" rx="1.5" fill="#ffc61a" />
    </>],
    photos: ['#e4572e', <>
        <rect x="12" y="15" width="40" height="34" rx="4" fill="#fff" />
        <rect x="16" y="19" width="32" height="26" rx="1.5" fill="#bfe3f5" />
        <circle cx="39.5" cy="26.5" r="4" fill="#ffc61a" />
        <path d="m16 45 10-14 8 9 4-4 10 9z" fill="#1e6f5c" />
    </>],
    reading: ['#7a3e9d', <>
        <path d="M32 21c-5-4-12-4.5-19-3.5V46c7-1 14-.5 19 3.5 5-4 12-4.5 19-3.5V17.5C44 16.5 37 17 32 21z" fill="#fff" />
        <path d="M32 21v28.5" stroke="#7a3e9d" strokeWidth="2" />
        <path d="M41 16.7v13l3.5-3 3.5 3v-12.5z" fill="#ffc61a" />
    </>],
    terminal: ['#15211e', <>
        <path d="m15 23 9 8-9 8" fill="none" stroke="#ffc61a" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M30 41h18" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
    </>],
    contact: ['#17866b', <>
        <rect x="11" y="18" width="42" height="29" rx="4" fill="#fff" />
        <path d="m13 21 19 14 19-14" fill="none" stroke="#17866b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>],
    settings: ['#66736d', <>
        <path d="M14 22h36M14 32h36M14 42h36" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="25" cy="22" r="5" fill="#ffc61a" /><circle cx="41" cy="32" r="5" fill="#ffc61a" /><circle cx="21" cy="42" r="5" fill="#ffc61a" />
    </>],
    admin: ['#454c50', <>
        <rect x="17" y="29" width="30" height="22" rx="4" fill="#fff" />
        <path d="M23 29v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#fff" strokeWidth="4" />
        <circle cx="32" cy="38" r="3.5" fill="#454c50" /><path d="M32 40v5" stroke="#454c50" strokeWidth="3" strokeLinecap="round" />
    </>],
};

const AppIcon = ({ id, className }) => {
    const [color, drawing] = art[id];
    return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
            <rect width="64" height="64" rx="15" fill={color} />
            {drawing}
        </svg>
    );
};

export default AppIcon;
