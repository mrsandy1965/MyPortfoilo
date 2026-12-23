import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as owner from '../src/owner/index.js';
import { apps } from '../src/constants/index.js';
import { safeHref, slugify } from '../src/lib/text.js';

// Finds mistakes in src/owner: a link that leads nowhere, a picture that is missing, an address that cannot be opened.
const entries = owner.history.flatMap((part) => part.entries).map(({ title }) => slugify(title));

describe('the details in src/owner', () => {
    it('say who this is and how to reach them', () => {
        for (const key of ['name', 'shortName', 'role', 'intro', 'summary', 'locale']) expect(owner.profile[key], key).toBeTruthy();
        expect(owner.profile.email).toMatch(/^\S+@\S+\.\S+$/);
        expect(owner.profile.siteUrl).toMatch(/^https?:\/\/[^/]+$/);
        expect(() => new Intl.DateTimeFormat(owner.profile.locale)).not.toThrow();
    });
    it('only lead to apps, entries and pull requests that exist', () => {
        for (const { open: [app, param] } of [...owner.facts, ...owner.tour.filter((notice) => notice !== 'live')]) {
            expect(apps.map(({ id }) => id)).toContain(app);
            if (param && app === 'about') expect(entries).toContain(param);
            if (param && app === 'opensource') expect(owner.contributions.map(({ id }) => id)).toContain(param);
        }
    });
    it('have links that can be opened and pictures that are there', () => {
        const links = [...owner.socials, ...owner.moreLinks].map(({ link }) => link)
            .concat(owner.resumeProjects.flatMap(({ link, githubLink }) => [link, githubLink]), owner.contributions.map(owner.linkOf)).filter(Boolean);
        links.forEach((link) => expect(safeHref(link), link).toBe(link));
        const files = [owner.profile.resumeUrl, ...owner.resumeProjects.map(({ imageUrl }) => imageUrl)].filter((path) => path?.startsWith('/'));
        files.forEach((path) => expect(existsSync(new URL(`../public${path}`, import.meta.url)), path).toBe(true));
    });
});
