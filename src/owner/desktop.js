// The words on the home screen and in the apps that come with the desktop.

// One row of facts on the home screen. `open` is the app and the entry it leads to;
// {merged} is the number of merged pull requests.
export const facts = [
    { label: 'Now', title: 'Skailama', text: 'Software developer intern', open: ['about', 'software-developer-intern'] },
    { label: 'Studying', title: 'AI and ML engineering', text: 'Newton School of Technology', open: ['about', 'bachelor-of-engineering-ai-and-ml'] },
    { label: 'Open source', title: 'A fix merged into Mongoose', text: 'One of {merged} merged pull requests', open: ['opensource'] },
];

// Notifications that work as a tour. 'live' stands for the project of the day in the Browser.
export const tour = [
    { id: 'about', title: 'Intern at Skailama', text: 'I work on live Shopify stores. Read what I do there.', open: ['about', 'software-developer-intern'] },
    'live',
    { id: 'opensource', title: 'Merged into Mongoose', text: 'My fix gives a failed number cast a message people can read.', open: ['opensource', '16110'] },
    { id: 'flow', title: 'Build a small workflow', text: 'Connect the steps, press Run, and watch them work side by side.', open: ['flow'] },
    { id: 'racer', title: 'Car Racer', text: 'My phone game, now with arrow keys. How far can you get?', open: ['racer'] },
    { id: 'resume', title: 'My résumé', text: 'Ready to read here or download.', open: ['resume'] },
];

// The three apps to play with. `words` are extra words that search finds, `code` is optional,
// and `hide: true` takes an app off the site.
export const playground = {
    flow: {
        title: 'NextFlow mini', words: 'nextflow',
        about: 'NextFlow, my visual workflow builder, runs its steps the same way: together whenever they can. This one is a small new version for this page.',
    },
    racer: {
        title: 'Car Racer', words: 'react native',
        about: 'I built this for phones with React Native, where you tilt to steer. Here the arrow keys or your finger steer, and the road gets faster.',
        code: { text: 'See the phone version’s code', href: 'https://github.com/mrsandy1965/car-racer' },
    },
    regression: {
        title: 'Linear Regression', words: 'python streamlit',
        about: 'I first built this in Python with Streamlit.',
        code: { text: 'See that code', href: 'https://github.com/mrsandy1965/Linear-Regression-visualizer' },
    },
};
