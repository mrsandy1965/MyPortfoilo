import { useState } from 'react';
import { ChevronLeft, Trash2 } from 'lucide-react';
import { profile } from '#owner';
import { send } from '#store/content';

const when = new Intl.DateTimeFormat(profile.locale, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const Messages = ({ messages, setMessages, work, busy }) => {
    const [picked, setPicked] = useState(null);
    const shown = messages?.find(({ id }) => id === picked);
    const open = (message) => {
        setPicked(message.id);
        if (message.read) return;
        setMessages(messages.map((m) => (m === message ? { ...m, read: true } : m)));
        send('PATCH', `messages/${message.id}`, { read: true }).catch(() => {});
    };
    const drop = async () => {
        if (!window.confirm(`Delete the message from ${shown.name}? This cannot be undone.`)) return;
        if (await work(() => send('DELETE', `messages/${shown.id}`), 'Deleted')) { setMessages(messages.filter((m) => m !== shown)); setPicked(null); }
    };

    if (shown) {
        const reply = `mailto:${encodeURIComponent(shown.email)}?subject=${encodeURIComponent(`Re: ${shown.subject}`)}`;
        return (
            <article>
                <button type="button" className="back" onClick={() => setPicked(null)}><ChevronLeft aria-hidden="true" />Messages</button>
                <h3>{shown.subject}</h3>
                <p className="lede">{shown.name}, {shown.email}, {when.format(new Date(shown.createdAt))}</p>
                <p className="message-text">{shown.text}</p>
                <div className="actions">
                    <a className="button button-main" href={reply}>Reply</a>
                    <button type="button" className="button" onClick={drop} disabled={busy}><Trash2 aria-hidden="true" />Delete</button>
                </div>
            </article>
        );
    }
    return (
        <>
            <h3>Messages</h3>
            {messages === null && <p className="empty">Messages could not be read. If this is a new site, run “npx prisma db push” once to make the table for them.</p>}
            {messages?.length === 0 && <p className="empty">No messages yet. What visitors write in the Contact window arrives here.</p>}
            <ul className="admin-list">
                {messages?.map((message) => (
                    <li key={message.id} data-unread={!message.read || undefined}>
                        <button type="button" className="admin-message" onClick={() => open(message)}>
                            <strong>{message.name}{!message.read && <span className="sr-only">, not read</span>}</strong><span>{message.subject}</span><time dateTime={message.createdAt}>{when.format(new Date(message.createdAt))}</time>
                        </button>
                    </li>
                ))}
            </ul>
        </>
    );
};

export default Messages;
