import { profile, spellings } from '../owner/index.js';

const SHORT_WORDS = new Set(['AI', 'ML', 'UI', 'UX', 'API', 'IOT', 'CMS', 'SQL']);

const spelled = (word) => spellings.find((name) => name.toUpperCase() === word);

const calmCase = (text) =>
    text !== text.toUpperCase() ? text : text.split(' ').map((word) =>
        SHORT_WORDS.has(word) ? word : spelled(word) ?? word.charAt(0) + word.slice(1).toLowerCase()
    ).join(' ');

// "TRAIL MAP - MAPS FOR HIKERS" reads as a title and a subtitle.
export const splitProjectName = (name = '') => {
    const [title, ...rest] = name.split(/\s+[-–—|:]\s+/);
    return { title: calmCase(title.trim()), subtitle: calmCase(rest.join(' ').trim()) };
};

export const slugify = (text = '') =>
    text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const hostOf = (url = '') => {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
};

export const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(profile.locale, { month: 'long', year: 'numeric' });
};

// Only web and mail addresses become links; anything else saved in the database is ignored.
export const safeHref = (url = '') => (/^(https?:|mailto:|\/(?!\/))/i.test(url || '') ? url : undefined);
