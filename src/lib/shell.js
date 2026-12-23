import { slugify, splitProjectName } from './text.js';

// The terminal's commands. `run` is pure apart from the actions passed in through `ctx`:
// ctx = { content, profile, apps, openApp, closeApp, prefs }
// It returns lines: strings, or { text, href } / { text, app, param } for links, or { text, tone }.

const HELP = [
    ['projects', 'list projects'],
    ['about', 'who I am'],
    ['skills', 'what I work with'],
    ['contact', 'ways to reach me'],
    ['resume', 'open my résumé'],
    ['ls, cd, cat', 'look around the files'],
    ['open <name>', 'open an app or project'],
    ['close <app>', 'close an app'],
    ['robot <go|stop|faster|slower|reset>', 'drive the robot on the desktop'],
    ['theme <light|dark|system>', 'change the appearance'],
    ['mat <green|blue|graphite|pink>', 'change the desktop mat'],
    ['history, clear', 'previous commands, empty screen'],
];

export const buildFiles = ({ content, profile }) => {
    const projects = Object.fromEntries((content.projects ?? []).map((project) => {
        const { title, subtitle } = splitProjectName(project.name);
        const files = {
            'readme.md': [
                { text: subtitle ? `${title}: ${subtitle}` : title, tone: 'strong' },
                ...(project.description ?? []),
                ...(project.techStack?.length ? [`Built with ${project.techStack.join(', ')}`] : []),
            ],
        };
        if (project.link) files['live.url'] = [{ text: project.link, href: project.link }];
        if (project.githubLink) files['source.url'] = [{ text: project.githubLink, href: project.githubLink }];
        return [slugify(title), files];
    }));
    return {
        projects,
        'about.md': [{ text: profile.name, tone: 'strong' }, ...(content.about?.bio ?? [])],
        'skills.txt': (content.techStack ?? []).map(({ category, items }) => `${category}: ${items.join(', ')}`),
        'contact.txt': (content.socials ?? []).map(({ text, link }) => ({ text: `${text}: ${link.replace(/^mailto:|\?.*$/g, '')}`, href: link })),
        'resume.pdf': [{ text: 'Open my résumé', app: 'resume' }],
    };
};

const isDir = (node) => node !== undefined && !Array.isArray(node);

export const resolvePath = (cwd, target = '') => {
    const parts = target.startsWith('~') || target.startsWith('/') ? [] : [...cwd];
    for (const part of target.replace(/^~/, '').split('/')) {
        if (!part || part === '.') continue;
        if (part === '..') parts.pop();
        else parts.push(part);
    }
    return parts;
};

const lookup = (files, path) => path.reduce(
    (node, part) => (isDir(node) && Object.hasOwn(node, part) ? node[part] : undefined), files);

const listDir = (node) => Object.keys(node).map((name) => (isDir(node[name]) ? `${name}/` : name));

const COMMANDS = {
    help: () => ({ out: HELP.map(([name, what]) => ({ text: `${name.padEnd(38)}${what}` })) }),
    projects: ({ files }) => ({
        out: Object.keys(files.projects).map((slug) => ({ text: slug, app: 'projects', param: slug })),
    }),
    about: ({ files }) => ({ out: files['about.md'] }),
    skills: ({ files }) => ({ out: files['skills.txt'] }),
    contact: ({ files }) => ({ out: files['contact.txt'] }),
    resume: ({ ctx }) => { ctx.openApp('resume'); return { out: ['Opening résumé'] }; },
    whoami: () => ({ out: ['guest'] }),
    pwd: ({ cwd }) => ({ out: [['~', ...cwd].join('/')] }),
    date: () => ({ out: [new Date().toString()] }),
    echo: ({ args }) => ({ out: [args.join(' ')] }),
    history: ({ history }) => ({ out: history.map((line, i) => `${String(i + 1).padStart(3)}  ${line}`) }),
    clear: () => ({ clear: true }),
    sudo: () => ({ out: ['guest is not in the sudoers file.'] }),

    ls: ({ args, cwd, files }) => {
        const node = lookup(files, resolvePath(cwd, args[0]));
        if (node === undefined) return { out: [`ls: ${args[0]}: no such file or folder`] };
        return { out: isDir(node) ? listDir(node) : [args[0]] };
    },
    cd: ({ args, cwd, files }) => {
        const path = resolvePath(args.length ? cwd : [], args[0]);
        const node = lookup(files, path);
        if (node === undefined) return { out: [`cd: ${args[0]}: no such folder`] };
        if (!isDir(node)) return { out: [`cd: ${args[0]} is a file. Try: cat ${args[0]}`] };
        return { cwd: path };
    },
    cat: ({ args, cwd, files }) => {
        if (!args.length) return { out: ['Usage: cat <file>'] };
        const node = lookup(files, resolvePath(cwd, args[0]));
        if (node === undefined) return { out: [`cat: ${args[0]}: no such file`] };
        if (isDir(node)) return { out: [`cat: ${args[0]} is a folder. Try: ls ${args[0]}`] };
        return { out: node };
    },
    open: ({ args, ctx, files }) => {
        const name = slugify(args.join(' ').replace(/é/g, 'e'));
        if (!name) return { out: ['Usage: open <app or project>'] };
        if (Object.hasOwn(files.projects, name)) {
            ctx.openApp('projects', name);
            return { out: [`Opening ${name}`] };
        }
        const app = ctx.apps.find((a) => a.id === name || slugify(a.title) === name);
        if (!app) return { out: [`open: no app or project called ${name}`] };
        ctx.openApp(app.id);
        return { out: [`Opening ${app.title}`] };
    },
    close: ({ args, ctx }) => {
        const app = ctx.apps.find((a) => a.id === args[0]?.toLowerCase());
        if (!app) return { out: ['Usage: close <app>'] };
        ctx.closeApp(app.id);
        return { out: [`Closed ${app.title}`] };
    },
    admin: ({ ctx }) => { ctx.openApp('admin'); return { out: ['Opening Admin'] }; },
    theme: ({ args, ctx }) => {
        if (!['light', 'dark', 'system'].includes(args[0])) return { out: ['Usage: theme <light|dark|system>'] };
        ctx.prefs.setTheme(args[0]);
        return { out: [`Appearance set to ${args[0]}`] };
    },
    mat: ({ args, ctx }) => {
        if (!['green', 'blue', 'graphite', 'pink'].includes(args[0])) return { out: ['Usage: mat <green|blue|graphite|pink>'] };
        ctx.prefs.setMat(args[0]);
        return { out: [`Mat set to ${args[0]}`] };
    },
    robot: ({ args, ctx }) => {
        const { prefs } = ctx;
        const actions = {
            go: () => { prefs.setRunning(true); return 'Robot is running'; },
            stop: () => { prefs.setRunning(false); return 'Robot stopped'; },
            faster: () => { prefs.setSpeed(prefs.speed + 40); prefs.setRunning(true); return 'Speeding up'; },
            slower: () => { prefs.setSpeed(prefs.speed - 40); return 'Slowing down'; },
            reset: () => { prefs.resetTrack(); return 'Original line is back'; },
        };
        const action = Object.hasOwn(actions, args[0] ?? '') && actions[args[0]];
        return { out: [action ? action() : 'Usage: robot <go|stop|faster|slower|reset>'] };
    },
};

export const run = (line, { ctx, cwd = [], history = [] }) => {
    const [name, ...args] = line.trim().split(/\s+/);
    if (!name) return { out: [] };
    const command = Object.hasOwn(COMMANDS, name.toLowerCase()) && COMMANDS[name.toLowerCase()];
    if (!command) return { out: [`${name}: command not found. Type help to see what works.`] };
    return { out: [], ...command({ args, ctx, cwd, history, files: buildFiles(ctx) }) };
};

// Completes a command name, or a file name after ls, cd, cat and open.
export const complete = (line, { ctx, cwd = [] }) => {
    const parts = line.split(/\s+/);
    if (parts.length === 1) {
        const matches = Object.keys(COMMANDS).filter((name) => parts[0] && name.startsWith(parts[0]));
        return matches.length === 1 ? `${matches[0]} ` : line;
    }
    const word = parts.at(-1);
    const files = buildFiles(ctx);
    if (parts[0] === 'open') {
        const names = [...Object.keys(files.projects), ...ctx.apps.map((a) => a.id)].filter((n) => word && n.startsWith(word));
        return names.length === 1 ? `open ${names[0]}` : line;
    }
    const slash = word.lastIndexOf('/') + 1;
    const node = lookup(files, resolvePath(cwd, word.slice(0, slash)));
    if (!isDir(node)) return line;
    const matches = listDir(node).filter((name) => name.startsWith(word.slice(slash)));
    return matches.length === 1 ? line.slice(0, line.length - word.length) + word.slice(0, slash) + matches[0] : line;
};
