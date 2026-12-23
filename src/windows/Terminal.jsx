import { useEffect, useRef, useState } from 'react';
import useContentStore from '#store/content';
import usePrefs from '#store/prefs';
import { useCommand } from '#store/ui';
import useWindowStore, { frontWindow } from '#store/window';
import { apps } from '#constants';
import { history as past, moreLinks, profile } from '#owner';
import { allProjects } from '#lib/projects';
import { complete, run } from '#lib/shell';
import { WALLPAPERS } from '#lib/systems';
import useStart from '#lib/useStart';
import { safeHref } from '#lib/text';

const prompt = (cwd) => `guest@${profile.shortName.toLowerCase()} ${['~', ...cwd].join('/')} $`;

const Line = ({ line, onOpen }) => {
    if (typeof line === 'string') return <p>{line}</p>;
    if (line.href) return <p><a href={safeHref(line.href)} target="_blank" rel="noopener noreferrer">{line.text}</a></p>;
    if (line.app) return <p><button type="button" onClick={() => onOpen(line.app, line.param)}>{line.text}</button></p>;
    if (line.name) return <p className="terminal-pair"><span>{line.name}</span><span>{line.text}</span></p>;
    return <p data-tone={line.tone}>{line.text}</p>;
};

const Terminal = () => {
    const content = useContentStore();
    const prefs = usePrefs();
    const { openWindow, closeWindow } = useWindowStore();
    const [log, setLog] = useState([{ out: ['Type help to see what you can do here.'] }]);
    const [cwd, setCwd] = useState([]);
    const [input, setInput] = useState('');
    const [history, setHistory] = useState([]);
    const [recall, setRecall] = useState(0); // how many commands back the arrow keys have gone
    const screen = useRef(null);
    const field = useRef(null);
    const { systems, start } = useStart();
    const ctx = {
        content: { ...content, projects: allProjects(content.projects), socials: [...content.socials, ...moreLinks] }, profile, history: past, apps, prefs, openApp: openWindow, closeApp: closeWindow,
        wallpapers: WALLPAPERS, systems, startSystem: start,
    };

    // It may finish loading after the visitor has moved on to another window.
    useEffect(() => { if (frontWindow(useWindowStore.getState().windows) === 'terminal') field.current?.focus({ preventScroll: true }); }, []);
    useEffect(() => { screen.current?.scrollTo(0, screen.current.scrollHeight); }, [log]);

    const enter = (line) => {
        const nextHistory = line ? [...history, line] : history;
        const result = run(line, { ctx, cwd, history: nextHistory });
        setHistory(nextHistory);
        setRecall(0);
        setInput('');
        if (result.cwd) setCwd(result.cwd);
        setLog(result.clear ? [] : [...log, { prompt: prompt(cwd), line, out: result.out }]);
    };

    const submit = (e) => { e.preventDefault(); enter(input.trim()); };
    useCommand('terminal', { help: () => enter('help'), projects: () => enter('projects'), clear: () => setLog([]) });

    const onKeyDown = (e) => {
        if (e.key === 'Tab' && input) {
            e.preventDefault();
            setInput(complete(input, { ctx, cwd }));
        }
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const next = Math.max(0, Math.min(history.length, recall + (e.key === 'ArrowUp' ? 1 : -1)));
            setRecall(next);
            setInput(next ? history[history.length - next] : '');
        }
        if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLog([]); }
    };

    return (
        <div className="terminal" ref={screen}
            onClick={() => { if (!window.getSelection()?.toString()) field.current?.focus({ preventScroll: true }); }}>
            <div role="log" aria-label="Terminal output">
                {log.map((entry, i) => (
                    <div key={i} className="terminal-entry">
                        {entry.prompt && <p><span className="prompt">{entry.prompt}</span> {entry.line}</p>}
                        {entry.out.map((line, j) => <Line key={j} line={line} onOpen={openWindow} />)}
                    </div>
                ))}
            </div>
            <form onSubmit={submit}>
                <label className="prompt" htmlFor="terminal-input">{prompt(cwd)}</label>
                <input id="terminal-input" ref={field} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown}
                    aria-label="Command" autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck="false" enterKeyHint="go" />
            </form>
        </div>
    );
};

export default Terminal;
