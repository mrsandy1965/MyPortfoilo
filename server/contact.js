import prisma from './db.js';
import { Problem, fields } from './fields.js';
import limiter from './limiter.js';

const sent = limiter(5, 60 * 60 * 1000);
let stored = false; // the Message table was seen, so there is no need to look again

const canStore = async () => {
    if (stored || !process.env.DATABASE_URL) return stored;
    try { await prisma.message.count(); stored = true; } catch { /* the table is made by `npx prisma db push` */ }
    return stored;
};
const canMail = () => !!(process.env.RESEND_API_KEY && process.env.CONTACT_EMAIL);

const mail = async ({ name, email, subject, text }) => {
    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>', to: [process.env.CONTACT_EMAIL],
            reply_to: email, subject: `${subject} (from ${name})`.replace(/[\r\n]+/g, ' '), text: `${text}\n\n${name}\n${email}`,
        }),
    });
    if (!res.ok) throw new Error(`Resend answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
};

// Tells the site whether to show its own form or the visitor's email app.
export const contactStatus = async (req, res) => { res.json({ open: canMail() || await canStore() }); };

export const receiveMessage = async (req, res) => {
    const body = req.body ?? {};
    if (body.website) return res.status(201).json({ ok: true }); // a field people cannot see, which only robots fill in
    const message = fields.message(body);
    if (sent.full(req.ip)) throw new Problem('That is a lot of messages. Please use the email address instead.');
    const ways = [...(await canStore() ? [prisma.message.create({ data: message })] : []), ...(canMail() ? [mail(message)] : [])];
    const results = await Promise.allSettled(ways);
    results.forEach(({ reason }) => reason && console.error(reason));
    if (!results.some(({ status }) => status === 'fulfilled')) return res.status(503).json({ error: 'The message could not be delivered. Please use the email address instead.' });
    sent.add(req.ip);
    res.status(201).json({ ok: true });
};
