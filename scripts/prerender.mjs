import { readFile, writeFile } from 'node:fs/promises';
import { render } from '../.prerender/entry-prerender.js';

const htmlPath = new URL('../dist/index.html', import.meta.url);
const template = await readFile(htmlPath, 'utf8');
const marker = '<!--app-html-->';

if (!template.includes(marker)) {
  throw new Error('프리렌더 HTML을 넣을 위치를 찾지 못했습니다.');
}

const html = template.replace(marker, () => render());

await writeFile(htmlPath, html, 'utf8');
