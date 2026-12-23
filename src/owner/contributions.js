// Merged pull requests, checked on GitHub on 23 December 2026.
export const contributions = [
    {
        id: '16110', repo: 'Automattic/mongoose', kind: 'Code and tests', date: '2026-03-22', added: 71, removed: 4,
        title: 'Give a failed number cast a readable error',
        why: 'When Mongoose could not turn a value such as "hello" into a number, the reason it gave was a raw assertion failure from inside the library. It now says what went wrong, and new tests cover the cases.',
        file: 'lib/cast/number.js',
        diff: [
            [' ', '    val = Number(val);'], [' ', '  }'], [' ', ''],
            ['-', '  assert.ok(!isNaN(val));'],
            ['+', '  if (isNaN(val)) {'],
            ['+', "    throw new Error('Cast to Number failed: value is not a valid number');"],
            ['+', '  }'],
        ],
        before: 'The expression evaluated to a falsy value: assert.ok(!isNaN(val))',
        after: 'Cast to Number failed: value is not a valid number',
    },
    {
        id: '16151', repo: 'Automattic/mongoose', kind: 'Documentation', date: '2026-03-23', added: 6, removed: 0,
        title: 'Show how to turn autoIndex off in production',
        why: 'The guide said automatic indexes should be off in production but not how. I added the usual one-line example.',
    },
    {
        id: '16150', repo: 'Automattic/mongoose', kind: 'Documentation', date: '2026-03-23', added: 24, removed: 24,
        title: 'Use https for links to the project’s own pages',
        why: 'Several links in the README and guides still pointed to http addresses.',
    },
    {
        id: '16148', repo: 'Automattic/mongoose', kind: 'Documentation', date: '2026-03-22', added: 3, removed: 3,
        title: 'Correct the Int32 and Double examples',
        why: 'The Int32 section described the wrong type, and one Double example showed the wrong value.',
    },
    {
        id: '16147', repo: 'Automattic/mongoose', kind: 'Documentation', date: '2026-03-22', added: 1, removed: 1,
        title: 'Fix a typo in the queries guide',
        why: 'One word, in the part about sorting.',
    },
    {
        id: '7371', repo: 'axios/axios', kind: 'Documentation', date: '2026-02-05', added: 3, removed: 3,
        title: 'Replace the deprecated Buffer constructor in the README',
        why: 'The examples used new Buffer(), which Node.js warns about. They now use Buffer.alloc().',
    },
    {
        id: '7246', repo: 'axios/axios', kind: 'Documentation', date: '2025-12-30', added: 3, removed: 3,
        title: 'Use const in the documentation examples',
        why: 'Three examples still declared variables with var.',
    },
];

export const linkOf = ({ repo, id }) => `https://github.com/${repo}/pull/${id}`;
