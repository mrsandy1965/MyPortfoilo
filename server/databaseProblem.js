import prisma from './db.js';

// These messages are public: never include the address, the user or the raw error.
// Prisma gives no error code when the first connection fails, so the text is matched.
const KNOWN = [
    [/Query Engine|libquery_engine/, 'The Prisma query engine is missing from this deployment.'],
    [/Authentication failed|password authentication/i, 'The database rejected the user name or password in DATABASE_URL.'],
    [/Can't reach database server|Timed out/i, 'The database server in DATABASE_URL cannot be reached.'],
    [/The table .* does not exist/, 'The database has no portfolio tables.'],
    [/The column .* does not exist/, 'The database tables do not match prisma/schema.prisma.'],
    [/Database .* does not exist/i, 'The database named in DATABASE_URL does not exist.'],
    [/invalid port|connection string|error parsing|validating datasource/i, 'DATABASE_URL is not a valid connection string.'],
    [/quota|compute time/i, 'The database has used up its free plan allowance.'],
];

// Returns why the database cannot be used, or null when it works.
const findDatabaseProblem = async () => {
    const url = process.env.DATABASE_URL;
    if (!url) return 'DATABASE_URL is not set for this deployment.';
    if (!/^postgres(ql)?:\/\//.test(url)) return 'DATABASE_URL must start with postgresql:// and have no quotes or spaces around it.';
    if (url.includes('.railway.internal')) return 'DATABASE_URL is a private Railway address, which only works inside Railway.';
    try {
        await prisma.project.findFirst({ select: { id: true } });
        return null;
    } catch (error) {
        console.error(error);
        const known = KNOWN.find(([pattern]) => pattern.test(error.message));
        return known?.[1] ?? `The database query failed (${error.code ?? error.name}).`;
    }
};

export default findDatabaseProblem;
