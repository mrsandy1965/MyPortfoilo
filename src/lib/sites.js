import { siteNotes } from '../owner/index.js';
import { hostOf, safeHref, slugify, splitProjectName } from './text.js';

export const describeProject = (project) => {
    const { title, subtitle } = splitProjectName(project.name);
    const host = hostOf(project.link) || project.link; // a page of this site has no host of its own
    const site = siteNotes[host] ?? {};
    return {
        project, title, subtitle, slug: slugify(title), image: project.imageUrl, host,
        down: !!site.down, live: site.down ? undefined : safeHref(project.link), framed: site.framed !== false, date: project.date, code: safeHref(project.githubLink), note: site.note,
    };
};

// A different project each day, from those with a picture and a site that fully works.
export const featuredOf = (items, day = Math.floor(Date.now() / 864e5)) => {
    const ready = items.filter(({ project, live, image, note, framed }) => live && image && !note && framed && project.featured !== false);
    const pool = ready.length ? ready : items;
    return pool.length ? pool[day % pool.length] : null;
};
