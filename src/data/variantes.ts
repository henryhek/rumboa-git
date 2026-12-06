/* ==========================================================================
   Variantes del experimento (según el brief de la variante B).
   A = contenido base de seguro-auto.ts, tal cual el Figma.
   B = A + SOLO lo que cambia: hero, botón del banner y orden de secciones.
   Encabezado, canales, preguntas frecuentes y pie salen iguales en las dos.
   ========================================================================== */
import * as base from './seguro-auto';

/** Secciones que se pueden reordenar entre el hero y las preguntas frecuentes */
export type SectionKey = 'asistencias' | 'routeBand' | 'beneficios' | 'appBand';

export type Variant = {
  /** Se escribe en <html data-variant="…"> para la medición */
  id: 'A' | 'B';
  hero: typeof base.hero;
  routeBand: typeof base.routeBand;
  order: SectionKey[];
};

export const variantA: Variant = {
  id: 'A',
  hero: base.hero,
  routeBand: base.routeBand,
  // Asistencias («Una ayuda extra…») y luego Beneficios («Más tranquilidad…»)
  order: ['asistencias', 'routeBand', 'beneficios', 'appBand'],
};

export const variantB: Variant = {
  id: 'B',
  hero: {
    ...base.hero,
    title: 'Tu auto protegido desde $49.900 al mes',
    text: 'Cotiza en 2 minutos y elige el plan que se ajusta a tu camino.',
    cta: { ...base.hero.cta, label: 'Cotiza en 2 minutos' },
  },
  routeBand: {
    ...base.routeBand,
    // #planes abre el panel directo en la lista de planes (ver QuoteDrawer)
    cta: { label: 'Ver planes y precios', href: '#planes' },
  },
  // Beneficios primero y luego Asistencias (intercambian lugar; las bandas azules no se mueven)
  order: ['beneficios', 'routeBand', 'asistencias', 'appBand'],
};
