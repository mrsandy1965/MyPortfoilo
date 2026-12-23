// A small workflow engine. Every step starts as soon as the steps it needs are finished,
// so branches run side by side. Written for this site.

const words = (text) => text.match(/[\p{L}\p{N}'’-]+/gu) ?? [];

export const KINDS = {
    text: { title: 'Text', hint: 'Where the flow starts', source: true, param: 'text', work: (_, { text }) => text ?? '' },
    capitals: { title: 'Capitals', hint: 'Turns letters into capitals', work: (input) => input.toUpperCase() },
    count: { title: 'Count words', hint: 'How many words came in', work: (input) => { const n = words(input).length; return n === 1 ? '1 word' : `${n} words`; } },
    longest: { title: 'Longest word', hint: 'Picks the longest one', work: (input) => words(input).reduce((best, word) => (word.length > best.length ? word : best), '') },
    keep: {
        title: 'Keep lines with', hint: 'Drops every other line', param: 'word',
        work: (input, { word }) => input.split('\n').filter((line) => line.toLowerCase().includes((word ?? '').toLowerCase())).join('\n'),
    },
    reverse: { title: 'Reverse', hint: 'Back to front', work: (input) => [...input].reverse().join('') },
    result: { title: 'Result', hint: 'Shows what arrives', end: true, work: (input) => input },
};

const reaches = (edges, from, to) => from === to || edges.some((edge) => edge.from === from && reaches(edges, edge.to, to));

// A connection may not repeat another, go into a start, leave an end, or close a circle.
export const canConnect = ({ nodes, edges }, from, to) => {
    const kind = (id) => KINDS[nodes.find((node) => node.id === id)?.kind];
    if (!kind(from) || !kind(to) || kind(from).end || kind(to).source) return false;
    if (edges.some((edge) => edge.from === from && edge.to === to)) return false;
    return !reaches(edges, to, from);
};

// Calls `report(id, { state, output, start, end })` as steps begin and finish. `pause` is how long each step takes.
export const runFlow = async ({ nodes, edges }, { pause = () => Promise.resolve(), clock = () => performance.now(), report = () => {} } = {}) => {
    const zero = clock();
    const started = new Map();
    const start = (node) => {
        if (!started.has(node.id)) started.set(node.id, work(node));
        return started.get(node.id);
    };
    const work = async (node) => {
        const kind = KINDS[node.kind];
        const before = edges.filter((edge) => edge.to === node.id).map((edge) => nodes.find(({ id }) => id === edge.from));
        const inputs = await Promise.all(before.map(start));
        if (!kind.source && !before.length) {
            const outcome = { state: 'idle', output: null };
            report(node.id, outcome);
            return outcome;
        }
        const from = clock() - zero;
        report(node.id, { state: 'running', output: null, start: from });
        await pause(node);
        const input = inputs.map(({ output }) => output).filter((output) => output !== null).join('\n');
        const outcome = { state: 'done', output: kind.work(input, node), start: from, end: clock() - zero };
        report(node.id, outcome);
        return outcome;
    };
    const results = await Promise.all(nodes.map(start));
    return Object.fromEntries(nodes.map((node, i) => [node.id, results[i]]));
};

export const starterFlow = () => ({
    nodes: [
        { id: 'n1', kind: 'text', x: 24, y: 150, text: 'Ideas start small.\nConnected steps make them work.' },
        { id: 'n2', kind: 'capitals', x: 292, y: 24 },
        { id: 'n3', kind: 'count', x: 292, y: 176 },
        { id: 'n4', kind: 'longest', x: 292, y: 328 },
        { id: 'n5', kind: 'result', x: 560, y: 150 },
    ],
    edges: [
        { from: 'n1', to: 'n2' }, { from: 'n1', to: 'n3' }, { from: 'n1', to: 'n4' },
        { from: 'n2', to: 'n5' }, { from: 'n3', to: 'n5' }, { from: 'n4', to: 'n5' },
    ],
});
