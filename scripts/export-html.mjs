/* Convierte la compilación de Astro (dist/) en una versión HTML PORTÁTIL (html/):
     html/index.html        → portada con enlaces a cada variante
     html/variante-a.html   → variante A  (se abren con doble clic, sin servidor)
     html/variante-b.html   → variante B
     html/rumboa/           → CSS e imágenes
   Cambia las rutas absolutas (/rumboa/…, /Variant-B/) por relativas.
   Las páginas salen de scripts/pages.config.mjs. Se ejecuta solo con `npm run build`. */
import { readFileSync, writeFileSync, rmSync, cpSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pages } from './pages.config.mjs';
import { makeCssPortable } from './portable-css.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const out = join(root, 'html');

// Ruta de Astro → archivo de html/  ("/Variant-A/" → "variante-a.html", "/" → "index.html")
const fileFor = Object.fromEntries(pages.map((p) => [p.route, p.html]));

const toPortable = (html, name) => {
  // También dentro de srcset ("a.webp 480w, /rumboa/b.webp 800w"): por eso se mira el carácter de antes
  html = html.replace(/<link rel="preload"[^>]*as="font"[^>]*>/g, ''); // ya van dentro del CSS (ver abajo)
  html = html.replace(/(["\s,])\/rumboa\//g, '$1./rumboa/');
  html = html.replace(/href="\/([^"]*)"/g, (_m, path) => {
    const [route, hash = ''] = path.split('#');
    const clean = route.replace(/\/$/, '');
    const target = clean === '' ? 'index.html' : fileFor[clean] ?? `${clean}.html`;
    return `href="./${target}${hash ? `#${hash}` : ''}"`;
  });
  if (/(?:src|href|srcset)="\/(?!\/)|,\s*\/rumboa\//.test(html)) throw new Error(`Quedó una ruta absoluta en html/${name}`);

  // Con doble clic (file://) el navegador bloquea los <script type="module" src="…">.
  // Por eso aquí el código de esos archivos se pega dentro del HTML.
  html = html.replace(/<script type="module" src="\.\/(rumboa\/assets\/[^"]+\.js)"><\/script>/g, (_m, file) => {
    const code = readFileSync(join(dist, file), 'utf8');
    if (/^\s*import\s|\bimport\s*\(/m.test(code)) throw new Error(`${file} importa otros archivos: no se puede pegar en html/${name}`);
    return `<script type="module">${code.replaceAll('</script', '<\\/script')}</script>`;
  });
  return html;
};

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(dist, 'rumboa'), join(out, 'rumboa'), { recursive: true });
makeCssPortable(join(out, 'rumboa', 'assets'));

// Con doble clic (file://) Chrome bloquea las fuentes sueltas (regla CORS).
// Solo en html/: las fuentes van pegadas dentro del CSS (base64). WordPress las sigue usando como archivo.
const assets = join(out, 'rumboa', 'assets');
for (const f of readdirSync(assets).filter((n) => n.endsWith('.css'))) {
  const css = readFileSync(join(assets, f), 'utf8').replace(/url\(\.\/([^)]+\.woff2)\)/g, (_m, font) =>
    `url(data:font/woff2;base64,${readFileSync(join(assets, font)).toString('base64')})`);
  writeFileSync(join(assets, f), css);
}

writeFileSync(join(out, 'index.html'), toPortable(readFileSync(join(dist, 'index.html'), 'utf8'), 'index.html'));
for (const p of pages) {
  writeFileSync(join(out, p.html), toPortable(readFileSync(join(dist, p.route, 'index.html'), 'utf8'), p.html));
}

console.log(`✔ HTML:      html/index.html + ${pages.map((p) => `html/${p.html}`).join(' + ')} (doble clic)`);
