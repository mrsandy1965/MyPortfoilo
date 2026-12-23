import { apps } from '../constants/index.js';
import { tour } from '../owner/index.js';
import { featuredOf } from './sites.js';

// Only things that are true and can be opened from the notification itself.
export const buildNotices = (projects) => {
    const live = featuredOf(projects.filter(({ live, note }) => live && !note));
    const project = live && { id: 'browser', title: `${live.title} is running`, text: 'Try it in a window, without leaving this page.', open: ['browser', live.slug] };
    return tour.map((notice) => (notice === 'live' ? project : notice)).filter((notice) => notice && apps.some(({ id }) => id === notice.open[0]));
};
