import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';
import { requireAdmin, session, signIn, signOut } from './auth.js';
import { contactStatus, receiveMessage } from './contact.js';
import prisma from './db.js';
import findDatabaseProblem from './databaseProblem.js';
import { Problem, fields, idOf } from './fields.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Vercel puts the visitor's address in a header

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// SVG is left out on purpose: it can carry scripts.
const PICTURES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4400 * 1024, files: 1 }, // Vercel refuses requests over 4.5 MB
    fileFilter: (req, file, done) => (PICTURES.includes(file.mimetype) ? done(null, true) : done(new Problem('Upload a JPG, PNG, WebP, GIF or AVIF picture.'))),
});

const uploadToCloudinary = (buffer) =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: 'portfolio', resource_type: 'image' },
            (error, result) => (error ? reject(error) : resolve(result)),
        );
        Readable.from(buffer).pipe(stream);
    });

// The site and the API share one origin (Vite proxies /api in development), so no CORS headers are sent.
app.use(express.json({ limit: '200kb' }));

// Runs a handler and turns whatever goes wrong into an answer that Admin can show.
const answer = (failure, handler) => async (req, res) => {
    try {
        await handler(req, res);
    } catch (error) {
        if (error instanceof Problem) return res.status(400).json({ error: error.message });
        if (error.code === 'P2021') return res.status(503).json({ error: 'The database is missing a table. Run: npx prisma db push' });
        if (error.code === 'P2025') return res.status(404).json({ error: 'That no longer exists. Refresh the data.' });
        console.error(error);
        res.status(500).json({ error: failure });
    }
};

app.get('/api/health', async (req, res) => {
    const timestamp = new Date().toISOString();
    const problem = await findDatabaseProblem();
    if (problem) return res.status(503).json({ status: 'error', timestamp, message: problem });
    res.json({ status: 'success', timestamp, message: 'Server and database are healthy' });
});

app.get('/api/admin/session', session);
app.post('/api/admin/verify', requireAdmin, signIn);
app.post('/api/admin/sign-out', signOut);

// ---- Messages from visitors ----

app.get('/api/contact', contactStatus);
app.post('/api/contact', answer('The message could not be sent. Please use the email address instead.', receiveMessage));

app.get('/api/messages', requireAdmin, answer('Failed to fetch messages', async (req, res) => {
    res.json(await prisma.message.findMany({ orderBy: { id: 'desc' }, take: 200 }));
}));
app.patch('/api/messages/:id', requireAdmin, answer('Failed to update message', async (req, res) => {
    res.json(await prisma.message.update({ where: { id: idOf(req) }, data: { read: req.body?.read === true } }));
}));
app.delete('/api/messages/:id', requireAdmin, answer('Failed to delete message', async (req, res) => {
    await prisma.message.delete({ where: { id: idOf(req) } });
    res.json({ ok: true });
}));

// ---- About: a single row ----

app.get('/api/about', answer('Failed to fetch about', async (req, res) => {
    // Without a row there is no id, and the site keeps showing what is in src/owner
    res.json(await prisma.about.findFirst() ?? { name: '', subtitle: '', bio: [], photos: [] });
}));

app.put('/api/about', requireAdmin, answer('Failed to update about', async (req, res) => {
    const data = fields.about(req.body ?? {});
    const existing = await prisma.about.findFirst();
    res.json(existing
        ? await prisma.about.update({ where: { id: existing.id }, data })
        : await prisma.about.create({ data }));
}));

// ---- Pictures ----

app.post('/api/upload', requireAdmin, upload.single('image'), answer('Image upload failed', async (req, res) => {
    if (!req.file) throw new Problem('No file uploaded');
    if (!process.env.CLOUDINARY_CLOUD_NAME) return res.status(503).json({ error: 'Picture uploads are off: the CLOUDINARY_ values are not set.' });
    const result = await uploadToCloudinary(req.file.buffer);
    res.json({ url: result.secure_url, publicId: result.public_id });
}));

// ---- Projects, posts, photos and links: list, add, change, remove ----

const collections = [
    { path: 'projects', model: 'project', one: 'project', order: 'asc' },
    { path: 'blog-posts', model: 'blogPost', one: 'blog post', order: 'desc' },
    { path: 'gallery', model: 'galleryPhoto', one: 'photo', order: 'asc' },
    { path: 'socials', model: 'socialProfile', one: 'social', order: 'asc' },
];

for (const { path, model, one, order } of collections) {
    const url = `/api/${path}`;
    app.get(url, answer(`Failed to fetch ${path}`, async (req, res) => {
        res.json(await prisma[model].findMany({ orderBy: { id: order } }));
    }));
    app.post(url, requireAdmin, answer(`Failed to create ${one}`, async (req, res) => {
        res.status(201).json(await prisma[model].create({ data: fields[model](req.body ?? {}) }));
    }));
    app.put(`${url}/:id`, requireAdmin, answer(`Failed to update ${one}`, async (req, res) => {
        res.json(await prisma[model].update({ where: { id: idOf(req) }, data: fields[model](req.body ?? {}) }));
    }));
    app.delete(`${url}/:id`, requireAdmin, answer(`Failed to delete ${one}`, async (req, res) => {
        await prisma[model].delete({ where: { id: idOf(req) } });
        res.json({ ok: true });
    }));
}

app.patch('/api/gallery/:id/favorite', requireAdmin, answer('Failed to toggle favorite', async (req, res) => {
    const id = idOf(req);
    const photo = await prisma.galleryPhoto.findUnique({ where: { id } });
    if (!photo) return res.status(404).json({ error: 'Photo not found' });
    res.json(await prisma.galleryPhoto.update({ where: { id }, data: { isFavorite: !photo.isFavorite } }));
}));

// ---- Skills: one row for each category ----

app.get('/api/tech-stack', answer('Failed to fetch tech stack', async (req, res) => {
    res.json(await prisma.techStack.findMany({ orderBy: { id: 'asc' } }));
}));

app.post('/api/tech-stack', requireAdmin, answer('Failed to add tech stack item', async (req, res) => {
    const { category, item } = fields.tech(req.body ?? {});
    const existing = await prisma.techStack.findUnique({ where: { category } });
    if (!existing) return res.status(201).json(await prisma.techStack.create({ data: { category, items: [item] } }));
    if (existing.items.includes(item)) return res.json(existing);
    res.json(await prisma.techStack.update({ where: { category }, data: { items: { push: item } } }));
}));

app.delete('/api/tech-stack/item', requireAdmin, answer('Failed to remove tech stack item', async (req, res) => {
    // Taken as they are, so older entries with stray spaces can still be removed
    const { category, item } = req.body ?? {};
    if (typeof category !== 'string' || typeof item !== 'string') throw new Problem('Category and skill are needed.');
    const existing = await prisma.techStack.findUnique({ where: { category } });
    if (!existing) return res.status(404).json({ error: 'Category not found' });
    const items = existing.items.filter((name) => name !== item);
    if (!items.length) {
        await prisma.techStack.delete({ where: { category } });
        return res.json({ ok: true, deleted: true });
    }
    res.json(await prisma.techStack.update({ where: { category }, data: { items } }));
}));

app.delete('/api/tech-stack/:category', requireAdmin, answer('Failed to delete tech stack category', async (req, res) => {
    await prisma.techStack.delete({ where: { category: req.params.category } });
    res.json({ ok: true });
}));

app.use('/api', (req, res) => { res.status(404).json({ error: 'There is nothing at this address.' }); });

// Problems from reading the request itself: broken JSON, or a file that is too big or not a picture.
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'The picture is over 4 MB.' });
    if (error instanceof Problem || error instanceof multer.MulterError) return res.status(400).json({ error: error.message });
    if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ error: 'The request could not be read.' });
    console.error(error);
    res.status(500).json({ error: 'Something went wrong on the server.' });
});

export default app;
