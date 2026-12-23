// Sorts a project's technologies into the parts of the system they belong to.
const LAYERS = [
    { id: 'browser', title: 'In the browser', items: ['React.js', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS', 'React Native', 'Expo', 'JavaScript', 'TypeScript', 'Vue', 'Framer Motion', 'Radix UI'] },
    { id: 'server', title: 'On the server', items: ['Node.js', 'Express', 'Socket.io', 'Python', 'FastAPI', 'Django'] },
    { id: 'data', title: 'Storing the data', items: ['PostgreSQL', 'MongoDB', 'MySQL', 'Prisma', 'Mongoose', 'NeonDB', 'Redis'] },
    { id: 'service', title: 'Outside services', items: ['Gemini-API', 'OpenAI', 'Cloudinary', 'AWS', 'Stripe', 'Docker'] },
];

// "React", "React.js" and "ReactJS" are the same thing.
export const techKey = (name) => name.toLowerCase().replace(/[^a-z0-9+#]/g, '').replace(/(?<=.)js$/, '');

const LAYER_OF = new Map(LAYERS.flatMap(({ id, items }) => items.map((item) => [techKey(item), id])));

const mentions = (text, name) => {
    const plain = name.replace(/\.js$/i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${plain}(\\.js)?(?![a-z0-9])`, 'i').test(text);
};

// The technologies saved with the project, or the ones its description names when none are saved.
export const techOf = (project) => {
    if (project.techStack?.length) return project.techStack;
    const text = (project.description ?? []).join(' ');
    return LAYERS.flatMap(({ items }) => items).filter((name) => mentions(text, name));
};

export const layersOf = (project) => {
    const tech = techOf(project);
    const layers = LAYERS.map(({ id, title }) => ({ id, title, items: tech.filter((name) => LAYER_OF.get(techKey(name)) === id) }));
    const other = tech.filter((name) => !LAYER_OF.has(techKey(name)));
    return [...layers, { id: 'other', title: 'Also used', items: other }].filter(({ items }) => items.length);
};

export const projectsWith = (projects, name) =>
    projects.filter((project) => techOf(project).some((tech) => techKey(tech) === techKey(name)));

export const LAYER_NAMES = Object.fromEntries([...LAYERS.map(({ id, title }) => [id, title]), ['other', 'Other']]);
export const layerOf = (name) => LAYER_OF.get(techKey(name)) ?? 'other';

// Every technology in these projects once, the most used first.
export const techIn = (projects) => {
    const seen = new Map();
    projects.flatMap(techOf).forEach((name) => { if (!seen.has(techKey(name))) seen.set(techKey(name), name); });
    return [...seen.values()]
        .map((name) => ({ name, count: projectsWith(projects, name).length }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
        .map(({ name }) => name);
};
