// Saves the public content into the build, so the site can show it before (or without) the API.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import prisma from '../server/db.js';

const OUT_DIR = new URL('../src/generated/', import.meta.url);
const OUT_FILE = new URL('content.json', OUT_DIR);
const TIMEOUT_MS = 30000;

const load = async () => {
    const [techStack, blogPosts, gallery, socials, projects, about] = await Promise.all([
        prisma.techStack.findMany({ orderBy: { id: 'asc' } }),
        prisma.blogPost.findMany({ orderBy: { id: 'desc' } }),
        prisma.galleryPhoto.findMany({ orderBy: { id: 'asc' } }),
        prisma.socialProfile.findMany({ orderBy: { id: 'asc' } }),
        prisma.project.findMany({ orderBy: { id: 'asc' } }),
        prisma.about.findFirst(),
    ]);
    return { techStack, blogPosts, gallery, socials, projects, about };
};

const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`no answer after ${TIMEOUT_MS / 1000}s`)), TIMEOUT_MS);
});

await rm(OUT_FILE, { force: true });

if (!process.env.DATABASE_URL) {
    console.warn('[snapshot] DATABASE_URL is not set, building without saved content.');
} else {
    try {
        const content = await Promise.race([load(), timeout]);
        await mkdir(OUT_DIR, { recursive: true });
        await writeFile(OUT_FILE, JSON.stringify(content));
        console.log(`[snapshot] Saved ${content.projects.length} projects and ${content.blogPosts.length} blog posts.`);
    } catch (err) {
        console.warn('[snapshot] Could not read the database, building without saved content:', err.message.trim() || err.name);
    }
}
process.exit(0);
