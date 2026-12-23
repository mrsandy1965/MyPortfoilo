// Counts how often an address did something. It is kept in memory, and on Vercel each running copy of the
// function counts on its own, so this slows people down rather than stopping them completely.
const limiter = (most, wait) => {
    const seen = new Map(); // address -> { count, since }
    const drop = () => { for (const [key, { since }] of seen) if (Date.now() - since > wait) seen.delete(key); };
    return {
        full: (key) => { drop(); return (seen.get(key)?.count ?? 0) >= most; },
        add: (key) => { const { count = 0, since = Date.now() } = seen.get(key) ?? {}; seen.set(key, { count: count + 1, since }); },
        clear: (key) => seen.delete(key),
    };
};

export default limiter;
