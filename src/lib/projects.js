import { resumeProjects } from '../owner/index.js';
import { hostOf } from './text.js';

// Everything on show: the résumé's projects in its order, then the others saved in Admin.
export const allProjects = (saved = [], owned = resumeProjects) => {
    const onResume = owned.flatMap((entry) => {
        const match = saved.find((project) => hostOf(project.link) === hostOf(entry.link));
        if (match) return [{ ...match, date: entry.date }];
        return entry.id ? [entry] : [];
    });
    const shown = new Set(onResume.map(({ link }) => hostOf(link)));
    return [...onResume, ...saved.filter((project) => !hostOf(project.link) || !shown.has(hostOf(project.link)))];
};
