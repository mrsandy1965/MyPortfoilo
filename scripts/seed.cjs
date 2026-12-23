// Adds the default social links to an empty database. Everything else is managed in Admin.
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

const main = async () => {
    const { socials } = await import('../src/constants/index.js');
    for (const { text, icon, bg, link } of socials) {
        const existing = await prisma.socialProfile.findFirst({ where: { text } });
        if (existing) continue;
        await prisma.socialProfile.create({ data: { text, icon, bg, link } });
        console.log(`Created social: ${text}`);
    }
};

main()
    .catch((err) => { console.error(err); process.exitCode = 1; })
    .finally(() => prisma.$disconnect());
