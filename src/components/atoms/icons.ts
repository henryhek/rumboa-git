/* Íconos: Font Awesome 7, los mismos del Figma (estilo «regular»; los logos en «brands»).
   Se cargan con el kit de Font Awesome (script en BaseLayout). Aquí solo va el nombre de cada uno.
   Para agregar uno: busca su nombre en fontawesome.com/icons y añade la clave con sus clases. */
export const icons = {
  // Beneficios
  chat: 'fa-regular fa-comment-dots',
  headset: 'fa-regular fa-headset',
  smartphone: 'fa-regular fa-mobile',
  // Canales de atención (Figma: WhatsApp en Brands, los otros dos en Regular)
  whatsapp: 'fa-brands fa-whatsapp',
  'hand-heart': 'fa-regular fa-hand-holding-heart',
  phone: 'fa-regular fa-phone',
  // Navegación y estados
  'chevron-left': 'fa-regular fa-chevron-left',
  'chevron-right': 'fa-regular fa-chevron-right',
  'chevron-down': 'fa-regular fa-chevron-down',
  x: 'fa-regular fa-xmark',
  'check-circle': 'fa-regular fa-circle-check',
  // Tiendas de apps y portal (paneles «Próximamente»)
  'store-play': 'fa-brands fa-google-play',
  'store-apple': 'fa-brands fa-apple',
  'log-in': 'fa-regular fa-arrow-right-to-bracket',
} as const;

export type IconName = keyof typeof icons;
