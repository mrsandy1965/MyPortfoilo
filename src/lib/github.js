import { profile } from '../owner/index.js';

const USER = profile.github;
const KEY = 'portfolio-github';
const HOUR = 36e5;

const get = async (path) => {
    const answer = await fetch(`https://api.github.com/${path}`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
    return answer.json();
};

// Public facts, straight from GitHub to the visitor's browser. Kept for an hour, because GitHub limits how often a visitor may ask.
export const loadGithub = async () => {
    if (!USER) throw new Error('No GitHub user name is set');
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (saved && Date.now() - saved.at < HOUR) return saved;
    } catch { /* storage is switched off, or holds something else */ }
    const [repos, merged] = await Promise.all([
        get(`users/${USER}/repos?sort=pushed&per_page=3`),
        get(`search/issues?q=author:${USER}+type:pr+is:merged+-user:${USER}&per_page=1`),
    ]);
    const facts = {
        at: Date.now(),
        merged: merged.total_count,
        repos: repos.map(({ name, language, pushed_at: pushed, html_url: url }) => ({ name, language, pushed, url })),
    };
    try { localStorage.setItem(KEY, JSON.stringify(facts)); } catch { /* it will ask again next time */ }
    return facts;
};

const units = [['year', 31536e6], ['month', 2592e6], ['week', 6048e5], ['day', 864e5], ['hour', 36e5], ['minute', 6e4]];
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
export const ago = (date, now = Date.now()) => {
    const gap = now - new Date(date).getTime();
    const [unit, size] = units.find(([, length]) => gap >= length) ?? units.at(-1);
    return relative.format(-Math.floor(gap / size), unit);
};
