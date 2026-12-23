// Turns what Admin sends into rows the database accepts. A Problem becomes a 400 answer with its message.
export class Problem extends Error {}

const LONGEST = 5000;

const text = (value, label, { required = false, fallback = '' } = {}) => {
    if (value === undefined || value === null || value === '') {
        if (required) throw new Problem(`${label} is missing.`);
        return fallback;
    }
    if (typeof value !== 'string') throw new Problem(`${label} must be text.`);
    if (value.length > LONGEST) throw new Problem(`${label} is longer than ${LONGEST} characters.`);
    if (required && !value.trim()) throw new Problem(`${label} is missing.`);
    return value;
};

// Web, mail and same-site addresses. Anything else could run code when it is pressed.
const address = (value, label, options) => {
    const url = text(value, label, options);
    if (url && !/^(https?:\/\/|mailto:|\/(?!\/))/i.test(url)) throw new Problem(`${label} must start with https://, http:// or mailto:.`);
    return url;
};

const list = (value, label, separator) => {
    const items = Array.isArray(value) ? value : text(value, label).split(separator);
    return items.map((item) => text(item, label).trim()).filter(Boolean);
};

const today = () => new Date();

export const idOf = (req) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new Problem('That is not a valid id.');
    return id;
};

export const fields = {
    about: (body) => ({
        name: text(body.name, 'Name'),
        subtitle: text(body.subtitle, 'Subtitle'),
        bio: list(body.bio, 'Bio', '\n'),
        photos: list(body.photos ?? [], 'Photos', ',').map((url) => address(url, 'Photo')),
    }),
    project: (body) => ({
        name: text(body.name, 'Name', { required: true }),
        icon: address(body.icon, 'Icon'),
        description: list(body.description, 'Description', '\n'),
        link: address(body.link, 'Live link', { fallback: null }),
        githubLink: address(body.githubLink, 'Code link', { fallback: null }),
        imageUrl: address(body.imageUrl, 'Picture', { fallback: null }),
        techStack: list(body.techStack, 'Technologies', ','),
    }),
    blogPost: (body) => ({
        title: text(body.title, 'Title', { required: true }),
        date: text(body.date, 'Date') || today().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        image: address(body.image, 'Picture'),
        link: address(body.link, 'Link', { required: true }),
        tags: list(body.tags, 'Tags', ','),
    }),
    galleryPhoto: (body) => ({
        title: text(body.title, 'Title', { required: true }),
        img: address(body.img, 'Picture', { required: true }),
        date: text(body.date, 'Date') || today().toISOString().split('T')[0],
        tags: list(body.tags, 'Tags', ','),
        isFavorite: body.isFavorite === true,
    }),
    socialProfile: (body) => ({
        text: text(body.text, 'Platform', { required: true }),
        icon: address(body.icon, 'Icon'),
        bg: text(body.bg, 'Colour', { fallback: '#24292f' }),
        link: address(body.link, 'Link', { required: true }),
    }),
    message: (body) => {
        const email = text(body.email, 'Your email address', { required: true }).trim();
        if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) || email.length > 200) throw new Problem('That email address does not look right.');
        return {
            name: text(body.name, 'Your name', { required: true }).trim().slice(0, 120), email,
            subject: text(body.subject, 'Subject', { fallback: 'A message from your portfolio' }).slice(0, 200),
            text: text(body.text, 'Message', { required: true }),
        };
    },
    tech: (body) => ({
        category: text(body.category, 'Category', { required: true }).trim(),
        item: text(body.item, 'Skill', { required: true }).trim(),
    }),
};
