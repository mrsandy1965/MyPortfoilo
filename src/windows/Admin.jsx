import { useEffect, useRef, useState } from 'react';
import { LogOut } from 'lucide-react';
import AboutForm from './admin/AboutForm';
import Collection from './admin/Collection';
import { Field } from './admin/Field';
import { KINDS } from './admin/kinds';
import Messages from './admin/Messages';
import Skills from './admin/Skills';
import { resumeProjects } from '#owner';
import useContentStore, { send } from '#store/content';

const TABS = [['overview', 'Overview'], ['messages', 'Messages'], ['about', 'About'], ['projects', 'Projects'], ['skills', 'Skills'], ['photos', 'Photos'], ['links', 'Links'], ['reading', 'Reading list']];
const inFiles = resumeProjects.filter(({ id }) => id).map(({ name }) => name);

const SignIn = () => {
    const signIn = useContentStore((s) => s.signIn);
    const [password, setPassword] = useState('');
    const [state, setState] = useState({ busy: false, error: '' });
    const submit = async (e) => {
        e.preventDefault();
        setState({ busy: true, error: '' });
        try { await signIn(password); } catch (error) { setState({ busy: false, error: error.message }); }
    };
    return (
        <form className="page admin-sign-in" onSubmit={submit}>
            <h3>Admin</h3>
            <p className="lede">Edit what is on this site.</p>
            <Field label="Password" type="password" required autoComplete="current-password" value={password} onChange={setPassword} />
            <p role="alert" className="admin-error">{state.error}</p>
            <button type="submit" className="button button-main" disabled={state.busy}>{state.busy ? 'Signing in' : 'Sign in'}</button>
        </form>
    );
};

// What the server says about itself, and how much there is of everything.
const Overview = ({ unread, onOpen }) => {
    const { projects, gallery, blogPosts, socials, techStack } = useContentStore();
    const [health, setHealth] = useState(null);
    useEffect(() => {
        fetch('/api/health').then((res) => res.json()).then(({ status, message }) => setHealth({ ok: status === 'success', message }))
            .catch(() => setHealth({ ok: false, message: 'The server does not answer.' }));
    }, []);
    const counts = [
        ['messages', 'New messages', unread], ['projects', 'Projects', projects.length], ['skills', 'Skills', techStack.reduce((sum, { items }) => sum + items.length, 0)],
        ['photos', 'Photos', gallery.length], ['links', 'Links', socials.length], ['reading', 'Articles', blogPosts.length],
    ];
    return (
        <>
            <h3>Overview</h3>
            <p className="admin-health" data-ok={health?.ok} role="status">{!health ? 'Asking the server' : health.ok ? 'The server and the database work.' : health.message}</p>
            <ul className="admin-counts">
                {counts.map(([id, title, count]) => <li key={id}><button type="button" onClick={() => onOpen(id)}><strong>{count ?? '?'}</strong>{title}</button></li>)}
            </ul>
            <p className="hint">Your name, introduction, experience, education and the home screen’s facts are in the folder src/owner.</p>
        </>
    );
};

const Admin = () => {
    const { signedIn, checkSession, signOut } = useContentStore();
    const [tab, setTab] = useState('overview');
    const [note, setNote] = useState(null);
    const [busy, setBusy] = useState(false);
    const [messages, setMessages] = useState(null);
    const main = useRef(null);

    useEffect(() => { checkSession(); }, [checkSession]);
    useEffect(() => { if (signedIn) send('GET', 'messages').then(setMessages).catch(() => setMessages(null)); }, [signedIn]);
    useEffect(() => {
        if (!note || note.bad) return undefined;
        const timer = setTimeout(() => setNote(null), 4000);
        return () => clearTimeout(timer);
    }, [note]);

    if (signedIn === null) return <p className="empty">Asking the server</p>;
    if (!signedIn) return <SignIn />;

    // Runs a change, says how it went, and gives back what came out of it (true when that is nothing).
    const work = async (change, done) => {
        setBusy(true);
        setNote(null);
        try {
            const result = await change();
            setNote({ text: done });
            return result ?? true;
        } catch (error) {
            setNote({ text: error.message, bad: true });
            return false;
        } finally { setBusy(false); }
    };
    const open = (id) => { setTab(id); setNote(null); main.current?.scrollTo(0, 0); };
    const unread = messages?.filter(({ read }) => !read).length;

    return (
        <div className="split admin">
            <nav className="sidebar" aria-label="Admin">
                {TABS.map(([id, title]) => (
                    <button key={id} type="button" aria-current={tab === id || undefined} onClick={() => open(id)}>{title}{id === 'messages' && unread > 0 && <small>{unread}</small>}</button>
                ))}
                <button type="button" onClick={signOut}><LogOut aria-hidden="true" />Sign out</button>
            </nav>
            <div className="pane">
                <p className="admin-note" role="status" data-bad={note?.bad}>{note?.text}</p>
                <div className="page" ref={main} key={tab}>
                    {tab === 'overview' && <Overview unread={unread} onOpen={open} />}
                    {tab === 'messages' && <Messages {...{ messages, setMessages, work, busy }} />}
                    {tab === 'about' && <AboutForm {...{ work, busy }} />}
                    {tab === 'skills' && <Skills {...{ work, busy }} />}
                    {KINDS[tab] && <Collection kind={KINDS[tab]} {...{ work, busy }}
                        note={tab === 'projects' && inFiles.length ? `Also on the site, from src/owner/projects.js: ${inFiles.join(', ')}. A project saved here with the same address takes its place.` : null} />}
                </div>
            </div>
        </div>
    );
};

export default Admin;
