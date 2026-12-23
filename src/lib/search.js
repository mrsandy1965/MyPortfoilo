import { techOf } from './stack.js';
import { splitProjectName, slugify } from './text.js';

// Everything the search box can find, from the content that is on the site.
export const buildIndex = ({ content, apps, actions, history = [] }) => {
    const { projects = [], techStack = [], socials = [], blogPosts = [] } = content;
    return [
        ...projects.map((p) => {
            const { title, subtitle } = splitProjectName(p.name);
            return {
                key: `project-${p.id}`, title, kind: 'Project', icon: 'projects',
                words: [subtitle, ...techOf(p)].join(' '),
                body: (p.description ?? []).join(' '),
                open: ['projects', slugify(title)],
            };
        }),
        ...apps.filter((a) => a.id !== 'admin').map((a) => ({
            key: `app-${a.id}`, title: a.title, kind: 'App', icon: a.id,
            words: { resume: 'resume cv pdf', about: 'bio education experience', contact: 'email message hire', photos: 'gallery pictures', browser: 'safari live sites demo', flow: 'nextflow workflow builder canvas ai automation', racer: 'game play react native', regression: 'statistics gradient descent python streamlit', opensource: 'github pull requests mongoose axios merged', activity: 'skills technologies processes', robot: 'robotics line follower simulation pid controller sensors tune' }[a.id] ?? '',
            open: [a.id, null],
        })),
        ...history.map((entry) => ({
            key: `history-${slugify(entry.title)}`, title: entry.title, kind: entry.kind ?? 'Experience', icon: 'about',
            words: [entry.place, entry.words, entry.dates].join(' '), body: entry.note, open: ['about', slugify(entry.title)],
        })),
        ...techStack.flatMap(({ category, items }) => items.map((item) => ({
            key: `skill-${category}-${item}`, title: item, kind: 'Skill', icon: 'about', words: category, open: ['about', null],
        }))),
        ...socials.map((s) => ({ key: `social-${s.id}`, title: s.text, kind: 'Link', icon: 'contact', words: s.link, href: s.link })),
        ...blogPosts.map((p) => ({ key: `post-${p.id}`, title: p.title, kind: 'Reading list', icon: 'reading', words: (p.tags ?? []).join(' '), href: p.link })),
        ...actions.map((a) => ({ kind: 'Action', icon: 'settings', words: '', ...a })),
    ];
};

const score = (item, term) => {
    const title = item.title.toLowerCase();
    if (title === term) return 100;
    if (title.startsWith(term)) return 80;
    if (title.split(/\s+/).some((word) => word.startsWith(term))) return 60;
    if (title.includes(term)) return 40;
    if (item.words.toLowerCase().includes(term)) return 25;
    if (item.body?.toLowerCase().includes(term)) return 10;
    return 0;
};

export const search = (index, query, limit = 8) => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return index.slice(0, limit);
    return index
        .map((item) => {
            const scores = terms.map((term) => score(item, term));
            return { item, total: scores.includes(0) ? 0 : scores.reduce((a, b) => a + b, 0) };
        })
        .filter(({ total }) => total > 0)
        .sort((a, b) => b.total - a.total)
        .slice(0, limit)
        .map(({ item }) => item);
};
