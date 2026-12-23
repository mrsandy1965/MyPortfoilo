// Who the site is about. Change these first.
export const profile = {
    name: 'Sandesh Lendve',
    shortName: 'Sandesh', // the greeting in a visitor's email, and the Terminal's prompt
    role: 'full-stack developer',
    intro: "I build web apps, from the database to the last button. Right now I'm a software developer intern at Skailama, and I study AI and ML engineering in Pune.",
    // One or two sentences for search engines and link previews.
    summary: 'Full-stack developer, software developer intern at Skailama and AI and ML engineering student in Pune. See projects, experience and résumé.',
    siteUrl: 'https://my-portfoilo-delta.vercel.app',
    resumeUrl: '/resume.pdf',
    email: '8055sandesh8055@gmail.com',
    github: 'mrsandy1965', // user name, for live numbers from GitHub. Leave it empty to show none.
    locale: 'en-IN', // how dates and times are written
    admin: true, // true: content comes from the database and is edited in Admin. false: from this folder only.
    // The logo: one or more SVG paths in a 64 by 64 box. Without it, the first letter of the name is used.
    mark: [
        'M52 8H25a15 15 0 0 0-14.5 18.8C12 32.5 17 36 23 36h7v-9h-6.5a3.8 3.8 0 0 1 0-8H45z',
        'M12 56h27a15 15 0 0 0 14.5-18.8C52 31.5 47 28 41 28h-7v9h6.5a3.8 3.8 0 0 1 0 8H19z',
    ],
};

// Shown when neither the database nor its saved copy is available, and always when `admin` is false.
export const socials = [
    { id: 1, text: 'Github', icon: '/icons/github.svg', bg: '#24292f', link: 'https://github.com/mrsandy1965' },
    { id: 2, text: 'Email', icon: '/icons/atom.svg', bg: '#1f7a5c', link: 'mailto:8055sandesh8055@gmail.com' },
    { id: 4, text: 'LinkedIn', icon: '/icons/linkedin.svg', bg: '#0a66c2', link: 'https://www.linkedin.com/in/sandesh-lendve' },
];

// Links that are always shown after those.
export const moreLinks = [
    { id: 'codeforces', text: 'Codeforces', link: 'https://codeforces.com/profile/DevMatrix' },
    { id: 'leetcode', text: 'LeetCode', link: 'https://leetcode.com/u/DevMatrix/' },
];
