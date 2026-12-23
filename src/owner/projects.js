// The résumé's projects in its order. Those already saved in Admin only get their date from here;
// a project with an id is shown from here until one with the same address is saved in Admin.
export const resumeProjects = [
    { link: 'https://mess-matee.vercel.app/', date: 'October 2025' },
    { link: 'https://sens-ai-careercoach.vercel.app/', date: 'September 2025' },
    {
        id: 'websjyoti', name: 'Webs Jyoti - Corporate training website', date: 'June 2025',
        link: 'https://webs-jyoti-corporate-training.vercel.app/', githubLink: 'https://github.com/GreenHacker420/webs-jyoti-corporate-training',
        imageUrl: '/images/websjyoti.jpg', techStack: ['Next.js', 'React.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Radix UI'],
        description: [
            'A platform for training in data analytics and business intelligence, built during my internship at Webs Jyoti.',
            'It has an admin dashboard, a career portal and performance analytics, in a responsive design.',
        ],
    },
    {
        id: 'fan-page', name: 'Diljit Dosanjh fan page', date: 'December 2024',
        link: 'https://diljitdosanjh.vercel.app/', githubLink: 'https://github.com/mrsandy1965/chilliflakes',
        imageUrl: '/images/fan-page.jpg', featured: false, techStack: ['HTML', 'Tailwind CSS'],
        description: ['A fan page for the singer and actor Diljit Dosanjh, with his biography, music, videos and concerts.', 'I designed the layout and keep it responsive on every screen.'],
    },
];

// How a name saved in capitals is written: MESSMATEE becomes MessMatee.
export const spellings = ['MessMatee'];

// What visitors should know about a live site, by its address. Checked by hand on 23 December 2026.
// down: do not link to it. note: a line shown above it. framed: false when it refuses to open inside the desktop.
export const siteNotes = {
    // Answers 404: only the server is there, and its database does not respond. Remove this line once it works.
    'event-management-system-lemon-phi.vercel.app': { down: true },
    'engage-cart.vercel.app': { note: 'The shop front works. Its product server is offline, so the shelves are empty.' },
    'webs-jyoti-corporate-training.vercel.app': { framed: false },
};
