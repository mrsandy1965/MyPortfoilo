import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import useContentStore, { send } from '#store/content';
import useWindowStore from '#store/window';
import { moreLinks, profile } from '#owner';
import useProjects from '#lib/useProjects';
import { safeHref } from '#lib/text';

const addressOf = (socials) => {
    const mail = socials.find(({ link }) => link?.startsWith('mailto:'));
    return mail ? decodeURIComponent(mail.link.slice(7).split('?')[0]) : profile.email;
};

// A first line for each reason to write, so nobody starts from an empty page.
const REASONS = [
    { title: 'A job or internship', subject: 'A role for you', text: `Hi ${profile.shortName},\n\nI saw your portfolio and would like to talk with you about a role. ` },
    { title: 'A project', subject: 'Working together', text: `Hi ${profile.shortName},\n\nI saw your portfolio and have a project I would like your help with. ` },
    { title: 'Something else', subject: `Hello ${profile.shortName}`, text: `Hi ${profile.shortName},\n\n` },
];

const Compose = ({ address, about, direct }) => {
    const reasons = about ? [{ title: about, subject: `About ${about}`, text: `Hi ${profile.shortName},\n\nI looked at ${about} and would like to know more. ` }, ...REASONS] : REASONS;
    const [mail, setMail] = useState({ name: '', email: '', website: '', ...reasons[0] });
    const [state, setState] = useState(null); // 'sending', 'sent', 'opened', or { error }
    const set = (change) => setMail({ ...mail, ...change });
    const [subject, body] = [mail.subject, mail.text].map(encodeURIComponent);

    const submit = async (e) => {
        e.preventDefault();
        if (!direct) {
            window.location.href = `mailto:${address}?subject=${subject}&body=${body}`;
            setState('opened');
            return;
        }
        setState('sending');
        try {
            const { title: _, ...message } = mail;
            await send('POST', 'contact', message);
            setState('sent');
        } catch (error) { setState({ error: error.message }); }
    };

    if (state === 'sent') {
        return (
            <div className="sent" role="status">
                <Check aria-hidden="true" />
                <h4>Your message is sent</h4>
                <p>Thank you, {mail.name.trim()}. I will answer at {mail.email.trim()}.</p>
                <button type="button" className="button" onClick={() => setState(null)}>Write another</button>
            </div>
        );
    }
    return (
        <form className="compose" onSubmit={submit}>
            <fieldset className="reasons">
                <legend>What is it about?</legend>
                {reasons.map((reason) => (
                    <label key={reason.title}><input type="radio" name="reason" checked={mail.title === reason.title} onChange={() => set(reason)} /><span>{reason.title}</span></label>
                ))}
            </fieldset>
            {direct && (
                <div className="compose-who">
                    <label>Your name<input type="text" required autoComplete="name" maxLength={120} value={mail.name} onChange={(e) => set({ name: e.target.value })} /></label>
                    <label>Your email<input type="email" required autoComplete="email" maxLength={200} value={mail.email} onChange={(e) => set({ email: e.target.value })} /></label>
                    <label className="trap" aria-hidden="true">Website<input type="text" tabIndex={-1} autoComplete="off" value={mail.website} onChange={(e) => set({ website: e.target.value })} /></label>
                </div>
            )}
            <label>Subject<input type="text" maxLength={200} value={mail.subject} onChange={(e) => set({ subject: e.target.value })} /></label>
            <label>Message<textarea rows={6} required maxLength={5000} value={mail.text} onChange={(e) => set({ text: e.target.value })} /></label>
            <p role="status" className="compose-status" data-bad={!!state?.error}>
                {state?.error ?? (state === 'opened' ? 'Your email app should be open now. If nothing happened, use Gmail or copy the address above.' : '')}
            </p>
            <div className="actions">
                <button type="submit" className="button button-main" disabled={state === 'sending'}>{direct ? (state === 'sending' ? 'Sending' : 'Send') : 'Send from my email app'}</button>
                <a className="button" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(address)}&su=${subject}&body=${body}`} target="_blank" rel="noopener noreferrer">Send from Gmail<ArrowUpRight aria-hidden="true" /></a>
            </div>
        </form>
    );
};

const Contact = () => {
    const socials = useContentStore((s) => s.socials);
    const param = useWindowStore((s) => s.windows.contact?.param);
    const about = useProjects().find(({ slug }) => slug === param)?.title;
    const [copied, setCopied] = useState(null);
    const [direct, setDirect] = useState(null); // whether the server takes messages; null until it answers
    const address = addressOf(socials);

    useEffect(() => {
        send('GET', 'contact').then(({ open }) => setDirect(open)).catch(() => setDirect(false));
    }, []);

    const copy = async () => {
        try { await navigator.clipboard.writeText(address); setCopied('Copied'); }
        catch { setCopied('Select the address to copy it'); }
        setTimeout(() => setCopied(null), 2500);
    };

    return (
        <div className="page">
            <h3>Email me</h3>
            <div className="address">
                <span>{address}</span>
                <button type="button" className="button" onClick={copy}>
                    {copied === 'Copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    <span aria-live="polite">{copied ?? 'Copy address'}</span>
                </button>
            </div>
            {direct !== null && <Compose key={about} {...{ address, about, direct }} />}
            <ul className="links">
                {[...socials, ...moreLinks].filter(({ link }) => !link?.startsWith('mailto:')).map(({ id, text, link }) => (
                    <li key={id}><a href={safeHref(link)} target="_blank" rel="noopener noreferrer">{text}<ArrowUpRight aria-hidden="true" /></a></li>
                ))}
            </ul>
        </div>
    );
};

export default Contact;
