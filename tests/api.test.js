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
        const res = await put('secret', { name: 'EngageCart', techStack: ['React'], description: ['One', 'Two'] });
        expect(await res.json()).toMatchObject({ techStack: ['React'], description: ['One', 'Two'] });
    });
});
