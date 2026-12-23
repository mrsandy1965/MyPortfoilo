// The menu bar's menus for whichever app is in front. Each item is { label, run } and may have
// `keys`, `checked` or `disabled`; null is a dividing line.
const OWN = {
    projects: ({ prefs, project, openWindow, setLook, go }) => ({
        file: [
            { label: 'Quick Look', disabled: !project, run: () => setLook(project.slug) },
            { label: 'Open the live site', disabled: !project?.live, run: () => openWindow('browser', project.slug) },
            { label: 'View the code', disabled: !project?.code, run: () => go(project.code) },
        ],
        view: [
            { label: 'As icons', checked: prefs.finderView === 'icons', run: () => { prefs.setFinderView('icons'); openWindow('projects', null); } },
            { label: 'As a list', checked: prefs.finderView === 'list', run: () => { prefs.setFinderView('list'); openWindow('projects', null); } },
        ],
    }),
    browser: ({ send, project, go }) => ({
        file: [{ label: 'Open in a new tab', disabled: !project?.live, run: () => go(project.live) }],
        view: [
            { label: 'Start page', run: () => send('browser', 'home') },
            { label: 'Reload', disabled: !project, run: () => send('browser', 'reload') },
        ],
    }),
    terminal: ({ send }) => ({
        extra: ['Shell', [
            { label: 'Show the commands', run: () => send('terminal', 'help') },
            { label: 'List projects', run: () => send('terminal', 'projects') },
            { label: 'Clear', run: () => send('terminal', 'clear') },
        ]],
    }),
    flow: ({ send }) => ({
        extra: ['Flow', [
            { label: 'Run', run: () => send('flow', 'run') },
            { label: 'Start again', run: () => send('flow', 'reset') },
        ]],
    }),
    racer: ({ send }) => ({ extra: ['Game', [{ label: 'New race', run: () => send('racer', 'restart') }]] }),
    regression: ({ send }) => ({
        extra: ['Data', [
            { label: 'New points', run: () => send('regression', 'fresh') },
            { label: 'Run gradient descent', run: () => send('regression', 'descend') },
        ]],
    }),
    robot: ({ prefs, tunings }) => ({
        extra: ['Robot', [
            { label: prefs.running ? 'Stop' : 'Start', run: () => prefs.setRunning(!prefs.running) },
            null,
            ...tunings.map(({ title, values }) => ({
                label: title, checked: prefs.tuning.kp === values.kp && prefs.tuning.kd === values.kd, run: () => prefs.setTuning(values),
            })),
            null,
            { label: 'Put the original line back', disabled: prefs.track.id === 'original', run: prefs.resetTrack },
        ]],
    }),
};

export const buildMenus = (ctx) => {
    const { front, apps, windows, prefs, name, openWindow, closeWindow, closeAll, minimize, toggleMaximize, focusWindow, show, tour } = ctx;
    const app = apps.find(({ id }) => id === front);
    const own = OWN[front]?.(ctx) ?? {};
    const open = apps.filter(({ id }) => windows[id]?.open);
    return [
        {
            id: 'system', title: name, items: [
                { label: `About ${name}`, run: () => openWindow('about', null) },
                { label: 'Settings', run: () => openWindow('settings') },
                null,
                { label: 'Take the tour', run: tour },
                { label: 'Search', keys: 'mod K', run: () => show('search') },
                { label: 'All apps', keys: 'alt L', run: () => show('launchpad') },
            ],
        },
        {
            id: 'app', title: app?.title ?? 'Desktop', strong: true, items: [
                ...(app ? [
                    { label: `Minimise ${app.title}`, keys: 'alt M', run: () => minimize(front) },
                    { label: `Quit ${app.title}`, keys: 'alt W', run: () => closeWindow(front) },
                    null,
                ] : []),
                { label: 'Quit every app', disabled: !open.length, run: closeAll },
            ],
        },
        {
            id: 'file', title: 'File', items: [
                ...(own.file ? [...own.file, null] : []),
                { label: 'Open projects', run: () => openWindow('projects', null) },
                { label: 'Open my résumé', run: () => openWindow('resume') },
                { label: 'Write to me', run: () => openWindow('contact') },
                null,
                { label: 'Close window', keys: 'alt W', disabled: !app, run: () => closeWindow(front) },
            ],
        },
        {
            id: 'view', title: 'View', items: [
                ...(own.view ? [...own.view, null] : []),
                { label: 'Widgets', checked: prefs.widgets, run: () => prefs.setWidgets(!prefs.widgets) },
                { label: 'Light', checked: prefs.theme === 'light', run: () => prefs.setTheme('light') },
                { label: 'Dark', checked: prefs.theme === 'dark', run: () => prefs.setTheme('dark') },
                { label: 'Match my device', checked: prefs.theme === 'system', run: () => prefs.setTheme('system') },
            ],
        },
        ...(own.extra ? [{ id: 'extra', title: own.extra[0], items: own.extra[1] }] : []),
        {
            id: 'window', title: 'Window', items: [
                { label: 'Fill the screen', checked: !!windows[front]?.maximized, disabled: !app, run: () => toggleMaximize(front) },
                { label: 'Minimise', keys: 'alt M', disabled: !app, run: () => minimize(front) },
                { label: 'Mission Control', keys: 'alt ↑', disabled: !open.length, run: () => show('mission') },
                ...(open.length ? [null] : []),
                ...open.map(({ id, title }) => ({
                    label: title, checked: id === front,
                    run: () => (windows[id].minimized ? openWindow(id) : focusWindow(id)),
                })),
            ],
        },
    ];
};
