// Local development server. On Vercel the same app runs through api/index.js.
import app from './app.js';
import prisma from './db.js';

const PORT = process.env.PORT || 3000;

prisma.$connect()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Failed to connect to database:', err);
        process.exit(1);
    });
