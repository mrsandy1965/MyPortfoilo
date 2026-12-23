// What Admin can edit. `path` is the address in the API, `list` the place in the content store,
// `picture` the field that holds a picture. Lines and commas are split into lists by the server.
const words = (value) => (value ?? []).join(', ');
const lines = (value) => (value ?? []).join('\n');

export const KINDS = {
    projects: {
        title: 'Projects', one: 'project', path: 'projects', list: 'projects', picture: 'imageUrl', nameOf: ({ name }) => name, about: ({ techStack }) => words(techStack),
        fields: [
            { name: 'name', label: 'Name', required: true, hint: 'A dash makes a subtitle: Atlas - Maps for hikers' },
            { name: 'description', label: 'Description', lines: 6, read: lines, hint: 'One paragraph on each line. Start with the problem it solves and what you did.' },
            { name: 'link', label: 'Live site', type: 'url' },
            { name: 'githubLink', label: 'Code', type: 'url' },
            { name: 'techStack', label: 'Technologies', read: words, hint: 'With commas: React, Node.js, PostgreSQL' },
        ],
        keep: ['icon'],
    },
    photos: {
        title: 'Photos', one: 'photo', path: 'gallery', list: 'gallery', picture: 'img', needsPicture: true, nameOf: ({ title }) => title, about: ({ tags }) => words(tags),
        fields: [
            { name: 'title', label: 'Title', required: true },
            { name: 'tags', label: 'Albums', read: words, hint: 'With commas: memories, places, people' },
            { name: 'isFavorite', label: 'A favourite', check: true },
        ],
        keep: ['date'],
    },
    reading: {
        title: 'Reading list', one: 'article', path: 'blog-posts', list: 'blogPosts', picture: 'image', nameOf: ({ title }) => title, about: ({ link }) => link,
        fields: [
            { name: 'title', label: 'Title', required: true },
            { name: 'link', label: 'Address', type: 'url', required: true },
            { name: 'tags', label: 'Topics', read: words, hint: 'With commas: Design, Tools' },
        ],
        keep: ['date'],
    },
    links: {
        title: 'Links', one: 'link', path: 'socials', list: 'socials', nameOf: ({ text }) => text, about: ({ link }) => link,
        fields: [
            { name: 'text', label: 'Name', required: true, hint: 'GitHub, LinkedIn, Email' },
            { name: 'link', label: 'Address', required: true, hint: 'https:// for a page, mailto: for an email address' },
        ],
        keep: ['icon', 'bg'],
    },
};

// The form's first values, for an item or for a new one.
export const valuesOf = ({ fields, picture }, item) => ({
    ...Object.fromEntries(fields.map(({ name, read, check }) => [name, check ? !!item?.[name] : read ? read(item?.[name]) : item?.[name] ?? ''])),
    ...(picture && { [picture]: item?.[picture] ?? '' }),
});
