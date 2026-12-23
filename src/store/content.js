import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { socials as initialSocials } from '#constants';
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

const useContentStore = create(
    immer((set, get) => ({
        // Data: the saved content first, then fetchContent() refreshes it
        ...applyContent({
            projects: [],
            gallery: [],
            techStack: [],
            blogPosts: [],
            socials: initialSocials,
            about: { name: 'Sandesh', subtitle: '', bio: [], photos: [] },
        }, snapshot),

        isLoading: false,
        error: null,

        // Admin
        adminToken: '',
        adminError: '',
        adminLoading: false,

        setAdminToken: (token) => set((state) => { state.adminToken = token; state.adminError = ''; }),

        verifyAdminToken: async (token) => {
            set((state) => { state.adminLoading = true; state.adminError = ''; });
            try {
                const res = await fetch(`/api/admin/verify`, {
                    method: 'POST',
                    headers: { 'X-Admin-Token': token },
                });
                if (!res.ok) throw new Error('Invalid password');
                set((state) => { state.adminToken = token; state.adminLoading = false; });
                return true;
            } catch (err) {
                set((state) => { state.adminError = err.message; state.adminLoading = false; });
                return false;
            }
        },

        // ---- Fetch (public) ----
        fetchContent: async () => {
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

        updateAbout: async (aboutData, newPhotos) => {
            const token = get().adminToken;
            // Upload any new photos to Cloudinary first
            const uploadedPhotos = await Promise.all(
                (newPhotos || []).map(f => get().uploadImage(f))
            );
            const allPhotos = [
                ...(aboutData.existingPhotos || []),
                ...uploadedPhotos,
            ];
            const res = await fetch(`/api/about`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({ ...aboutData, photos: allPhotos }),
            });
            if (!res.ok) throw new Error('Failed to update about');
            const updated = await res.json();
            set((state) => { applyContent(state, { about: updated }); });
            return updated;
        },

        // ---- Upload Helper ----
        uploadImage: async (file) => {
            const token = get().adminToken;
            const formData = new FormData();
            formData.append('image', await shrinkImage(file));
            const res = await fetch(`/api/upload`, {
                method: 'POST',
                headers: { 'X-Admin-Token': token },
                body: formData,
            });
            if (!res.ok) throw new Error('Image upload failed');
            const data = await res.json();
            return data.url;
        },

        // ---- Projects ----
        createProject: async (projectData, imageFile) => {
            const token = get().adminToken;
            let imageUrl = projectData.imageUrl || '';
            if (imageFile) imageUrl = await get().uploadImage(imageFile);

            const res = await fetch(`/api/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({ ...projectData, imageUrl }),
            });
            if (!res.ok) throw new Error('Failed to create project');
            await get().fetchContent();
        },

        deleteProject: async (id) => {
            const token = get().adminToken;
            const res = await fetch(`/api/projects/${id}`, {
                method: 'DELETE',
                headers: { 'X-Admin-Token': token },
            });
            if (!res.ok) throw new Error('Failed to delete project');
            await get().fetchContent();
        },

        updateProject: async (id, projectData, imageFile) => {
            const token = get().adminToken;
            let imageUrl = projectData.imageUrl || '';
            if (imageFile) imageUrl = await get().uploadImage(imageFile);
            const techArr = Array.isArray(projectData.techStack) ? projectData.techStack
                : (projectData.techStack || '').split(',').map(t => t.trim()).filter(Boolean);
            const res = await fetch(`/api/projects/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({
                    ...projectData,
                    techStack: techArr,
                    description: Array.isArray(projectData.description) ? projectData.description
                        : projectData.description ? [projectData.description] : [],
                    imageUrl,
                }),
            });
            if (!res.ok) throw new Error('Failed to update project');
            await get().fetchContent();
        },

        // ---- Photos ----
        createPhoto: async (photoData, imageFile) => {
            const token = get().adminToken;
            let img = photoData.img || '';
            if (imageFile) img = await get().uploadImage(imageFile);

            const res = await fetch(`/api/gallery`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({ ...photoData, img }),
            });
            if (!res.ok) throw new Error('Failed to create photo');
            await get().fetchContent();
        },

        deletePhoto: async (id) => {
            const token = get().adminToken;
            const res = await fetch(`/api/gallery/${id}`, {
                method: 'DELETE',
                headers: { 'X-Admin-Token': token },
            });
            if (!res.ok) throw new Error('Failed to delete photo');
            await get().fetchContent();
        },

        updatePhoto: async (id, photoData, imageFile) => {
            const token = get().adminToken;
            let img = photoData.img || '';
            if (imageFile) img = await get().uploadImage(imageFile);
            const res = await fetch(`/api/gallery/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({ ...photoData, img }),
            });
            if (!res.ok) throw new Error('Failed to update photo');
            await get().fetchContent();
        },

        // ---- Blog Posts ----
        createBlogPost: async (postData, imageFile) => {
            const token = get().adminToken;
            let image = postData.image || '';
            if (imageFile) image = await get().uploadImage(imageFile);

            const res = await fetch(`/api/blog-posts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({ ...postData, image }),
            });
            if (!res.ok) throw new Error('Failed to create blog post');
            await get().fetchContent();
        },

        deleteBlogPost: async (id) => {
            const token = get().adminToken;
            const res = await fetch(`/api/blog-posts/${id}`, {
                method: 'DELETE',
                headers: { 'X-Admin-Token': token },
            });
            if (!res.ok) throw new Error('Failed to delete blog post');
            await get().fetchContent();
        },

        updateBlogPost: async (id, postData, imageFile) => {
            const token = get().adminToken;
            let image = postData.image || '';
            if (imageFile) image = await get().uploadImage(imageFile);
            const tagsArr = Array.isArray(postData.tags) ? postData.tags
                : (postData.tags || '').split(',').map(t => t.trim()).filter(Boolean);
            const res = await fetch(`/api/blog-posts/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({ ...postData, tags: tagsArr, image }),
            });
            if (!res.ok) throw new Error('Failed to update blog post');
            await get().fetchContent();
        },

        // ---- Tech Stack ----
        addTechItem: async (category, item) => {
            const token = get().adminToken;
            const res = await fetch(`/api/tech-stack`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({ category, item }),
            });
            if (!res.ok) throw new Error('Failed to add tech item');
            await get().fetchContent();
        },

        removeTechItem: async (category, item) => {
            const token = get().adminToken;
            const res = await fetch(`/api/tech-stack/item`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify({ category, item }),
            });
            if (!res.ok) throw new Error('Failed to remove tech item');
            await get().fetchContent();
        },

        // ---- Socials ----
        createSocial: async (socialData) => {
            const token = get().adminToken;
            const res = await fetch(`/api/socials`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify(socialData),
            });
            if (!res.ok) throw new Error('Failed to create social');
            await get().fetchContent();
        },

        deleteSocial: async (id) => {
            const token = get().adminToken;
            const res = await fetch(`/api/socials/${id}`, {
                method: 'DELETE',
                headers: { 'X-Admin-Token': token },
            });
            if (!res.ok) throw new Error('Failed to delete social');
            await get().fetchContent();
        },

        updateSocial: async (id, socialData) => {
            const token = get().adminToken;
            const res = await fetch(`/api/socials/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
                body: JSON.stringify(socialData),
            });
            if (!res.ok) throw new Error('Failed to update social');
            await get().fetchContent();
        },
    }))
);

export default useContentStore;
