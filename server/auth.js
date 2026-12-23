import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import limiter from './limiter.js';

const HOURS = 8;
const COOKIE = 'admin_session';
const guesses = limiter(10, 15 * 60 * 1000);

const digest = (text) => createHash('sha256').update(text).digest();
const same = (a, b) => timingSafeEqual(digest(a), digest(b));
const sign = (until) => createHmac('sha256', process.env.ADMIN_SECRET).update(`session ${until}`).digest('hex');

// The session is its own proof: an end time, signed with ADMIN_SECRET. Changing the secret ends every session.
const hasSession = (req) => {
    const value = req.headers.cookie?.split(/;\s*/).find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
    const [until, signature] = (value ?? '').split('.');
    return Number(until) > Date.now() && !!signature && same(signature, sign(until));
};

const setCookie = (req, res, value, seconds) =>
    res.set('Set-Cookie', `${COOKIE}=${value}; Path=/api; Max-Age=${seconds}; HttpOnly; SameSite=Strict${req.secure ? '; Secure' : ''}`);

// Lets a request through with a session, or with the password itself in X-Admin-Token (for scripts).
export const requireAdmin = (req, res, next) => {
    if (!process.env.ADMIN_SECRET) return res.status(500).json({ error: 'ADMIN_SECRET is not set on the server.' });
    if (hasSession(req)) return next();
    if (guesses.full(req.ip)) return res.status(429).json({ error: 'Too many wrong passwords. Try again in 15 minutes.' });
    const token = req.headers['x-admin-token'];
    if (typeof token !== 'string' || !token) return res.status(401).json({ error: 'Sign in first.' });
    if (!same(token, process.env.ADMIN_SECRET)) {
        guesses.add(req.ip);
        return res.status(401).json({ error: 'That password is not right.' });
    }
    guesses.clear(req.ip);
    next();
};

export const signIn = (req, res) => {
    const until = Date.now() + HOURS * 36e5;
    setCookie(req, res, `${until}.${sign(until)}`, HOURS * 3600);
    res.json({ ok: true });
};
export const signOut = (req, res) => { setCookie(req, res, '', 0); res.json({ ok: true }); };
export const session = (req, res) => { res.json({ signedIn: !!process.env.ADMIN_SECRET && hasSession(req) }); };
