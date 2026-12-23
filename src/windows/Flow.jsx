import { useEffect, useRef, useState } from 'react';
import { Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { KINDS, canConnect, runFlow, starterFlow } from '#lib/flow';
import { useCommand } from '#store/ui';

const NODE = { w: 200, port: 21 }; // the ports sit in the middle of a step's title
const BOARD = { w: 1100, h: 640 };
const STEP_TIME = 700;

const wire = (a, b) => {
    const bend = Math.max(40, Math.abs(b.x - a.x) / 2);
    return `M${a.x} ${a.y}C${a.x + bend} ${a.y} ${b.x - bend} ${b.y} ${b.x} ${b.y}`;
};
const outOf = (node) => ({ x: node.x + NODE.w, y: node.y + NODE.port });
const into = (node) => ({ x: node.x, y: node.y + NODE.port });

// The steps against time. Steps that ran together sit above each other.
const Timeline = ({ nodes, run }) => {
    const done = nodes.filter(({ id }) => run[id]?.end !== undefined).sort((a, b) => run[a.id].start - run[b.id].start);
    if (!done.length) return null;
    const total = Math.max(...done.map(({ id }) => run[id].end));
    const alone = done.reduce((sum, { id }) => sum + run[id].end - run[id].start, 0);
    return (
        <div className="flow-time">
            <p>
                <strong>{done.length} {done.length === 1 ? 'step' : 'steps'} in {(total / 1000).toFixed(1)} seconds.</strong>
                {alone > total * 1.05 && ` One after another they would take ${(alone / 1000).toFixed(1)}.`}
            </p>
            <ol>
                {done.map(({ id, kind }) => (
                    <li key={id}><span>{KINDS[kind].title}</span><i><b style={{ left: `${(run[id].start / total) * 100}%`, width: `${((run[id].end - run[id].start) / total) * 100}%` }} /></i></li>
                ))}
            </ol>
        </div>
    );
};

const Flow = () => {
    const [flow, setFlow] = useState(starterFlow);
    const [run, setRun] = useState({});
    const [running, setRunning] = useState(false);
    const [picked, setPicked] = useState(null);
    const [link, setLink] = useState(null); // a connection being made: { from, x, y } and `loose` while it hangs on the pointer
    const [say, setSay] = useState('');
    const board = useRef(null);
    const drag = useRef(null);
    const turn = useRef(0); // which run is the current one, so an old run cannot write into a new flow
    const { nodes, edges } = flow;
    const nodeOf = (id) => nodes.find((node) => node.id === id);

    useEffect(() => () => { turn.current += 1; }, []);

    const change = (next) => { turn.current += 1; setRunning(false); setRun({}); setSay(''); setFlow(next); };
    const patch = (id, values) => change({ ...flow, nodes: nodes.map((node) => (node.id === id ? { ...node, ...values } : node)) });

    const start = async () => {
        turn.current += 1;
        const mine = turn.current;
        setRun({});
        setSay('');
        setRunning(true);
        await runFlow(flow, {
            pause: () => new Promise((resolve) => setTimeout(resolve, STEP_TIME)),
            report: (id, state) => { if (turn.current === mine) setRun((before) => ({ ...before, [id]: state })); },
        });
        if (turn.current === mine) setRunning(false);
    };
    const reset = () => { change(starterFlow()); setPicked(null); setLink(null); };
    useCommand('flow', { run: start, reset });

    const add = (kind) => {
        const id = `n${Math.max(0, ...nodes.map((node) => Number(node.id.slice(1)))) + 1}`;
        const view = board.current;
        const shift = (nodes.length % 5) * 22;
        const x = Math.min(BOARD.w - NODE.w - 10, view.scrollLeft + Math.max(10, view.clientWidth / 2 - 100) + shift);
        const y = Math.min(BOARD.h - 150, view.scrollTop + 60 + shift);
        change({ nodes: [...nodes, { id, kind, x, y, ...(kind === 'text' && { text: 'Type here' }), ...(kind === 'keep' && { word: 'line' }) }], edges });
        setPicked(id);
    };
    const remove = (id) => {
        change({ nodes: nodes.filter((node) => node.id !== id), edges: edges.filter((edge) => edge.from !== id && edge.to !== id) });
        setPicked(null);
    };
    const connect = (from, to) => {
        setLink(null);
        if (canConnect(flow, from, to)) change({ nodes, edges: [...edges, { from, to }] });
        else setSay(from === to ? '' : 'Those two steps cannot be connected that way.');
    };

    const at = (e) => {
        const box = board.current.getBoundingClientRect();
        return { x: e.clientX - box.left + board.current.scrollLeft, y: e.clientY - box.top + board.current.scrollTop };
    };

    // Moving a step does not change what it does, so the last run stays on screen.
    const grab = (node) => (e) => {
        if (e.button !== 0 || e.target.closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = at(e);
        drag.current = { dx: p.x - node.x, dy: p.y - node.y };
        setPicked(node.id);
    };
    const move = (id) => (e) => {
        if (!drag.current) return;
        const p = at(e);
        const x = Math.max(8, Math.min(BOARD.w - NODE.w - 8, p.x - drag.current.dx));
        const y = Math.max(8, Math.min(BOARD.h - 90, p.y - drag.current.dy));
        setFlow({ edges, nodes: nodes.map((node) => (node.id === id ? { ...node, x, y } : node)) });
    };
    const drop = () => { drag.current = null; };

    // Drag from one port to another step, or press the two ports one after the other.
    const pull = (id) => ({
        onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { link: true, x: e.clientX, y: e.clientY }; },
        onPointerMove: (e) => {
            if (!drag.current?.link || (!drag.current.moved && Math.hypot(e.clientX - drag.current.x, e.clientY - drag.current.y) < 5)) return;
            drag.current.moved = true;
            setLink({ from: id, loose: true, ...at(e) });
        },
        onPointerUp: (e) => {
            const { moved } = drag.current ?? {};
            drag.current = null;
            if (!moved) return;
            const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-node]')?.dataset.node;
            if (target) connect(id, target); else setLink(null);
        },
        onPointerCancel: () => { drag.current = null; setLink(null); },
        onClick: (e) => { if (e.detail === 0 || !link?.loose) setLink(link?.from === id ? null : { from: id }); },
    });

    return (
        <div className="flow">
            <div className="toolbar flow-bar">
                <button type="button" className="button button-main" onClick={start} disabled={running}><Play aria-hidden="true" />{running ? 'Running' : 'Run'}</button>
                <button type="button" className="button" onClick={reset}><RotateCcw aria-hidden="true" />Start again</button>
                <div className="flow-kinds" role="group" aria-label="Add a step">
                    {Object.entries(KINDS).map(([kind, { title, hint }]) => (
                        <button key={kind} type="button" onClick={() => add(kind)} title={hint}><Plus aria-hidden="true" />{title}</button>
                    ))}
                </div>
            </div>
            <div className="flow-board" ref={board} data-linking={!!link}
                onPointerDown={(e) => { if (!e.target.closest('[data-node]')) { setPicked(null); setLink(null); } }}
                onKeyDown={(e) => { if (e.key === 'Escape' && link) { e.stopPropagation(); setLink(null); } }}>
                <div style={{ width: BOARD.w, height: BOARD.h }}>
                    <svg width={BOARD.w} height={BOARD.h} aria-hidden="true">
                        {edges.map(({ from, to }) => {
                            const d = wire(outOf(nodeOf(from)), into(nodeOf(to)));
                            const busy = run[from]?.state === 'done' && run[to]?.state === 'running';
                            return (
                                <g key={`${from}-${to}`} className="wire" data-busy={busy} data-done={run[to]?.state === 'done'}
                                    onClick={() => change({ nodes, edges: edges.filter((edge) => edge.from !== from || edge.to !== to) })}>
                                    <path d={d} strokeWidth="18" stroke="transparent" /><path d={d} />
                                </g>
                            );
                        })}
                        {link?.loose && <path className="wire-loose" d={wire(outOf(nodeOf(link.from)), link)} />}
                    </svg>
                    {nodes.map((node) => {
                        const kind = KINDS[node.kind];
                        const result = run[node.id];
                        return (
                            <section key={node.id} className="step" data-node={node.id} data-kind={kind.source ? 'start' : kind.end ? 'end' : 'work'} data-state={result?.state}
                                data-picked={picked === node.id} style={{ left: node.x, top: node.y, width: NODE.w }} aria-label={kind.title}>
                                <header onPointerDown={grab(node)} onPointerMove={move(node.id)} onPointerUp={drop} onPointerCancel={drop}>
                                    <strong>{kind.title}</strong>
                                    <button type="button" className="step-remove" onClick={() => remove(node.id)} aria-label={`Remove ${kind.title}`}><Trash2 aria-hidden="true" /></button>
                                </header>
                                {!kind.source && <button type="button" className="port port-in" onClick={() => { if (link) connect(link.from, node.id); }} aria-label={`Into ${kind.title}`} />}
                                {!kind.end && <button type="button" className="port port-out" data-on={link?.from === node.id} {...pull(node.id)} aria-label={`Out of ${kind.title}`} />}
                                {node.kind === 'text' && <textarea rows={3} value={node.text} aria-label="Text" onChange={(e) => patch(node.id, { text: e.target.value })} />}
                                {node.kind === 'keep' && <input value={node.word} aria-label="Word to look for" onChange={(e) => patch(node.id, { word: e.target.value })} />}
                                {node.kind !== 'text' && <p>{result?.state === 'done' ? (result.output || 'Nothing') : result?.state === 'running' ? 'Working' : result?.state === 'idle' ? 'Nothing is connected to this step' : kind.hint}</p>}
                            </section>
                        );
                    })}
                </div>
            </div>
            <footer className="flow-foot" aria-live="polite">
                {say ? <p>{say}</p> : link && !link.loose ? <p>Now press the dot on the left of the next step.</p> : (
                    Object.values(run).some(({ end }) => end !== undefined) ? <Timeline nodes={nodes} run={run} />
                        : <p>Drag from the dot on the right of a step to the next one. Press a line to remove it. NextFlow, my visual workflow builder, runs its steps the same way: together whenever they can. This one is a small new version for this page.</p>
                )}
            </footer>
        </div>
    );
};

export default Flow;
