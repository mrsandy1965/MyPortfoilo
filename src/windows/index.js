import { lazy } from 'react';

// Each app loads when it is first opened, so the desktop itself stays small.
const loaders = {
    projects: () => import('./Projects.jsx'),
    about: () => import('./About.jsx'),
    resume: () => import('./Resume.jsx'),
    robot: () => import('./RobotLab.jsx'),
    browser: () => import('./Browser.jsx'),
    flow: () => import('./Flow.jsx'),
    racer: () => import('./Racer.jsx'),
    regression: () => import('./Regression.jsx'),
    opensource: () => import('./OpenSource.jsx'),
    activity: () => import('./Activity.jsx'),
    photos: () => import('./Photos.jsx'),
    reading: () => import('./Reading.jsx'),
    terminal: () => import('./Terminal.jsx'),
    contact: () => import('./Contact.jsx'),
    settings: () => import('./Settings.jsx'),
    admin: () => import('./Admin.jsx'),
};

export const views = Object.fromEntries(Object.entries(loaders).map(([id, load]) => [id, lazy(load)]));

// Fetches the public apps once the page is idle, so they open without a wait.
export const preloadViews = () => {
    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 1200));
    idle(() => Object.entries(loaders).forEach(([id, load]) => { if (id !== 'admin') load().catch(() => {}); }));
};
