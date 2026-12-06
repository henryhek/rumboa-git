/* Empaqueta wordpress/ como un TEMA HIJO instalable (.zip) para subirlo desde
   Apariencia → Temas → Añadir nuevo → Subir tema.

   Se ejecuta solo con `npm run build`. El tema padre sale de package.json → config.wpParentTheme.
   Para otro tema padre sin tocar package.json:  npm run theme -- hello-elementor */
import { writeFileSync, rmSync, cpSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pages } from './pages.config.mjs';

const parent = process.argv[2] || process.env.npm_package_config_wpParentTheme || 'twentytwentyfive';
if (!parent || !/^[a-z0-9-]+$/.test(parent)) {
  console.error('Slug del tema padre no válido (minúsculas y guiones). Ej.: npm run theme -- twentytwentyfive');
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const wp = join(root, 'wordpress');
const missing = pages.find((p) => !existsSync(join(wp, p.wpTemplate)));
if (missing) {
  console.error(`Falta wordpress/${missing.wpTemplate}. Corre primero: npm run build`);
  process.exit(1);
}

const slug = 'rumboa-child';
const stage = join(root, '.theme-build');
const dir = join(stage, slug);
rmSync(stage, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

cpSync(join(wp, 'rumboa'), join(dir, 'rumboa'), { recursive: true });
for (const p of pages) cpSync(join(wp, p.wpTemplate), join(dir, p.wpTemplate));

writeFileSync(join(dir, 'style.css'), `/*
Theme Name:  Rumboa (tema hijo)
Template:    ${parent}
Description: Tema hijo con las plantillas ${pages.map((p) => `«${p.wpName}»`).join(' y ')} (Astro + Tailwind).
Version:     1.0.0
Text Domain: rumboa-child
*/
`);

writeFileSync(join(dir, 'functions.php'), `<?php
/**
 * Tema hijo Rumboa.
 * En las demás páginas se carga el estilo del tema padre, así el sitio se ve como siempre.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! is_page_template( array( ${pages.map((p) => `'${p.wpTemplate}'`).join(', ')} ) ) ) {
			wp_enqueue_style( 'rumboa-parent-style', get_template_directory_uri() . '/style.css', array(), wp_get_theme( get_template() )->get( 'Version' ) );
		}
	}
);
`);

const zip = join(wp, `${slug}.zip`);
rmSync(zip, { force: true });
execFileSync('zip', ['-rq', zip, slug, '-x', '*.DS_Store'], { cwd: stage });
rmSync(stage, { recursive: true, force: true });

console.log(`✔ Tema hijo de "${parent}": wordpress/${slug}.zip`);
