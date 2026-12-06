/* Páginas que se exportan en `npm run build`.
   route:      carpeta en src/pages/ (Astro la compila a dist/<route>/index.html)
   html:       nombre del archivo en html/ (versión portátil)
   wpTemplate: archivo PHP de la plantilla en el tema hijo
   wpName:     nombre de la plantilla en WordPress (Página → Plantilla)

   ¡No cambies wpTemplate de la variante A! La página publicada ya usa ese archivo:
   si cambia, WordPress pierde la plantilla asignada.
   Para una variante nueva: crea src/pages/Variant-X/index.astro y agrega una línea aquí. */
export const pages = [
  { route: 'Variant-A', html: 'variante-a.html', wpTemplate: 'template-seguro-auto.php', wpName: 'Rumboa · Seguro de auto' },
  { route: 'Variant-B', html: 'variante-b.html', wpTemplate: 'template-seguro-auto-b.php', wpName: 'Rumboa · Seguro de auto · Variante B' },
];
