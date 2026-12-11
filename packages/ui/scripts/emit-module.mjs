// After `vite build`: wrap dist/app.html as an ES module (`export default "<html…>"`), so every runtime can import the
// card HTML like code. Workers and Lambda bundles have no file system to read it from at run time.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const dist = path.join(import.meta.dirname, '..', 'dist');
const html = await readFile(path.join(dist, 'app.html'), 'utf8');
await writeFile(path.join(dist, 'app-html.js'), `export default ${JSON.stringify(html)};\n`);
console.log(`dist/app-html.js  ${(html.length / 1024).toFixed(0)} KB`);
