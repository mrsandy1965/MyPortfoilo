import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import useContentStore from '#store/content';
import useWindowStore from '#store/window';
import { moreLinks, profile } from '#data/profile';
import useProjects from '#lib/useProjects';
import { safeHref } from '#lib/text';

const addressOf = (socials) => {
    const mail = socials.find(({ link }) => link?.startsWith('mailto:'));
    return mail ? decodeURIComponent(mail.link.slice(7).split('?')[0]) : profile.email;
};

// A first line for each reason to write, so nobody starts from an empty page.
const REASONS = [
    { title: 'A job or internship', subject: 'A role for you', text: 'Hi Sandesh,\n\nI saw your portfolio and would like to talk with you about a role. ' },
    { title: 'A project', subject: 'Working together', text: 'Hi Sandesh,\n\nI saw your portfolio and have a project I would like your help with. ' },
    { title: 'Something else', subject: 'Hello Sandesh', text: 'Hi Sandesh,\n\n' },
];

const Compose = ({ address, about }) => {
    const reasons = about ? [{ title: about, subject: `About ${about}`, text: `Hi Sandesh,\n\nI looked at ${about} and would like to know more. ` }, ...REASONS] : REASONS;
    const [mail, setMail] = useState(reasons[0]);
    const set = (change) => setMail({ ...mail, ...change });
    const [subject, body] = [mail.subject, mail.text].map(encodeURIComponent);
    return (
        <form className="compose" onSubmit={(e) => { e.preventDefault(); window.location.href = `mailto:${address}?subject=${subject}&body=${body}`; }}>
            <fieldset className="reasons">
                <legend>What is it about?</legend>
                {reasons.map((reason) => (
                    <label key={reason.title}><input type="radio" name="reason" checked={mail.title === reason.title} onChange={() => setMail(reason)} /><span>{reason.title}</span></label>
                ))}
            </fieldset>
            <label>Subject<input type="text" value={mail.subject} onChange={(e) => set({ subject: e.target.value })} /></label>
            <label>Message<textarea rows={6} required value={mail.text} onChange={(e) => set({ text: e.target.value })} /></label>
            <div className="actions">
                <button type="submit" className="button button-main">Send from my email app</button>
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
    const address = addressOf(socials);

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
            <Compose key={about} address={address} about={about} />
            <ul className="links">
                {[...socials, ...moreLinks].filter(({ link }) => !link?.startsWith('mailto:')).map(({ id, text, link }) => (
                    <li key={id}><a href={safeHref(link)} target="_blank" rel="noopener noreferrer">{text}<ArrowUpRight aria-hidden="true" /></a></li>
                ))}
            </ul>
        </div>
    );
};

export default Contact;
