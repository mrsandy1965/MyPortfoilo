import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { profile, socials, starter } from '#owner';
import shrinkImage from './shrinkImage';

// Content saved at build time by scripts/snapshot.js (absent when the build had no database).
const snapshot = Object.values(
    import.meta.glob('../generated/content.json', { eager: true, import: 'default' })
)[0];

// Copies whichever parts of the content are valid into the state and leaves the rest alone.
const applyContent = (state, { techStack, blogPosts, gallery, socials, projects, about } = {}) => {
    if (Array.isArray(techStack)) state.techStack = techStack;
    if (Array.isArray(blogPosts)) state.blogPosts = blogPosts;
    if (Array.isArray(gallery)) state.gallery = gallery;
    if (Array.isArray(socials)) state.socials = socials;
    if (Array.isArray(projects)) state.projects = projects;
    if (about?.id) state.about = about;
    return state;
};

const fetchJson = async (path) => {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    return res.json();
};

// The browser holds the session in a cookie. The server's own explanation becomes the error.
export const send = async (method, path, body, headers) => {
    const isForm = body instanceof FormData;
    const res = await fetch(`/api/${path}`, {
        method,
        headers: { ...headers, ...(body && !isForm && { 'Content-Type': 'application/json' }) },
        body: isForm || !body ? body : JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error ?? `The server answered ${res.status}. Try again.`);
    return data;
};

const useContentStore = create(
    immer((set, get) => ({
        // Data: the saved content first, then fetchContent() refreshes it
        ...applyContent({
            ...starter, socials,
        }, profile.admin ? snapshot : {}),

        isLoading: false,
        error: null,

        // Admin
        signedIn: null, // null until the server has been asked

        checkSession: async () => {
            const { signedIn } = await send('GET', 'admin/session').catch(() => ({ signedIn: false }));
            set({ signedIn });
        },
        signIn: async (password) => {
            await send('POST', 'admin/verify', undefined, { 'X-Admin-Token': password });
            set({ signedIn: true });
        },
        signOut: async () => {
            await send('POST', 'admin/sign-out').catch(() => {});
            set({ signedIn: false });
        },

        // ---- Fetch (public) ----
        fetchContent: async () => {
            if (!profile.admin) return;
            set((state) => { state.isLoading = true; state.error = null; });
            const paths = {
                techStack: '/api/tech-stack',
                blogPosts: '/api/blog-posts',
                gallery: '/api/gallery',
                socials: '/api/socials',
                projects: '/api/projects',
                about: '/api/about',
            };
            const keys = Object.keys(paths);
            // One failed request must not discard the others
            const results = await Promise.allSettled(keys.map((key) => fetchJson(paths[key])));
            const content = {};
            const errors = [];
            results.forEach((result, i) => {
                if (result.status === 'fulfilled') content[keys[i]] = result.value;
                else errors.push(result.reason.message);
            });
            if (errors.length) console.error('Failed to fetch content:', errors.join('; '));
            set((state) => {
                applyContent(state, content);
                state.isLoading = false;
                state.error = errors[0] ?? null;
            });
        },

        // ---- Admin: every change goes to the API, then the content is read again ----
        updateAbout: async ({ photos, ...about }) => {
            const addresses = await Promise.all(photos.map((photo) => (photo instanceof File ? get().uploadImage(photo) : photo)));
            const saved = await send('PUT', 'about', { ...about, photos: addresses });
            set((state) => { applyContent(state, { about: saved }); });
            return saved;
        },

        uploadImage: async (file) => {
            const form = new FormData();
            form.append('image', await shrinkImage(file));
            return (await send('POST', 'upload', form)).url;
        },

        // `field` is where this kind of content keeps its picture.
        save: async (path, id, data, field, file) => {
            const picture = file ? { [field]: await get().uploadImage(file) } : {};
            await send(id ? 'PUT' : 'POST', id ? `${path}/${id}` : path, { ...data, ...picture });
            await get().fetchContent();
        },
        remove: async (path, body) => {
            await send('DELETE', path, body);
            await get().fetchContent();
        },
    }))
);

export default useContentStore;
