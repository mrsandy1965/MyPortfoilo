// Puts the sharing tags and a plain, script-free version of the portfolio into index.html at build time.
import { existsSync, readFileSync } from 'node:fs';
import { education, history, moreLinks, profile, socials as saved, starter } from '../src/owner/index.js';
import { allProjects } from '../src/lib/projects.js';
import { describeProject } from '../src/lib/sites.js';
import { SLIDE, sized } from '../src/lib/image.js';
import { safeHref, splitProjectName } from '../src/lib/text.js';
import { listPictures } from './pictures.js';

export const SITE_URL = (process.env.SITE_URL || profile.siteUrl).replace(/\/$/, '');
const TITLE = `${profile.name}, ${profile.role}`;
const CONTENT = new URL('../src/generated/content.json', import.meta.url);

const escape = (text = '') => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const link = (href, text) => (safeHref(href) ? `<a href="${escape(href)}">${escape(text)}</a>` : '');

export const buildTags = () => {
    const card = `${SITE_URL}/og.png`;
    const person = {
        '@context': 'https://schema.org', '@type': 'Person', name: profile.name, url: SITE_URL,
        description: profile.summary, ...(education[0] && { alumniOf: education[0].place }),
        sameAs: saved.filter(({ link }) => /^https?:/.test(link)).map(({ link }) => link),
    };
    return `<meta name="description" content="${escape(profile.summary)}" />
    <link rel="canonical" href="${SITE_URL}/" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escape(TITLE)}" />
    <meta property="og:description" content="${escape(profile.summary)}" />
    <meta property="og:url" content="${SITE_URL}/" />
    <meta property="og:image" content="${card}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escape(profile.name)} on a desktop that can look like macOS, Windows or Linux" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`;
};

export const buildPlainContent = ({ projects = [], techStack = [], socials = [] } = {}) => `<noscript>
      <style>html,body{overflow:auto}</style>
      <main style="max-width:42rem;margin:0 auto;padding:2rem;background:#fbfcfb;color:#15211e">
        <h1>${escape(profile.name)}</h1>
        <p>${escape(profile.intro)}</p>
        <p>${link(SITE_URL + profile.resumeUrl, 'Résumé')}</p>
        <h2>Projects</h2>
        ${allProjects(projects).map((p) => `<h3>${escape(splitProjectName(p.name).title)}</h3>
        ${(p.description ?? []).map((text) => `<p>${escape(text)}</p>`).join('')}
        <p>${[link(p.link, 'Live site'), link(p.githubLink, 'Code')].filter(Boolean).join(' ')}</p>`).join('\n        ')}
        ${history.map(({ title, entries }) => `<h2>${title}</h2>
        ${entries.map((e) => `<p><strong>${escape(e.title)}</strong>, ${escape(e.place)}, ${escape(e.dates)}. ${escape(e.note?.join(' '))}</p>`).join('\n        ')}`).join('\n        ')}
        ${techStack.length ? `<h2>Skills</h2><p>${escape(techStack.flatMap((t) => t.items).join(', '))}</p>` : ''}
        <h2>Contact</h2>
        <p>${[...(socials.length ? socials : [{ link: `mailto:${profile.email}`, text: profile.email }]), ...moreLinks].map((s) => link(s.link, s.text)).join(' ')}</p>
      </main>
    </noscript>`;

// What the first screen waits for: its typeface, the project in front, and the host of the portrait.
export const buildHints = ({ projects = [], about } = {}, files = [], pictures = {}) => {
    const font = files.find((file) => /georama-latin-wght-normal.*\.woff2$/.test(file));
    const front = allProjects(projects).map(describeProject).find(({ image, down }) => image && !down);
    const image = front && sized(front.image, SLIDE, pictures);
    return [
        font && `<link rel="preload" as="font" type="font/woff2" href="/${font}" crossorigin />`,
        image && `<link rel="preload" as="image" href="${escape(image)}" />`,
        /^https:\/\/res\.cloudinary\.com\//.test(about?.photos?.[0]) && '<link rel="preconnect" href="https://res.cloudinary.com" />',
    ].filter(Boolean).join('\n    ');
};

export const pageContent = () => ({
    name: 'page-content',
    transformIndexHtml: (html, { bundle }) => {
        const content = profile.admin && existsSync(CONTENT) ? JSON.parse(readFileSync(CONTENT, 'utf8')) : { ...starter, socials: saved };
        return html
            .replace(/<title>.*?<\/title>/, () => `<title>${escape(TITLE)}</title>`)
            .replace(/<!-- seo:.*?-->/s, () => [buildTags(), bundle && buildHints(content, Object.keys(bundle), listPictures())].filter(Boolean).join('\n    '))
            .replace('<!-- plain-content -->', () => buildPlainContent(content));
    },
});
