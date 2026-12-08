// Rutas relativas en dist
import { readFileSync, writeFileSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Script } from 'node:vm';
import { pages } from './pages.config.mjs';
import { makeCssPortable } from './portable-css.mjs';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const routes = new Set(pages.map((p) => p.route));
const files = [['index.html', './'], ...pages.map((p) => [`${p.route}/index.html`, '../'])];

// Inicio assets: css/, js/ e img/
const folders = { css: 'css', js: 'js', webp: 'img', jpg: 'img', png: 'img', svg: 'img' };
const htmls = files.map(([f]) => readFileSync(join(dist, f), 'utf8'));
const refs = [...new Set(htmls.join('\n').match(/\/rumboa\/[^"\s,)]+/g))];
const moves = new Map();
for (const ref of refs) {
  const ext = ref.split('.').pop();
  const type = folders[ext];
  if (!type) throw new Error(`Tipo de archivo sin carpeta: ${ref}`);
  const name = type === 'css' ? 'styles.css' : type === 'js' ? 'main.js' : `${ref.split('/').pop().split('.')[0]}.${ext}`;
  const to = `/rumboa/assets/${type}/${name}`;
  if ([...moves.values()].includes(to)) throw new Error(`Dos archivos terminan como ${to}`);
  moves.set(ref, to);
}
const stage = join(dist, '_assets');
rmSync(stage, { recursive: true, force: true });
for (const [from, to] of moves) {
  const target = join(stage, to.replace('/rumboa/assets/', ''));
  mkdirSync(dirname(target), { recursive: true });
  renameSync(join(dist, from), target);
}
rmSync(join(dist, 'rumboa'), { recursive: true, force: true });
mkdirSync(join(dist, 'rumboa'));
renameSync(stage, join(dist, 'rumboa', 'assets'));
const byLength = [...moves].sort((a, b) => b[0].length - a[0].length);
htmls.forEach((html, i) => {
  for (const [from, to] of byLength) html = html.split(from).join(to);
  writeFileSync(join(dist, files[i][0]), html);
});
// Fin assets

// Inicio JS: script normal con defer (con doble clic el navegador bloquea type="module")
const jsFile = join(dist, 'rumboa', 'assets', 'js', 'main.js');
const js = readFileSync(jsFile, 'utf8');
if (/^\s*(import|export)\s|\bimport\s*\(|import\.meta/m.test(js)) throw new Error('main.js usa import/export: no se puede cargar como script normal');
const wrapped = `(() => {\n'use strict';\n${js.trim()}\n})();\n`;
new Script(wrapped);
writeFileSync(jsFile, wrapped);
// Fin JS

const toRelative = (html, up, name) => {
  html = html.replace(/(["\s,])\/rumboa\//g, `$1${up}rumboa/`);
  html = html.replace(/href="\/([^"]*)"/g, (m, path) => {
    if (path.startsWith('/')) return m;
    const [route, hash = ''] = path.split('#');
    const clean = route.replace(/\/$/, '');
    if (clean !== '' && !routes.has(clean)) throw new Error(`Enlace interno desconocido en dist/${name}: /${path}`);
    const target = clean === '' ? 'index.html' : `${clean}/index.html`;
    return `href="${up}${target}${hash ? `#${hash}` : ''}"`;
  });
  html = html.replace(/<script type="module" src="((?:\.\.\/|\.\/)rumboa\/assets\/js\/main\.js)"><\/script>/g, '<script defer src="$1"></script>');

  if (/(?:src|href|srcset)="\/(?!\/)|,\s*\/rumboa\//.test(html)) throw new Error(`Quedó una ruta absoluta en dist/${name}`);
  if (/type="module" src=/.test(html)) throw new Error(`Quedó un script type="module" con src en dist/${name}`);
  return html;
};

makeCssPortable(join(dist, 'rumboa', 'assets', 'css'));

for (const [file, up] of files) {
  const path = join(dist, file);
  writeFileSync(path, toRelative(readFileSync(path, 'utf8'), up, file));
}

console.log(`✔ dist/:     rutas relativas, assets en css/ js/ img/ (${moves.size} archivos), se abre con doble clic`);
