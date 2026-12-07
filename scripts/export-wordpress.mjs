// Exportación WordPress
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

  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    "<?php if ( ! current_theme_supports( 'title-tag' ) ) : ?><title><?php echo esc_html( wp_get_document_title() ); ?></title><?php endif; ?>"
  );
  html = html.replace(/<meta name="description"[^>]*>/, (tag) => `<?php if ( ! defined( 'WPSEO_VERSION' ) && ! defined( 'RANK_MATH_VERSION' ) ) : ?>${tag}<?php endif; ?>`);

  replaceOnce(/<html([^>]*)>/, (_m, attrs) => `<html <?php language_attributes(); ?>${attrs.replace(/\s*lang="[^"]*"/, '')}>`, '<html>');
  replaceOnce(/<meta charset="utf-8"\s*\/?>/i, '<meta charset="<?php bloginfo( \'charset\' ); ?>">', '<meta charset>');
  replaceOnce(/<\/head>/, '<?php wp_head(); ?>\n</head>', '</head>');
  replaceOnce(/<body(?: class="([^"]*)")?>/, (_m, cls = '') => `<body <?php body_class( '${cls}' ); ?>>\n<?php wp_body_open(); ?>`, '<body>');
  replaceOnce(/<\/body>/, '<?php wp_footer(); ?>\n</body>', '</body>');

  html = html.replace(/(["\s,])\/rumboa\//g, '$1<?php echo esc_url( $rb ); ?>/');

  html = html.replace(/href="\/([^"]*)"/g, (_m, path) => `href="<?php echo esc_url( home_url( '/${path}' ) ); ?>"`);

  const php = `<?php
/**
 * Template Name: ${page.wpName}
 * Template Post Type: page
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$rb = get_stylesheet_directory_uri() . '/rumboa';

// Sin estilos del tema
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
