/* Las fuentes y fotos que pide el CSS salen con ruta absoluta (url(/rumboa/assets/…)).
   El CSS vive en la MISMA carpeta (rumboa/assets/), así que basta con "./archivo".
   Así funciona con doble clic (html/) y dentro del tema de WordPress (wordpress/). */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function makeCssPortable(assetsDir) {
  for (const f of readdirSync(assetsDir).filter((n) => n.endsWith('.css'))) {
    const file = join(assetsDir, f);
    const css = readFileSync(file, 'utf8').replace(/url\((["']?)\/rumboa\/assets\//g, 'url($1./');
    if (/url\((["']?)\/(?!\/)/.test(css)) throw new Error(`Quedó una url() absoluta en ${f}`);
    writeFileSync(file, css);
  }
}
