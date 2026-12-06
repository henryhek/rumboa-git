/* ==========================================================================
   ANIMACIONES — interruptores
   Cambia true/false, guarda y vuelve a compilar. No hace falta tocar nada más.
   ========================================================================== */
export const animations = {
  /** Interruptor general: false apaga TODAS las animaciones y transiciones */
  enabled: true,

  /** Elementos que aparecen (suben y se desvanecen) al hacer scroll */
  reveal: true,
  /** Al pasar el mouse: botones que se rellenan desde una esquina y tarjetas que se elevan */
  hover: true,
  /** Preguntas del FAQ que se abren y cierran suavemente */
  accordion: true,
  /** Formulario de cotización que entra deslizándose desde la derecha */
  drawer: true,

  /** Ajustes finos (en milisegundos y píxeles) */
  duration: 800,       // aparecer al hacer scroll
  hoverDuration: 500,  // elevar tarjetas, girar flechas, cambios de color
  fillDuration: 700,   // relleno de botones desde la esquina
  distance: 20,        // px que sube un elemento al aparecer
  stagger: 90,         // retraso entre una tarjeta y la siguiente
  /** Curva de velocidad: arranca rápido y frena muy suave al final */
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  /** Curva del relleno: entra y sale suave (más natural para el barrido de color) */
  fillEasing: 'cubic-bezier(0.65, 0, 0.35, 1)',
};

/* --------------------------------------------------------------------------
   Lo de abajo lo usan los componentes; normalmente no hace falta editarlo.
   -------------------------------------------------------------------------- */
export type RevealType = 'fade-up' | 'fade' | 'zoom' | 'fade-left' | 'fade-right';

const on = (feature: 'reveal' | 'hover' | 'accordion' | 'drawer') => animations.enabled && animations[feature];

/** Atributo para <html>: lista de animaciones activas (vacío = todo apagado) */
export const animAttr = (['reveal', 'hover', 'accordion', 'drawer'] as const).filter(on).join(' ');

/** Variables CSS con los ajustes finos */
export const animVars = [
  `--anim-duration:${animations.duration}ms`,
  `--anim-hover:${animations.hoverDuration}ms`,
  `--anim-fill:${animations.fillDuration}ms`,
  `--anim-distance:${animations.distance}px`,
  `--anim-ease:${animations.easing}`,
  `--anim-fill-ease:${animations.fillEasing}`,
].join(';');

/**
 * Hace que un elemento aparezca al hacer scroll.
 *   <h2 {...reveal()}>                      → sube y aparece
 *   <div {...reveal('zoom', 2)}>            → efecto zoom, con 2 pasos de retraso
 *   <div {...reveal(false)}>                → sin animación en este elemento
 * `step` multiplica el retraso de "stagger" (útil en listas: reveal('fade-up', i)).
 */
export function reveal(type: RevealType | false = 'fade-up', step = 0): Record<string, string> {
  if (type === false || !on('reveal')) return {};
  return step > 0
    ? { 'data-reveal': type, style: `--reveal-delay:${step * animations.stagger}ms` }
    : { 'data-reveal': type };
}
