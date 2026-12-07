// Variantes A y B
import * as base from './seguro-auto';

export type SectionKey = 'asistencias' | 'routeBand' | 'beneficios' | 'appBand';

export type Variant = {
  id: 'A' | 'B';
  hero: typeof base.hero;
  routeBand: typeof base.routeBand;
  order: SectionKey[];
};

export const variantA: Variant = {
  id: 'A',
  hero: base.hero,
  routeBand: base.routeBand,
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
    cta: { label: 'Ver planes y precios', href: '#planes' },
  },
  order: ['beneficios', 'routeBand', 'asistencias', 'appBand'],
};
