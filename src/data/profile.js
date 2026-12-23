// Facts from Sandesh's résumé. Projects, skills, photos and links come from the database (see Admin).
export const profile = {
    name: 'Sandesh Lendve',
    intro: "I build full-stack web apps and line-following robots. I led the winning Robomaze team, and I'm studying AI and ML engineering in Pune.",
    summary: 'Computer science student building full-stack web apps and line-following robots. See projects, experience and résumé.',
    resumeUrl: 'https://drive.google.com/file/d/1aa2FLarg55QrmvtnfwdsFBc8_4FhHgtB/view?usp=sharing',
    resumePreview: 'https://drive.google.com/file/d/1aa2FLarg55QrmvtnfwdsFBc8_4FhHgtB/preview',
    resumeDownload: 'https://drive.google.com/uc?export=download&id=1aa2FLarg55QrmvtnfwdsFBc8_4FhHgtB',
    email: '8055sandesh8055@gmail.com',
};

export const education = {
    title: 'Bachelor of Engineering, AI and ML',
    kind: 'Education',
    words: 'artificial intelligence machine learning degree college university', // only for search
    place: 'Newton School of Technology, ADYPU, Pune',
    dates: '2024 to 2028',
    note: 'Current grade 9.41 out of 10.',
};

// `stop` puts an entry on the desktop's line, under that name.
export const experience = [
    {
        title: 'Web developer intern',
        stop: 'Internship',
        words: 'internship work job',
        place: 'Webs Jyoti, Pune',
        dates: 'June to July 2025',
        note: 'Built a corporate training platform with an admin dashboard, a career portal and performance analytics, using Next.js, TypeScript and Tailwind CSS.',
    },
    {
        title: 'President, IRIS robotics club',
        stop: 'Robotics club',
        place: 'Newton School of Technology, ADYPU',
        dates: 'January to August 2025',
        note: 'Ran workshops and competitions, and mentored teams in C, C++ and sensor programming.',
    },
    {
        title: 'Team leader, line follower Robomaze',
        stop: 'Robomaze win',
        place: 'Robotics competition',
        dates: 'January to March 2025',
        note: 'Led the winning team. Designed and tuned an autonomous robot that follows a line and avoids obstacles.',
    },
    {
        title: 'Certificate of Achievement, web development',
        place: 'NIRMAN Dev Club, NST-ADYPU',
        dates: 'January 2025',
        note: 'Awarded for a responsive vintage car collection website.',
    },
    {
        title: 'Team leader, Smart India Hackathon',
        place: 'Career counselling programme for schools',
        dates: '2024',
        note: 'Reached the final of the internal college hackathon and qualified for the national round.',
    },
    {
        title: 'School captain',
        place: 'Kendriya Vidyalaya No. 2 OFDR, Pune',
        dates: '2023 to 2024',
    },
];
