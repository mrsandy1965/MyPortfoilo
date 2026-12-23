import { describe, expect, it, vi } from 'vitest';
import { formatDate, hostOf, safeHref, slugify, splitProjectName } from '../src/lib/text.js';
import { sized } from '../src/lib/image.js';
import { buildIndex, search } from '../src/lib/search.js';
import { layersOf, projectsWith, techOf } from '../src/lib/stack.js';
import { history } from '../src/data/profile.js';
import { complete, resolvePath, run } from '../src/lib/shell.js';
import { buildPlainContent } from '../scripts/pageContent.js';
import { allProjects } from '../src/lib/projects.js';
import { WALLPAPERS, detectSystem, resolveSystem, systemsFor } from '../src/lib/systems.js';
import { apps } from '../src/constants/index.js';

const content = {
    projects: [
        { id: 1, name: 'MESSMATEE - MESS MANAGEMENT SYSTEM', description: ['Campus dining.'], link: 'https://mess.example', techStack: ['Next.js', 'Prisma'] },
        { id: 2, name: 'EngageCart', description: ['A shop.'], githubLink: 'https://github.com/x/y', techStack: [] },
    ],
    techStack: [{ category: 'Frontend', items: ['React.js'] }],
    socials: [{ id: 1, text: 'Email', link: 'mailto:a@b.c?subject=Hi' }],
    blogPosts: [], about: { bio: ['Hello.'] },
};

describe('text', () => {
    it('splits and calms project names', () => {
        expect(splitProjectName('MESSMATEE - MESS MANAGEMENT SYSTEM')).toEqual({ title: 'Messmatee', subtitle: 'Mess Management System' });
        expect(splitProjectName('AI CAREER COACH').title).toBe('AI Career Coach');
        expect(splitProjectName('EngageCart')).toEqual({ title: 'EngageCart', subtitle: '' });
    });
    it('makes slugs, hosts and dates', () => {
        expect(slugify('AI Career Coach')).toBe('ai-career-coach');
        expect(hostOf('https://www.jsmastery.com/blog')).toBe('jsmastery.com');
        expect(hostOf('nonsense')).toBe('');
        expect(formatDate('2026-03-05')).toBe('March 2026');
        expect(formatDate('last summer')).toBe('last summer');
    });
    it('refuses addresses that could run code', () => {
        expect(safeHref('https://a.b')).toBe('https://a.b');
        expect(safeHref('javascript:alert(1)')).toBeUndefined();
        expect(safeHref('//evil.example')).toBeUndefined();
        expect(safeHref(null)).toBeUndefined();
    });
});

describe('images', () => {
    it('resizes Cloudinary images once and leaves others alone', () => {
        const url = 'https://res.cloudinary.com/me/image/upload/v177/portfolio/a.jpg';
        expect(sized(url, 'w_10')).toBe('https://res.cloudinary.com/me/image/upload/f_auto,q_auto,w_10/v177/portfolio/a.jpg');
        expect(sized(sized(url, 'w_10'), 'w_20')).toBe(sized(url, 'w_10'));
        expect(sized('/images/project-1.png')).toBe('/images/project-1.png');
    });
});

describe('search', () => {
    const index = buildIndex({ content, apps, actions: [], history });
    it('finds projects by name and by technology', () => {
        expect(search(index, 'mess')[0].title).toBe('Messmatee');
        expect(search(index, 'prisma')[0].title).toBe('Messmatee');
        expect(search(index, 'resume')[0].title).toBe('Résumé');
        expect(search(index, 'zzz')).toEqual([]);
    });
    it('finds experience', () => {
        for (const query of ['internship', 'iris', 'c++', 'machine learning', 'robomaze']) {
            expect(search(index, query)[0]?.open[0], query).toBe('about');
        }
    });
    it('keeps Admin out of the results', () => {
        expect(search(index, 'admin').some((item) => item.title === 'Admin')).toBe(false);
    });
});

describe('technologies', () => {
    it('reads them from the description when none are saved', () => {
        expect(techOf({ techStack: [], description: ['A shop (React, Node.js, MongoDB, Socket.io). Reacts quickly to every express order.'] }))
            .toEqual(['React.js', 'Node.js', 'Express', 'Socket.io', 'MongoDB']);
        expect(techOf(content.projects[0])).toEqual(['Next.js', 'Prisma']);
    });
    it('sorts them into layers and finds shared ones', () => {
        expect(layersOf(content.projects[0]).map(({ id }) => id)).toEqual(['browser', 'data']);
        expect(layersOf({ techStack: ['Zig'] })[0].id).toBe('other');
        expect(projectsWith([{ techStack: ['React'] }, { techStack: ['Vue'] }], 'React.js')).toHaveLength(1);
    });
});

describe('terminal', () => {
    const ctx = () => ({
        content, apps, profile: { name: 'Sandesh Lendve' }, history, wallpapers: WALLPAPERS, systems: systemsFor(false), startSystem: vi.fn(), openApp: vi.fn(), closeApp: vi.fn(),
        prefs: { setTheme: vi.fn(), setWallpaper: vi.fn() },
    });
    it('walks the files', () => {
        expect(run('ls projects', { ctx: ctx() }).out).toEqual(['messmatee/', 'engagecart/']);
        expect(run('cd projects/messmatee', { ctx: ctx() }).cwd).toEqual(['projects', 'messmatee']);
        expect(run('ls', { ctx: ctx(), cwd: ['projects', 'engagecart'] }).out).toEqual(['readme.md', 'source.url']);
        expect(run('cat contact.txt', { ctx: ctx() }).out[0].text).toBe('Email: a@b.c');
        expect(run('cd nowhere', { ctx: ctx() }).out[0]).toMatch('no such folder');
        expect(resolvePath(['projects'], '../..')).toEqual([]);
    });
    it('opens apps and projects', () => {
        const c = ctx();
        run('open engagecart', { ctx: c });
        expect(c.openApp).toHaveBeenLastCalledWith('projects', 'engagecart');
        run('open Résumé', { ctx: c });
        expect(c.openApp).toHaveBeenLastCalledWith('resume');
        run('admin', { ctx: c });
        expect(c.openApp).toHaveBeenLastCalledWith('admin');
    });
    it('changes the system and the wallpaper', () => {
        const c = ctx();
        run('system linux', { ctx: c });
        expect(c.startSystem).toHaveBeenCalledWith('linux');
        expect(run('system ios', { ctx: c }).out[0]).toMatch('Usage');
        run('wallpaper hills', { ctx: c });
        expect(c.prefs.setWallpaper).toHaveBeenCalledWith('hills');
        expect(run('cat certificates.txt', { ctx: c }).out[0].text).toBe('AI For Everyone');
    });
    it('treats built-in object names as unknown commands', () => {
        expect(run('constructor', { ctx: ctx() }).out[0]).toMatch('command not found');
        expect(run('cat __proto__', { ctx: ctx() }).out[0]).toMatch('no such file');
    });
    it('completes commands and files', () => {
        expect(complete('proj', { ctx: ctx() })).toBe('projects ');
        expect(complete('cat projects/mess', { ctx: ctx() })).toBe('cat projects/messmatee/');
        expect(complete('open eng', { ctx: ctx() })).toBe('open engagecart');
    });
});

describe('plain version of the page', () => {
    it('includes the projects and escapes what is in the database', () => {
        const html = buildPlainContent({ ...content, projects: [{ name: '<script>x</script>', link: 'javascript:x' }] });
        expect(html).not.toContain('<script>');
        expect(html).not.toContain('javascript:');
        expect(buildPlainContent(content)).toContain('Messmatee');
    });
});

describe('the résumé’s projects', () => {
    it('come first, and the version saved in Admin wins', () => {
        const saved = [
            { id: 1, name: 'EngageCart', link: 'https://engage-cart.vercel.app/' },
            { id: 2, name: 'MESSMATEE', link: 'https://mess-matee.vercel.app/' },
            { id: 3, name: 'No link' },
        ];
        expect(allProjects(saved).map(({ name }) => name)).toEqual(['MESSMATEE', 'Webs Jyoti - Corporate training website', 'Diljit Dosanjh fan page', 'EngageCart', 'No link']);
        expect(allProjects(saved)[0]).toMatchObject({ id: 2, date: 'October 2025' });
        const own = { id: 9, name: 'My words', link: 'https://diljitdosanjh.vercel.app' };
        expect(allProjects([own]).filter(({ link }) => link?.includes('diljit'))).toMatchObject([{ id: 9, name: 'My words' }]);
    });
});

describe('the visitor’s system', () => {
    it.each([
        ['MacIntel', 'Macintosh; Intel Mac OS X', false, 'macos'],
        ['Win32', 'Windows NT 10.0; Win64', false, 'windows'],
        ['Linux x86_64', 'X11; Linux x86_64', false, 'linux'],
        ['iPhone', 'iPhone; CPU iPhone OS 18_0 like Mac OS X', true, 'ios'],
        ['Linux armv81', 'Linux; Android 15; Pixel 9', true, 'android'],
        ['Windows', 'Windows NT 10.0', true, 'android'],
        ['', '', false, 'linux'],
    ])('%s %s', (platform, userAgent, phone, expected) => {
        expect(detectSystem({ platform, userAgent }, phone)).toBe(expected);
    });
    it('gives way to the visitor’s choice', () => {
        vi.stubGlobal('navigator', { platform: 'MacIntel', userAgent: '' });
        expect(resolveSystem('linux', false)).toBe('linux');
        expect(resolveSystem('linux', true)).toBe('ios');
        expect(resolveSystem('auto', false)).toBe('macos');
        vi.unstubAllGlobals();
    });
});
