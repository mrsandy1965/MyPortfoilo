// Makes small WebP copies of the pictures in public/images while building. Their names change with their content,
// so browsers can keep them for good.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parse } from 'node:path';
import sharp from 'sharp';
import { WIDTHS } from '../src/lib/image.js';

const FOLDER = new URL('../public/images/', import.meta.url);

export const listPictures = (folder = FOLDER) => Object.fromEntries((existsSync(folder) ? readdirSync(folder) : [])
    .filter((file) => /\.(png|jpe?g|webp)$/i.test(file))
    .map((file) => [`/images/${file}`, `${parse(file).name}-${createHash('sha256').update(readFileSync(new URL(encodeURIComponent(file), folder))).digest('hex').slice(0, 8)}`]));

export const pictures = () => {
    const found = listPictures();
    return {
        name: 'pictures',
        apply: 'build',
        config: () => ({ define: { __PICTURES__: JSON.stringify(found) } }),
        async generateBundle() {
            await Promise.all(Object.entries(found).flatMap(([url, name]) => WIDTHS.map(async (width) => {
                const source = await sharp(readFileSync(new URL(`../public${encodeURI(url)}`, import.meta.url))).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
                this.emitFile({ type: 'asset', fileName: `assets/${name}-${width}.webp`, source });
            })));
        },
    };
};
