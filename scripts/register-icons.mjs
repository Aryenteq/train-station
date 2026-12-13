import { readFile, writeFile } from 'node:fs/promises';

const directory = new URL('../public/icons/', import.meta.url);
const keys = [
  's', 'd', 'e', 'm', 'h', 'Materials', 'Gold', 'XP',
  'Uncommon', 'Grand', 'Superb', 'Epic', 'Legendary',
  'Container Storage', 'Small-scale Factory', 'Brick Workshop',
  'Machine Oratory', 'Bright Office', 'Terminal', 'Railway Hotel',
  'Power Generator', 'Droplet',
];

const entries = await Promise.all(keys.map(async key => {
  const name = key.toLowerCase().replaceAll(' ', '-') + '.webp';
  const file = await readFile(new URL(name, directory));
  if (file.toString('ascii', 0, 4) !== 'RIFF' || file.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error(name + ' is not a WebP image');
  }
  return [key, 'icons/' + name];
}));
await writeFile(new URL('manifest.json', directory), JSON.stringify(Object.fromEntries(entries), null, 2) + '\n');
console.log(`Registered ${entries.length} local wiki images.`);
