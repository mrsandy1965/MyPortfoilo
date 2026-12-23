// What the About window lists. `words` are only for search.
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
        words: 'artificial intelligence machine learning degree college university',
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
