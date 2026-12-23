// Facts from Sandesh's résumé (December 2026). Skills, photos, links and the bio come from the database (see Admin).
export const profile = {
    name: 'Sandesh Lendve',
    role: 'Full-stack developer',
    intro: "I build web apps, from the database to the last button. Right now I'm a software developer intern at Skailama, and I study AI and ML engineering in Pune.",
    summary: 'Full-stack developer, software developer intern at Skailama and AI and ML engineering student in Pune. See projects, experience and résumé.',
    resumeUrl: '/resume.pdf',
    email: '8055sandesh8055@gmail.com',
};

export const experience = [
    {
        title: 'Software developer intern',
        words: 'internship work job shopify',
        place: 'Skailama, remote',
        dates: 'June 2026 to now',
        note: [
            'Customise and debug product bundles on live Shopify stores.',
            'Build bundle pages from merchants’ designs, connect third-party apps, and fix cart, pricing and checkout problems at their root cause.',
            'Contribute to an in-house customer data platform that replaced a third-party tool.',
        ],
    },
    {
        title: 'Web developer intern',
        words: 'internship work job',
        place: 'Webs Jyoti, Pune',
        dates: 'June to July 2025',
        note: [
            'Built a corporate training platform with Next.js, React, TypeScript and Tailwind CSS.',
            'Made its admin dashboard, career portal and performance analytics.',
        ],
        link: { text: 'Experience letter', href: 'https://drive.google.com/file/d/1-LKP-v-IGq_64qEMB4W4K2heF-6K9TAe/view?usp=sharing' },
    },
];

export const education = [
    {
        title: 'Bachelor of Engineering, AI and ML',
        words: 'artificial intelligence machine learning degree college university', // only for search
        place: 'Newton School of Technology, ADYPU, Pune',
        dates: '2024 to 2028',
        note: ['Current grade 9.41 out of 10.'],
    },
    { title: 'Class XII', words: 'school', place: 'Kendriya Vidyalaya No. 2 OFDR, Dehuroad, Pune', dates: '2023 to 2024', note: ['92.8%'] },
    { title: 'Class X', words: 'school', place: 'Kendriya Vidyalaya No. 2 OFDR, Dehuroad, Pune', dates: '2021 to 2022', note: ['94.0%'] },
];

export const certificates = [
    {
        title: 'AI For Everyone', place: 'DeepLearning.AI, on Coursera', dates: 'March 2025',
        link: { text: 'See the certificate', href: 'https://coursera.org/share/cd2c1df6073d75abd0f22af6d4973f2e' },
    },
    {
        title: 'Certificate of Achievement, web development', place: 'NIRMAN, Dev Club, NST-ADYPU', dates: 'January 2025',
        note: ['For a responsive vintage car collection website, made in a competition.'],
        link: { text: 'See the website', href: 'https://tiny-chaja-8b8979.netlify.app/' },
    },
    {
        title: 'Web Design and Development', place: 'NSDC, through Skill India Digital Hub', dates: 'November 2024',
        link: { text: 'See the certificate', href: 'https://courses.skillindiadigital.gov.in/api/custom_api/view_certificate/b9ff974dae4d4532bc3536244ef7036a' },
    },
];

export const activities = [
    { title: 'President, IRIS robotics club', place: 'NST-ADYPU, Pune', dates: 'January to August 2025', note: ['Ran workshops and competitions, and mentored student teams in C, C++ and sensor programming.'] },
    { title: 'Team leader, Robomaze competition', place: 'NST-ADYPU, Pune', dates: 'January to March 2025', note: ['Led the winning team.'] },
    { title: 'Team leader, Smart India Hackathon', place: 'Career counselling for schools', dates: '2024', note: ['Reached the final of the internal college hackathon and qualified for the national round.'] },
    { title: 'School captain', place: 'Kendriya Vidyalaya No. 2 OFDR, Pune', dates: '2023 to 2024' },
];

// The About window's sections, which are also what search and the terminal read.
export const history = [
    { id: 'experience', title: 'Experience', kind: 'Experience', entries: experience },
    { id: 'education', title: 'Education', kind: 'Education', entries: education },
    { id: 'certificates', title: 'Certificates', kind: 'Certificate', entries: certificates },
    { id: 'activities', title: 'Activities', kind: 'Activity', entries: activities },
];

// Links on the résumé that are not saved in Admin.
export const moreLinks = [
    { id: 'codeforces', text: 'Codeforces', link: 'https://codeforces.com/profile/DevMatrix' },
    { id: 'leetcode', text: 'LeetCode', link: 'https://leetcode.com/u/DevMatrix/' },
];

// The résumé's projects in its order. Those already saved in Admin only get their date from here;
// a project with a name is shown from here until one with the same address is saved in Admin.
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
