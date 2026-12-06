/* Convierte la compilación de Astro (dist/) en un paquete para WordPress (wordpress/):
     wordpress/template-seguro-auto.php    → plantilla de la variante A
     wordpress/template-seguro-auto-b.php  → plantilla de la variante B
     wordpress/rumboa/                     → CSS, JS e imágenes
   Las páginas salen de scripts/pages.config.mjs. Se ejecuta solo con `npm run build`. */
import { readFileSync, writeFileSync, rmSync, cpSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pages } from './pages.config.mjs';
import { makeCssPortable } from './portable-css.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const out = join(root, 'wordpress');

if (existsSync(out)) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(dist, 'rumboa'), join(out, 'rumboa'), { recursive: true });
makeCssPortable(join(out, 'rumboa', 'assets'));

for (const page of pages) {
  const source = `dist/${page.route}/index.html`;
  let html = readFileSync(join(dist, page.route, 'index.html'), 'utf8');

  const replaceOnce = (pattern, replacement, label) => {
    if (!pattern.test(html)) throw new Error(`No se encontró ${label} en ${source}`);
    html = html.replace(pattern, replacement);
  };

  // El título lo pone WordPress (título de la página + nombre del sitio, o el plugin de SEO).
  // Los temas de bloques como Twenty Twenty-Five no lo imprimen en plantillas PHP, así que
  // lo escribimos nosotros cuando el tema no declara soporte para 'title-tag'.
  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    "<?php if ( ! current_theme_supports( 'title-tag' ) ) : ?><title><?php echo esc_html( wp_get_document_title() ); ?></title><?php endif; ?>"
  );
  // La descripción se queda, salvo que haya un plugin de SEO (Yoast o Rank Math), que pone la suya
  html = html.replace(/<meta name="description"[^>]*>/, (tag) => `<?php if ( ! defined( 'WPSEO_VERSION' ) && ! defined( 'RANK_MATH_VERSION' ) ) : ?>${tag}<?php endif; ?>`);

  // Ganchos de WordPress
  // lang lo pone WordPress; el resto de atributos (data-anim, variables de animación) se conserva
  replaceOnce(/<html([^>]*)>/, (_m, attrs) => `<html <?php language_attributes(); ?>${attrs.replace(/\s*lang="[^"]*"/, '')}>`, '<html>');
  replaceOnce(/<meta charset="utf-8"\s*\/?>/i, '<meta charset="<?php bloginfo( \'charset\' ); ?>">', '<meta charset>');
  replaceOnce(/<\/head>/, '<?php wp_head(); ?>\n</head>', '</head>');
  replaceOnce(/<body(?: class="([^"]*)")?>/, (_m, cls = '') => `<body <?php body_class( '${cls}' ); ?>>\n<?php wp_body_open(); ?>`, '<body>');
  replaceOnce(/<\/body>/, '<?php wp_footer(); ?>\n</body>', '</body>');

  // Rutas de archivos → carpeta rumboa/ del tema
  html = html.replace(/(["\s,])\/rumboa\//g, '$1<?php echo esc_url( $rb ); ?>/');  // también dentro de srcset

  // Enlaces internos → URL del sitio
  html = html.replace(/href="\/([^"]*)"/g, (_m, path) => `href="<?php echo esc_url( home_url( '/${path}' ) ); ?>"`);

  const php = `<?php
/**
 * Template Name: ${page.wpName}
 * Template Post Type: page
 *
 * ARCHIVO GENERADO: no lo edites a mano. Cambia el proyecto Astro y corre \`npm run build\`.
 *
 * Plantilla de página completa: no usa el header, el footer ni los estilos del tema,
 * para que Tailwind se vea exactamente igual que en la vista previa.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$rb = get_stylesheet_directory_uri() . '/rumboa';

// Quita los estilos del tema y de los bloques en esta página (los del admin bar se mantienen).
add_action(
	'wp_enqueue_scripts',
	function () {
		$keep = array( 'admin-bar', 'dashicons' );
		foreach ( wp_styles()->queue as $handle ) {
			if ( ! in_array( $handle, $keep, true ) ) {
				wp_dequeue_style( $handle );
			}
		}
	},
	9999
);
?>${html.trimStart().replace(/^<!DOCTYPE html>/i, '<!DOCTYPE html>\n')}
  `;

  writeFileSync(join(out, page.wpTemplate), php);
}

console.log(`✔ WordPress: ${pages.map((p) => `wordpress/${p.wpTemplate}`).join(' + ')} + wordpress/rumboa/`);
