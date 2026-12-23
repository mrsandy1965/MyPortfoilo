// Local development server. On Vercel the same app runs through api/index.js.
import app from './app.js';
import findDatabaseProblem from './databaseProblem.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    const problem = await findDatabaseProblem();
    if (problem) console.warn(`Admin cannot save anything yet: ${problem}`);
});
