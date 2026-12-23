import { resumeProjects } from '../owner/index.js';

// Where a project lives, however its link is written. Several projects can share a host, so the path counts.
const addressOf = ({ link }) => (link || '').trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');

// Everything on show: the résumé's projects in its order, then the others saved in Admin.
export const allProjects = (saved = [], owned = resumeProjects) => {
    const onResume = owned.flatMap((entry) => {
        const address = addressOf(entry);
        const match = address && saved.find((project) => addressOf(project) === address);
        if (match) return [{ ...match, date: entry.date }];
        return entry.id ? [entry] : [];
    });
    return [...onResume, ...saved.filter((project) => !onResume.some((shown) => shown === project || (addressOf(project) && addressOf(shown) === addressOf(project))))];
};
