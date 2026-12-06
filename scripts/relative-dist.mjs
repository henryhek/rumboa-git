/* Deja dist/ lista para ENTREGAR como carpeta: se abre con doble clic, sin servidor.
     dist/index.html            → portada con enlaces a cada variante
     dist/Variant-A/index.html  → variante A
     dist/Variant-B/index.html  → variante B
     dist/rumboa/               → CSS, JS e imágenes
   Cambia las rutas absolutas (/rumboa/…, /Variant-B/) por relativas según la profundidad
   de cada página y pega dentro del HTML los <script type="module" src> (con doble clic el
   navegador los bloquea).
   Va AL FINAL de `npm run build`: html/ y wordpress/ se generan antes, a partir de dist/ con
   rutas absolutas. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pages } from './pages.config.mjs';
import { makeCssPortable } from './portable-css.mjs';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const routes = new Set(pages.map((p) => p.route));

const toRelative = (html, up, name) => {
  // También dentro de srcset ("a.webp 480w, /rumboa/b.webp 800w"): por eso se mira el carácter de antes
  html = html.replace(/(["\s,])\/rumboa\//g, `$1${up}rumboa/`);
  html = html.replace(/href="\/([^"]*)"/g, (m, path) => {
    if (path.startsWith('/')) return m; // //dominio.com: no se toca
    const [route, hash = ''] = path.split('#');
    const clean = route.replace(/\/$/, '');
    if (clean !== '' && !routes.has(clean)) throw new Error(`Enlace interno desconocido en dist/${name}: /${path}`);
    const target = clean === '' ? 'index.html' : `${clean}/index.html`;
    return `href="${up}${target}${hash ? `#${hash}` : ''}"`;
  });

  html = html.replace(/<script type="module" src="(?:\.\.\/|\.\/)(rumboa\/assets\/[^"]+\.js)"><\/script>/g, (_m, file) => {
    const code = readFileSync(join(dist, file), 'utf8');
    if (/^\s*import\s|\bimport\s*\(/m.test(code)) throw new Error(`${file} importa otros archivos: no se puede pegar en dist/${name}`);
    return `<script type="module">${code.replaceAll('</script', '<\\/script')}</script>`;
  });

  if (/(?:src|href|srcset)="\/(?!\/)|,\s*\/rumboa\//.test(html)) throw new Error(`Quedó una ruta absoluta en dist/${name}`);
  return html;
};

makeCssPortable(join(dist, 'rumboa', 'assets'));

const files = [['index.html', './'], ...pages.map((p) => [`${p.route}/index.html`, '../'])];
for (const [file, up] of files) {
  const path = join(dist, file);
  writeFileSync(path, toRelative(readFileSync(path, 'utf8'), up, file));
}

console.log(`✔ dist/:     rutas relativas (${files.map(([f]) => f).join(' + ')}), se abre con doble clic`);
