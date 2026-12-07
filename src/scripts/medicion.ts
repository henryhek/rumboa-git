// Medición: eventos


import { ajustes, eventos, type Evento } from '../config/medicion';

type Datos = Record<string, string | number>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    rumboaMedicion?: { mapa: () => void; resumen: () => void; eventos: typeof eventos };
  }
}

const params = new URLSearchParams(location.search);

const MEDIOS = ['redes', 'buscadores', 'correo'];
const fuenteSimple = (): string => {
  const m = (params.get('m') ?? '').toLowerCase();
  if (MEDIOS.includes(m)) return m;
  const medio = (params.get('utm_medium') ?? '').toLowerCase();
  const origen = (params.get('utm_source') ?? '').toLowerCase();
  const ref = document.referrer.toLowerCase();
  if (/mail|correo|newsletter/.test(medio + origen)) return 'correo';
  if (/social|redes|paid_social/.test(medio) || /facebook|instagram|tiktok|linkedin|twitter|x\.com|t\.co/.test(origen + ref)) return 'redes';
  if (/cpc|search|buscador|organic/.test(medio) || /google|bing|yahoo|duckduckgo/.test(origen + ref)) return 'buscadores';
  if (!ref && !origen) return 'directo';
  return 'otro';
};

const idGuardado = (store: Storage | undefined, clave: string): string => {
  try {
    let id = store?.getItem(clave);
    if (!id) {
      id = crypto.randomUUID?.() ?? String(Math.random()).slice(2);
      store?.setItem(clave, id);
    }
    return id;
  } catch {
    return 'sin-guardar';
  }
};

const dispositivo = (): string => (innerWidth < 768 ? 'móvil' : innerWidth < 1024 ? 'tablet' : 'escritorio');

const contexto = {
  variante: document.documentElement.dataset.variant ?? 'sin variante',
  fuente: fuenteSimple(),
  utm_source: params.get('utm_source') ?? '(ninguno)',
  utm_medium: params.get('utm_medium') ?? '(ninguno)',
  utm_campaign: params.get('utm_campaign') ?? '(ninguno)',
  utm_content: params.get('utm_content') ?? '(ninguno)',
  utm_term: params.get('utm_term') ?? '(ninguno)',
  m: params.get('m') ?? '(ninguno)',
  visitante: idGuardado(globalThis.localStorage, 'rumboa_visitante').slice(0, 8),
  visita: idGuardado(globalThis.sessionStorage, 'rumboa_visita').slice(0, 8),
};

const conteo: Partial<Record<Evento, number>> = {};
const estiloEvento = 'background:#142640;color:#fff;padding:2px 8px;border-radius:4px;font-weight:600';
const estiloTexto = 'color:#33445c';

function registrar(evento: Evento, datos: Datos = {}) {
  conteo[evento] = (conteo[evento] ?? 0) + 1;
  const registro = {
    evento,
    ...datos,
    variante: contexto.variante,
    fuente: contexto.fuente,
    m: contexto.m,
    utm_source: contexto.utm_source,
    utm_medium: contexto.utm_medium,
    utm_campaign: contexto.utm_campaign,
    utm_content: contexto.utm_content,
    utm_term: contexto.utm_term,
    dispositivo: dispositivo(),
    visitante: contexto.visitante,
    hora: new Date().toLocaleTimeString('es-CO'),
  };

  if (ajustes.enviarADataLayer) {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({ event: `rumboa_${evento}`, ...registro, visita: contexto.visita });
  }
  if (ajustes.mostrarEnConsola) {
    const destacado = evento === 'formulario_enviado' ? ' ⭐' : '';
    console.groupCollapsed(`%c📊 ${evento}${destacado}%c  ${eventos[evento]}`, estiloEvento, estiloTexto);
    console.table(Object.fromEntries(Object.entries(registro).filter(([, v]) => v !== '(ninguno)')));
    console.groupEnd();
  }
}

const datosDe = (el: Element): Datos => {
  const d: Datos = {};
  if (el.id) d.id = el.id;
  const ubicacion = el.getAttribute('data-medir-ubicacion');
  const detalle = el.getAttribute('data-medir-detalle');
  if (ubicacion) d.ubicacion = ubicacion;
  if (detalle) d.detalle = detalle;
  const texto = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
  if (texto) d.texto = texto.slice(0, 60);
  return d;
};

document.addEventListener(
  'click',
  (e) => {
    const el = (e.target as Element).closest('[data-medir]');
    if (!el || el.tagName === 'DETAILS') return;
    registrar(el.getAttribute('data-medir') as Evento, datosDe(el));
  },
  true,
);

document.addEventListener(
  'toggle',
  (e) => {
    const el = e.target as HTMLDetailsElement;
    if (el.tagName === 'DETAILS' && el.open && el.hasAttribute('data-medir')) registrar('abrir_pregunta', datosDe(el));
  },
  true,
);

window.addEventListener('medir', (e) => {
  const { evento, ...datos } = (e as CustomEvent<{ evento: Evento } & Datos>).detail;
  if (evento in eventos) registrar(evento, datos);
});

const ultimoBoton = new WeakMap<HTMLDialogElement, Element>();

document.querySelectorAll<HTMLDialogElement>('dialog[data-drawer]').forEach((panel) => {
  const nombre = panel.dataset.drawer ?? '';
  panel.addEventListener('drawer:open', (e) => {
    const { hash, trigger } = (e as CustomEvent<{ hash: string | null; trigger: Element }>).detail;
    ultimoBoton.set(panel, trigger);
    const ubicacion = trigger.getAttribute('data-medir-ubicacion') ?? '(sin marcar)';
    registrar('panel_abierto', { detalle: nombre, ubicacion });
    if (nombre === 'quote' && hash === '#cotizar') registrar('formulario_abierto', { ubicacion });
  });
  panel.addEventListener('close', () => {
    const paso = panel.querySelector<HTMLElement>('[data-step]:not(.hidden)')?.dataset.step ?? '-';
    registrar('panel_cerrado', { detalle: nombre, paso });
  });
});

if ('IntersectionObserver' in window) {
  const vistas = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const el = entrada.target as HTMLElement;
        registrar('ver_seccion', { detalle: el.dataset.medirSeccion ?? '' });
        vistas.unobserve(el);
      });
    },
    { threshold: ajustes.seccionVisible },
  );
  document.querySelectorAll('[data-medir-seccion]').forEach((el) => vistas.observe(el));
}

const pendientes = [...ajustes.profundidadScroll];
const revisarScroll = () => {
  const total = document.documentElement.scrollHeight - innerHeight;
  const porcentaje = total > 0 ? Math.round((scrollY / total) * 100) : 100;
  while (pendientes.length && porcentaje >= pendientes[0]) registrar('profundidad_scroll', { detalle: `${pendientes.shift()} %` });
  if (!pendientes.length) removeEventListener('scroll', revisarScroll);
};
addEventListener('scroll', revisarScroll, { passive: true });

document.querySelectorAll<HTMLElement>('[data-carousel-track]').forEach((carrusel) => {
  let tocado = false;
  carrusel.addEventListener('pointerdown', () => (tocado = true), { passive: true });
  carrusel.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) tocado = true; }, { passive: true });
  carrusel.addEventListener('scrollend', () => {
    if (!tocado) return;
    tocado = false;
    registrar('mover_carrusel', { detalle: 'deslizar', ubicacion: 'asistencias' });
  });
});

registrar('pagina_vista', { detalle: document.title });

const medirCarga = () =>
  setTimeout(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav && nav.loadEventEnd > 0) registrar('tiempo_de_carga', { detalle: `${Math.round(nav.loadEventEnd)} ms` });
  }, 0);
if (document.readyState === 'complete') medirCarga();
else addEventListener('load', medirCarga, { once: true });

window.rumboaMedicion = {
  eventos,
  mapa() {
    const marcados = [...document.querySelectorAll('[data-medir], [data-medir-seccion]')].map((el) => ({
      id: el.id || '(sin id)',
      evento: el.getAttribute('data-medir') ?? 'ver_seccion',
      ubicacion: el.getAttribute('data-medir-ubicacion') ?? el.getAttribute('data-medir-seccion') ?? '',
      detalle: el.getAttribute('data-medir-detalle') ?? '',
      texto: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40),
    }));
    console.log(`%c📍 Mapa de medición · ${marcados.length} elementos marcados`, estiloEvento);
    console.table(marcados);
  },
  resumen() {
    console.log('%c📈 Resumen de esta visita', estiloEvento);
    console.table(Object.entries(conteo).map(([evento, veces]) => ({ evento, veces, significa: eventos[evento as Evento] })));
  },
};

if (ajustes.mostrarEnConsola) {
  console.log(
    `%c📊 Medición Rumboa activa%c  variante ${contexto.variante} · fuente ${contexto.fuente} · ${dispositivo()}\n` +
      `Llegó por: m=${contexto.m} · utm_source=${contexto.utm_source} · utm_medium=${contexto.utm_medium} · utm_campaign=${contexto.utm_campaign} · utm_content=${contexto.utm_content}\n` +
      'Indicador principal: formulario_enviado ⭐ (cotizaciones iniciadas) ÷ visitantes únicos.\n' +
      'Escribe rumboaMedicion.mapa() o rumboaMedicion.resumen() para ver más.',
    estiloEvento,
    estiloTexto,
  );
}
