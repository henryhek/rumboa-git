// Revisión de dist
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const rules = [
  ['WordPress', /wordpress|<\?php|wp-content|wp-json|wp_head|wp_footer|hostingersite|rumboa-child/i],
  ['comentario HTML', /<!--/],
];
const text = /\.(html|css|js|mjs|json|svg|txt|xml)$/i;

const files = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? files(join(dir, n)) : [join(dir, n)]));
const found = [];
for (const file of files(dist).filter((f) => text.test(f))) {
  const src = readFileSync(file, 'utf8');
  for (const [label, re] of rules) {
    const m = src.match(re);
    if (m) found.push(`  ${relative(dist, file)} → ${label}: «${src.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\s+/g, ' ')}»`);
  }
}
if (found.length) {
  console.error(`✗ dist/ tiene cosas que no deben ir:\n${found.join('\n')}`);
  process.exit(1);
}
console.log('✔ dist/:     limpio (sin WordPress, sin comentarios HTML)');
