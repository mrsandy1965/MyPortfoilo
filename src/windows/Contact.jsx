import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import useContentStore from '#store/content';
import { moreLinks, profile } from '#data/profile';
import { safeHref } from '#lib/text';

const addressOf = (socials) => {
    const mail = socials.find(({ link }) => link?.startsWith('mailto:'));
    return mail ? decodeURIComponent(mail.link.slice(7).split('?')[0]) : profile.email;
};

const Contact = () => {
    const socials = useContentStore((s) => s.socials);
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [copied, setCopied] = useState(null);
    const address = addressOf(socials);
    const mailto = `mailto:${address}?subject=${encodeURIComponent(subject || 'Hello Sandesh')}&body=${encodeURIComponent(message)}`;

    const copy = async () => {
        try { await navigator.clipboard.writeText(address); setCopied('Copied'); }
        catch { setCopied('Select the address to copy it'); }
        setTimeout(() => setCopied(null), 2500);
    };

    return (
        <div className="page">
            <h3>Write to me</h3>
            <div className="address">
                <span>{address}</span>
                <button type="button" className="button" onClick={copy}>
                    {copied === 'Copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    <span aria-live="polite">{copied ?? 'Copy address'}</span>
                </button>
            </div>
            <form className="compose" onSubmit={(e) => { e.preventDefault(); window.location.href = mailto; }}>
                <label>Subject<input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
                <label>Message<textarea rows={6} required value={message} onChange={(e) => setMessage(e.target.value)} /></label>
                <button type="submit" className="button button-main">Continue in your email app</button>
            </form>
            <ul className="links">
                {[...socials, ...moreLinks].filter(({ link }) => !link?.startsWith('mailto:')).map(({ id, text, link }) => (
                    <li key={id}><a href={safeHref(link)} target="_blank" rel="noopener noreferrer">{text}<ArrowUpRight aria-hidden="true" /></a></li>
                ))}
            </ul>
        </div>
    );
};

export default Contact;
