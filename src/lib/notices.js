import { featuredOf } from './sites.js';

// Only things that are true and can be opened from the notification itself.
export const buildNotices = (projects) => {
    const live = featuredOf(projects.filter(({ live, note }) => live && !note));
    return [
        { id: 'about', title: 'Intern at Skailama', text: 'I work on live Shopify stores. Read what I do there.', open: ['about', 'software-developer-intern'] },
        live && { id: 'browser', title: `${live.title} is running`, text: 'Try it in a window, without leaving this page.', open: ['browser', live.slug] },
        { id: 'opensource', title: 'Merged into Mongoose', text: 'My fix gives a failed number cast a message people can read.', open: ['opensource', '16110'] },
        { id: 'flow', title: 'Build a small workflow', text: 'Connect the steps, press Run, and watch them work side by side.', open: ['flow'] },
        { id: 'racer', title: 'Car Racer', text: 'My phone game, now with arrow keys. How far can you get?', open: ['racer'] },
        { id: 'resume', title: 'My résumé', text: 'Ready to read here or download.', open: ['resume'] },
    ].filter(Boolean);
};
