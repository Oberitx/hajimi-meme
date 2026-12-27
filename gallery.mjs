// Run with Node.js 18+. Bundle the relative-path gallery and both PNG sizes for file:// use.
import { readFile, writeFile, readdir } from 'node:fs/promises';

const here = file => new URL(file, import.meta.url);
const html = await readFile(here('index.html'), 'utf8');
const anchor = 'const embedded = null;';
if (!html.includes(anchor)) throw Error('Missing embed marker in index.html');
const images = {};
for (const folder of ['stickers', 'hd']) {
  const names = (await readdir(here(folder))).filter(n => /^[a-z]+\.png$/.test(n)).sort();
  if (names.length !== 48) throw Error('Expected 48 PNGs in ' + folder);
  images[folder] = {};
  for (const filename of names) {
    const id = filename.slice(0, -4);
    if (!html.includes("'" + id + ' ')) throw Error('Unknown sticker ' + filename);
    const b64 = await readFile(here(folder + '/' + filename), 'base64');
    images[folder][id] = 'data:image/png;base64,' + b64;
  }
}
if (Object.keys(images.stickers).join() !== Object.keys(images.hd).join()) throw Error('Mismatched PNG sets');
const output = html.replace(anchor, 'const embedded = ' + JSON.stringify(images) + ';');
await writeFile(here('hajimi-meme.html'), output);
console.log('Built hajimi-meme.html with 48 stickers in two sizes.');
