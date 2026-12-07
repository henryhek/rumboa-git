// Animaciones
export const animations = {
  enabled: true,

  reveal: true,
  hover: true,
  accordion: true,
  drawer: true,

  duration: 800,
  hoverDuration: 500,
  fillDuration: 700,
  distance: 20,
  stagger: 90,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  fillEasing: 'cubic-bezier(0.65, 0, 0.35, 1)',
};

export type RevealType = 'fade-up' | 'fade' | 'zoom' | 'fade-left' | 'fade-right';

const on = (feature: 'reveal' | 'hover' | 'accordion' | 'drawer') => animations.enabled && animations[feature];

export const animAttr = (['reveal', 'hover', 'accordion', 'drawer'] as const).filter(on).join(' ');

export const animVars = [
  `--anim-duration:${animations.duration}ms`,
  `--anim-hover:${animations.hoverDuration}ms`,
  `--anim-fill:${animations.fillDuration}ms`,
  `--anim-distance:${animations.distance}px`,
  `--anim-ease:${animations.easing}`,
  `--anim-fill-ease:${animations.fillEasing}`,
].join(';');

export function reveal(type: RevealType | false = 'fade-up', step = 0): Record<string, string> {
  if (type === false || !on('reveal')) return {};
  return step > 0
    ? { 'data-reveal': type, style: `--reveal-delay:${step * animations.stagger}ms` }
    : { 'data-reveal': type };
}
