import { hostOf, safeHref, slugify, splitProjectName } from './text.js';

// Checked by hand on 23 December 2026. A site not listed here is shown as it is saved.
const SITES = {
    // Answers 404: only the server is there, and its database does not respond. Remove this line once it works.
    'event-management-system-lemon-phi.vercel.app': { down: true },
    'engage-cart.vercel.app': { note: 'The shop front works. Its product server is offline, so the shelves are empty.' },
};

export const describeProject = (project) => {
    const { title, subtitle } = splitProjectName(project.name);
    const host = hostOf(project.link);
    const site = SITES[host] ?? {};
    return {
        project, title, subtitle, slug: slugify(title), image: project.imageUrl, host,
        live: site.down ? undefined : safeHref(project.link), code: safeHref(project.githubLink), note: site.note,
    };
};

// A different project each day, from those with a picture and a site that fully works.
export const featuredOf = (items, day = Math.floor(Date.now() / 864e5)) => {
    const ready = items.filter(({ live, image, note }) => live && image && !note);
    const pool = ready.length ? ready : items;
    return pool.length ? pool[day % pool.length] : null;
};
