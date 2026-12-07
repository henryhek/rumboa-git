// Íconos
export const icons = {
  chat: 'fa-regular fa-comment-dots',
  headset: 'fa-regular fa-headset',
  smartphone: 'fa-regular fa-mobile',
  whatsapp: 'fa-brands fa-whatsapp',
  'hand-heart': 'fa-regular fa-hand-holding-heart',
  phone: 'fa-regular fa-phone',
  'chevron-left': 'fa-regular fa-chevron-left',
  'chevron-right': 'fa-regular fa-chevron-right',
  'chevron-down': 'fa-regular fa-chevron-down',
  x: 'fa-regular fa-xmark',
  'check-circle': 'fa-regular fa-circle-check',
  'store-play': 'fa-brands fa-google-play',
  'store-apple': 'fa-brands fa-apple',
  'log-in': 'fa-regular fa-arrow-right-to-bracket',
} as const;

export type IconName = keyof typeof icons;
