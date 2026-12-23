// The systems this portfolio can look like. `inset` is what their bars take from the edges of the screen.
export const SYSTEMS = {
    macos: { title: 'macOS', phone: false, inset: { top: 34, right: 0, bottom: 82, left: 0 }, overview: 'Mission Control', panel: 'Control Centre', scene: 'waves' },
    windows: { title: 'Windows', phone: false, inset: { top: 0, right: 0, bottom: 50, left: 0 }, overview: 'Task view', panel: 'Quick settings', scene: 'ribbons' },
    linux: { title: 'Linux', phone: false, inset: { top: 32, right: 0, bottom: 0, left: 72 }, overview: 'Activities', panel: 'Quick settings', scene: 'contours' },
    ios: { title: 'iPhone', phone: true, scene: 'bubbles' },
    android: { title: 'Android', phone: true, scene: 'shapes' },
};

export const systemsFor = (phone) => Object.entries(SYSTEMS)
    .filter(([, system]) => system.phone === phone)
    .map(([id, system]) => ({ id, ...system }));

// Which system the visitor is on, from what the browser says about itself.
export const detectSystem = ({ platform = '', userAgent = '' } = {}, phone) => {
    const text = `${platform} ${userAgent}`;
    if (phone) return /iphone|ipad|ipod|mac/i.test(text) ? 'ios' : 'android';
    if (/iphone|ipad|ipod|mac/i.test(text)) return 'macos';
    if (/win/i.test(text)) return 'windows';
    return 'linux';
};

export const detected = (phone) => detectSystem({
    platform: navigator.userAgentData?.platform || navigator.platform, userAgent: navigator.userAgent,
}, phone);

// The visitor's own choice, or else their device's system.
export const resolveSystem = (choice, phone) => (SYSTEMS[choice]?.phone === phone ? choice : detected(phone));

export const WALLPAPERS = [
    { id: 'auto', title: 'Match the system' },
    { id: 'waves', title: 'Dunes' },
    { id: 'ribbons', title: 'Ribbons' },
    { id: 'contours', title: 'Contours' },
    { id: 'hills', title: 'Hills' },
    { id: 'bubbles', title: 'Bubbles' },
    { id: 'shapes', title: 'Shapes' },
];
