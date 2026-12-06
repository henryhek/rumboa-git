/* ==========================================================================
   MEDICIÓN — script independiente
   Escucha lo que pasa en la página y registra cada evento con su contexto:
     variante (A/B) · fuente (redes, buscadores, correo, directo) · dispositivo · visitante
   Lo muestra en la consola (F12 → Consola) y lo deja en window.dataLayer para
   Google Tag Manager. Si se quita este script, la página sigue funcionando igual.

   De dónde salen los eventos:
     1. Clics en elementos marcados con data-medir (ver src/config/medicion.ts)
     2. Preguntas frecuentes (<details data-medir="abrir_pregunta">) al abrirse
     3. Avisos de los componentes: window.dispatchEvent(new CustomEvent('medir', { detail: { evento, detalle } }))
        (el formulario los usa para errores, envío y plan elegido)
     4. Paneles laterales: al abrirse y cerrarse
     5. Secciones vistas, profundidad de scroll, carrusel deslizado y tiempo de carga

   En la consola también puedes escribir:
     rumboaMedicion.mapa()     → todos los elementos marcados de la página
     rumboaMedicion.resumen()  → cuántas veces pasó cada evento en esta visita
     rumboaMedicion.eventos    → el catálogo con la explicación de cada evento
   ========================================================================== */
import { ajustes, eventos, type Evento } from '../config/medicion';

type Datos = Record<string, string | number>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    rumboaMedicion?: { mapa: () => void; resumen: () => void; eventos: typeof eventos };
  }
}

// ---------- Contexto: se calcula una vez y va en todos los eventos ----------

const params = new URLSearchParams(location.search);

/** Agrupa la procedencia en 4 fuentes simples, como pide el objetivo del experimento */
const MEDIOS = ['redes', 'buscadores', 'correo'];
const fuenteSimple = (): string => {
  // 1.º el parámetro corto m= (redes | buscadores | correo), si viene en el enlace
  const m = (params.get('m') ?? '').toLowerCase();
  if (MEDIOS.includes(m)) return m;
  // 2.º los UTM y la página de origen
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
    return 'sin-guardar'; // navegación privada o almacenamiento bloqueado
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
  // Visitante: número al azar guardado en este navegador (anónimo). Sirve para contar visitantes únicos.
  visitante: idGuardado(globalThis.localStorage, 'rumboa_visitante').slice(0, 8),
  visita: idGuardado(globalThis.sessionStorage, 'rumboa_visita').slice(0, 8),
};

// ---------- Registrar un evento ----------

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
    // Sin UTM, las columnas vacías no se muestran (la tabla queda corta)
    console.table(Object.fromEntries(Object.entries(registro).filter(([, v]) => v !== '(ninguno)')));
    console.groupEnd();
  }
}

/** Datos que lleva un elemento marcado */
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

// ---------- 1. Clics en elementos marcados ----------

document.addEventListener(
  'click',
  (e) => {
    const el = (e.target as Element).closest('[data-medir]');
    if (!el || el.tagName === 'DETAILS') return; // las preguntas se miden al abrirse (abajo)
    registrar(el.getAttribute('data-medir') as Evento, datosDe(el));
  },
  true,
);

// ---------- 2. Preguntas frecuentes: solo al abrirse ----------

document.addEventListener(
  'toggle',
  (e) => {
    const el = e.target as HTMLDetailsElement;
    if (el.tagName === 'DETAILS' && el.open && el.hasAttribute('data-medir')) registrar('abrir_pregunta', datosDe(el));
  },
  true,
);

// ---------- 3. Avisos de los componentes ----------

window.addEventListener('medir', (e) => {
  const { evento, ...datos } = (e as CustomEvent<{ evento: Evento } & Datos>).detail;
  if (evento in eventos) registrar(evento, datos);
});

// ---------- 4. Paneles laterales ----------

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
    // Paso visible al cerrar: muestra en qué punto se abandonó (form, plans, done)
    const paso = panel.querySelector<HTMLElement>('[data-step]:not(.hidden)')?.dataset.step ?? '-';
    registrar('panel_cerrado', { detalle: nombre, paso });
  });
});

// ---------- 5a. Secciones vistas (una vez cada una) ----------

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

// ---------- 5b. Profundidad de scroll ----------

const pendientes = [...ajustes.profundidadScroll];
const revisarScroll = () => {
  const total = document.documentElement.scrollHeight - innerHeight;
  const porcentaje = total > 0 ? Math.round((scrollY / total) * 100) : 100;
  while (pendientes.length && porcentaje >= pendientes[0]) registrar('profundidad_scroll', { detalle: `${pendientes.shift()} %` });
  if (!pendientes.length) removeEventListener('scroll', revisarScroll);
};
addEventListener('scroll', revisarScroll, { passive: true });

// ---------- 5c. Carrusel deslizado con el dedo o el trackpad (las flechas ya están marcadas) ----------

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

// ---------- 5d. Página vista y tiempo de carga ----------

registrar('pagina_vista', { detalle: document.title });

const medirCarga = () =>
  setTimeout(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav && nav.loadEventEnd > 0) registrar('tiempo_de_carga', { detalle: `${Math.round(nav.loadEventEnd)} ms` });
  }, 0);
if (document.readyState === 'complete') medirCarga();
else addEventListener('load', medirCarga, { once: true });

// ---------- Ayudas para la consola ----------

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
