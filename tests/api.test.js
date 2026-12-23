import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const project = { findMany: vi.fn(async () => [{ id: 1 }]), update: vi.fn(async ({ data }) => data) };
vi.mock('../server/db.js', () => ({ default: { project } }));

let server;
let base;
beforeAll(async () => {
    process.env.ADMIN_SECRET = 'secret';
    const { default: app } = await import('../server/app.js');
    server = app.listen(0);
    base = `http://127.0.0.1:${server.address().port}/api`;
});
afterAll(() => server.close());

const put = (token, body) => fetch(`${base}/projects/1`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json', ...(token && { 'X-Admin-Token': token }) }, body: JSON.stringify(body),
});

describe('the API', () => {
    it('lists projects for everyone', async () => {
        expect(await (await fetch(`${base}/projects`)).json()).toEqual([{ id: 1 }]);
    });
    it('changes nothing without the admin password', async () => {
        expect((await put(null, {})).status).toBe(401);
        expect((await put('wrong', {})).status).toBe(401);
        expect(project.update).not.toHaveBeenCalled();
    });
    it('keeps the technologies of an edited project', async () => {
        const res = await put('secret', { name: 'CornerShop', techStack: ['React'], description: ['One', 'Two'] });
        expect(await res.json()).toMatchObject({ techStack: ['React'], description: ['One', 'Two'] });
    });
});

describe('Admin safety', () => {
    const post = (path, body, type = 'application/json') => fetch(`${base}/${path}`, { method: 'POST', headers: { 'X-Admin-Token': 'secret', ...(type && { 'Content-Type': type }) }, body });
    it('explains what is wrong with a change instead of saving it', async () => {
        project.update.mockClear();
        const answers = [[{ name: ' ' }, 'Name is missing.'], [{ name: 'A', link: 'javascript:alert(1)' }, 'Live link must start with https://, http:// or mailto:.']];
        for (const [body, error] of answers) {
            const res = await put('secret', body);
            expect([res.status, await res.json()]).toEqual([400, { error }]);
        }
        expect((await fetch(`${base}/projects/abc`, { method: 'DELETE', headers: { 'X-Admin-Token': 'secret' } })).status).toBe(400);
        expect(project.update).not.toHaveBeenCalled();
    });
    it('answers in JSON when the request itself is broken', async () => {
        const res = await post('projects', '{"name":');
        expect([res.status, (await res.json()).error]).toEqual([400, 'The request could not be read.']);
        expect((await fetch(`${base}/nothing`)).status).toBe(404);
    });
    it('takes pictures only, up to 4 MB', async () => {
        const send = (type, size) => { const form = new FormData(); form.append('image', new Blob([new Uint8Array(size)], { type }), 'a'); return post('upload', form, null); };
        expect((await send('image/svg+xml', 10)).status).toBe(400);
        expect((await send('text/html', 10)).status).toBe(400);
        expect((await send('image/png', 5e6)).status).toBe(413);
        expect((await send('image/png', 10)).status).toBe(503); // no Cloudinary account in the tests
    });
    it('stops guessing after ten wrong passwords', async () => { // keep this one last: it locks the address
        let last;
        for (let i = 0; i < 11; i += 1) last = await put('guess', {});
        expect(last.status).toBe(429);
        expect((await put('secret', { name: 'A' })).status).toBe(429);
    });
});
