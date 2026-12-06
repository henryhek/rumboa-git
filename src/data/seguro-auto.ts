/* ==========================================================================
   Contenido de la página "Seguro de auto".
   Para duplicar una tarjeta, pregunta, etc., copia un objeto de la lista
   correspondiente y cambia sus textos: el componente lo pinta solo.
   ========================================================================== */
import type { IconName } from '../components/atoms/icons';

const img = (file: string) => `/rumboa/img/${file}`;
/** Enlace a un chat de WhatsApp con un mensaje ya escrito. number: con código de país, sin + ni espacios */
const whatsapp = (number: string, message: string) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

/** disabled: se muestra el texto, pero sin enlace (para páginas que aún no existen) */
/** action: 'call' → en vez de enlace, botón con la animación «Llamando…» (demo) */
export type Link = { label: string; href: string; disabled?: boolean; action?: 'call' };
export type Photo = { src: string; alt: string; width: number; height: number };

/** Pregunta del formulario de cotización (la pinta FormField) */
export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'select';
  options?: { value: string; label: string }[];
  placeholder?: string;
  hint?: string;
  /** Mensaje si el campo está vacío o no cumple el formato */
  error: string;
  required?: boolean;
  autocomplete?: string;
  inputmode?: 'text' | 'numeric' | 'tel' | 'email';
  pattern?: string;
  minlength?: number;
  maxlength?: number;
  /** Pasa el texto a MAYÚSCULAS mientras se escribe (placas) */
  uppercase?: boolean;
}


export const page = {
  title: 'Seguro de auto | Rumboa Seguros',
  description: 'Protección para tu auto y asistencia cuando un imprevisto cambie tus planes.',
};

export const header = {
  cta: { label: 'Cotizar mi seguro', href: '#cotizar' } satisfies Link,
};

export const breadcrumb: Link[] = [
  { label: 'Inicio', href: '/' },
  { label: 'Personas', href: '/personas/', disabled: true }, // quita disabled cuando exista la página
  { label: 'Seguro de auto', href: '' }, // el último es la página actual
];

export const hero = {
  title: 'Tu auto, en buenas manos',
  text: 'Con Rumboa Seguros, sigue disfrutando del camino. Encuentra protección para tu auto y apoyo cuando un imprevisto cambie tus planes.',
  cta: { label: 'Cotizar mi seguro', href: '#cotizar' } satisfies Link,
  image: { src: img('01-hero-familia-cargando-maletero.jpg'), alt: 'Familia cargando el maletero del auto antes de un viaje', width: 1400, height: 1050 } satisfies Photo,
};

/** Asistencias («Una ayuda extra…»): carrusel de servicios Rumboa Plus */
export const asistencias = {
  title: 'Una ayuda extra para tu día a día',
  subtitle: 'Servicios incluidos en nuestro plan Rumboa Plus.',
  items: [
    {
      title: 'Tu regreso seguro',
      text: 'Si hoy prefieres no conducir, un conductor te lleva a casa en tu propio auto.',
      image: { src: img('02-servicio-regreso-seguro-conductor.jpg'), alt: 'Conductor manejando el auto de una pareja que viaja atrás', width: 1000, height: 558 },
    },
    {
      title: 'Viaja en familia',
      text: 'Cuenta con un conductor para acompañarte a ti y a tu familia en sus recorridos.',
      image: { src: img('03-servicio-viaja-en-familia.jpg'), alt: 'Conductora llevando a una abuela y dos niños en el auto', width: 1000, height: 558 },
    },
    {
      title: 'Envíos sin vueltas',
      text: 'Envía documentos y paquetes pequeños dentro de tu ciudad sin cambiar tus planes.',
      image: { src: img('04-servicio-envios-entrega-de-paquete.jpg'), alt: 'Mensajero entregando un sobre en la puerta de una casa', width: 1000, height: 750 },
    },
    {
      title: 'Recibe sin afanes',
      text: 'Deja el estacionamiento de tus invitados en otras manos y disfruta del encuentro.',
      image: { src: img('05-servicio-asesor-con-clientes-junto-al-auto.jpg'), alt: 'Asesor con una carpeta atendiendo a dos clientes junto a su auto', width: 1000, height: 558 },
    },
  ] satisfies { title: string; text: string; image: Photo }[],
};

export const routeBand = {
  id: 'cotizar',
  title: 'Tu próxima ruta, con respaldo',
  text: 'Conoce nuestros planes y elige cómo quieres proteger tu auto en cada recorrido.',
  cta: { label: 'Cotizar mi seguro', href: '#cotizar' } satisfies Link,
  image: { src: img('06-ruta-pareja-en-carretera-de-montana.jpg'), alt: 'Pareja sonriendo mientras viaja en auto por una carretera de montaña', width: 1400, height: 781 } satisfies Photo,
};

/** Beneficios («Más tranquilidad…»): 3 tarjetas con ícono */
export const beneficios = {
  title: 'Más tranquilidad en cada kilómetro',
  items: [
    { icon: 'chat', title: 'Contigo en cada paso', text: 'Recibe orientación y acompañamiento para resolver los imprevistos del camino.' },
    { icon: 'headset', title: 'Ayuda las 24 horas', text: 'Solicita grúa, cerrajería o apoyo en la vía según las condiciones de tu plan.' },
    { icon: 'smartphone', title: 'Todo desde tu celular', text: 'Consulta tu seguro, solicita asistencia y sigue tus gestiones desde la app Rumboa.' },
  ] satisfies { icon: IconName; title: string; text: string }[],
};

export const appBand = {
  title: 'Lleva tu seguro contigo. Con la app Rumboa, pedir ayuda es más fácil, estés donde estés.',
  cta: { label: 'Conocer la app', href: '#app' } satisfies Link,
  image: { src: img('07-app-mujer-usando-celular-en-oficina.jpg'), alt: 'Mujer usando la app Rumboa en su celular en la oficina', width: 1400, height: 933 } satisfies Photo,
};

export const contacts = [
  // WhatsApp: la tarjeta muestra un número ficticio; el enlace abre el chat real (pestaña nueva) con un mensaje de prueba
  { canal: 'whatsapp', icon: 'whatsapp', label: 'WhatsApp · Demo', value: '+00 000 000 0000', text: 'Resuelve tus dudas por chat. Número ficticio para esta demostración.', cta: { label: 'Abrir chat', href: whatsapp('573183775027', 'Hola, Rumboa. Este es un mensaje de prueba desde la landing de seguro de auto.') } },
  // Portal: abre el panel de información (portalInfo)
  { canal: 'portal', icon: 'hand-heart', label: 'Portal Rumboa', value: 'Tu espacio personal', text: 'Consulta tu plan y solicita asistencia desde un solo lugar.', cta: { label: 'Entrar al portal', href: '#portal' } },
  // Línea de ayuda: animación «Llamando…» (no llama a nadie)
  { canal: 'linea', icon: 'phone', label: 'Línea de ayuda · Demo', value: '000 000 0000', text: 'Te acompañamos por teléfono. Línea ficticia, sin servicio real.', cta: { label: 'Llamar ahora', href: '#', action: 'call' } },
] satisfies { canal: string; icon: IconName; label: string; value: string; text: string; cta: Link }[];

export const faq = {
  title: 'Tus dudas, sin rodeos',
  text: 'Conoce lo esencial antes de elegir tu seguro. Queremos que decidas con tranquilidad.',
  // Respuestas oficiales (textos de la landing)
  items: [
    { q: '¿Qué incluye el seguro de auto Rumboa?', a: 'Cubre daños a tu auto, responsabilidad civil y, con el plan Rumboa Plus, servicios adicionales como conductor elegido y envíos dentro de tu ciudad.' },
    { q: '¿Cómo puedo cotizar mi seguro?', a: 'Haz clic en «Cotizar mi seguro», ingresa la placa de tu auto y en pocos minutos verás los planes disponibles.' },
    { q: '¿De qué depende el precio de mi plan?', a: 'Del modelo y el año de tu auto, la ciudad donde circulas y las coberturas que elijas.' },
    { q: '¿Qué hago si tengo un accidente?', a: 'Mantén la calma, ponte a salvo y comunícate con la línea de ayuda o desde la app Rumboa para recibir orientación.' },
    { q: '¿Cómo solicito un servicio de asistencia?', a: 'Desde la app Rumboa, el portal o la línea de ayuda, según las condiciones de tu plan.' },
    { q: '¿Dónde consulto las condiciones de mi seguro?', a: 'En el portal Rumboa, en la sección «Mi plan», encuentras tu póliza y sus condiciones.' },
  ],
};

/* Formulario de cotización (panel lateral). Se abre con cualquier botón que lleve a #cotizar.
   Para agregar o quitar una pregunta, copia o borra un objeto de fields.
   Placa y ciudad salen de las preguntas frecuentes («ingresa la placa de tu auto»,
   «la ciudad donde circulas»); modelo y año se deducen de la placa. */
export const quote = {
  title: 'Cotiza tu seguro',
  text: 'Con estos 4 datos, en pocos minutos verás los planes disponibles para tu auto.',
  submit: 'Ver planes',
  note: 'Demostración: no guardamos ni enviamos tus datos.',
  fields: [
    {
      name: 'tipoDocumento', label: 'Tipo de documento', type: 'select', placeholder: 'Selecciona tu documento',
      options: [
        { value: 'CC', label: 'Cédula de ciudadanía' },
        { value: 'CE', label: 'Cédula de extranjería' },
        { value: 'PA', label: 'Pasaporte' },
      ],
      error: 'Elige el tipo de documento.',
    },
    {
      name: 'documento', label: 'Número de documento', type: 'text', placeholder: 'Sin puntos ni espacios',
      autocomplete: 'off', pattern: '[A-Za-z0-9]{5,15}', minlength: 5, maxlength: 15,
      error: 'Escribe tu número de documento, sin puntos ni espacios (5 a 15 caracteres).',
    },
    {
      name: 'placa', label: 'Placa del auto', type: 'text', placeholder: 'ABC123', uppercase: true,
      autocomplete: 'off', pattern: '[A-Za-z]{3}[0-9]{3}', maxlength: 6,
      hint: '3 letras y 3 números.',
      error: 'Escribe una placa válida: 3 letras y 3 números, por ejemplo ABC123.',
    },
    {
      name: 'ciudad', label: 'Ciudad donde circulas', type: 'select', placeholder: 'Selecciona tu ciudad',
      options: ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Bucaramanga', 'Pereira', 'Otra'].map((c) => ({ value: c, label: c })),
      error: 'Elige la ciudad donde circulas.',
    },
  ] satisfies FieldConfig[],
  /* Paso 2: planes para el auto ingresado. {placa} y {ciudad} se llenan con lo que escribió la persona. */
  results: {
    title: 'Planes para tu auto {placa}',
    text: 'Precios mensuales de ejemplo para circular en {ciudad}.',
    edit: 'Cambiar mis datos',
    /* Si se abre con «Ver planes y precios» (#planes) antes de llenar el formulario */
    browse: {
      title: 'Nuestros planes',
      text: 'Precios mensuales de ejemplo. Cotiza con tus datos para ver el precio de tu auto.',
      edit: 'Cotizar con mis datos',
    },
  },
  /* Paso 3: confirmación al elegir un plan. {plan} se llena con el nombre del plan. */
  done: {
    title: '¡Elegiste el {plan}!',
    text: 'En la versión real, aquí seguirías con el pago y recibirías tu póliza por correo. Esto es una demostración: no enviamos tus datos.',
    close: 'Volver a la página',
  },
};

/* Planes ficticios. Van de menor a mayor: cada uno incluye todo lo del anterior.
   Los precios son de ejemplo (pesos colombianos al mes) y coinciden con el «desde $49.900» de la variante B.
   Rumboa Plus (servicios del carrusel) va parcial en Diamante y completo en Super Platino Pro Max.
   featured: plan destacado (borde y botón principal). */
export type Plan = {
  id: string;
  name: string;
  tagline: string;
  price: number;
  badge?: string;
  featured?: boolean;
  /** Lo que incluye. El primero de los planes 2 y 3 resume «todo lo del plan anterior». */
  features: string[];
  cta: string;
};

export const plans = {
  note: 'Marca ficticia: planes y precios de muestra, no son ofertas reales.',
  items: [
    {
      id: 'estrella',
      name: 'Plan Estrella',
      tagline: 'Lo esencial para salir tranquilo.',
      price: 49900,
      features: [
        'Responsabilidad civil hasta $500 millones',
        'Pérdida total por daños o hurto',
        'Grúa y cerrajería 24 horas (3 servicios al año)',
        'Asistencia desde la app Rumboa',
      ],
      cta: 'Elegir Plan Estrella',
    },
    {
      id: 'diamante',
      name: 'Plan Diamante',
      tagline: 'Más cobertura para tu día a día.',
      price: 79900,
      badge: 'El más elegido',
      featured: true,
      features: [
        'Todo lo del Plan Estrella',
        'Responsabilidad civil hasta $1.500 millones',
        'Daños parciales y hurto de partes',
        'Grúa y cerrajería sin límite de servicios',
        'Auto de reemplazo hasta 7 días',
        'Rumboa Plus: Tu regreso seguro, 2 veces al mes',
      ],
      cta: 'Elegir Plan Diamante',
    },
    {
      id: 'super-platino-pro-max',
      name: 'Plan Super Platino Pro Max',
      tagline: 'La protección más completa, con todo Rumboa Plus.',
      price: 119900,
      features: [
        'Todo lo del Plan Diamante',
        'Responsabilidad civil hasta $3.000 millones',
        'Sin deducible en pérdida total',
        'Auto de reemplazo hasta 15 días',
        'Rumboa Plus completo: Tu regreso seguro, Viaja en familia y Envíos sin vueltas, sin límite',
      ],
      cta: 'Elegir Super Platino Pro Max',
    },
  ] satisfies Plan[],
};

/* Paneles de información ficticia (InfoDrawer). Se abren con los enlaces a #app y #portal. */
export const appInfo = {
  name: 'app',
  opens: '#app',
  title: 'App Rumboa',
  text: 'Pide ayuda, consulta tu seguro y sigue tus gestiones desde el celular.',
  image: { src: img('07-app-mujer-usando-celular-en-oficina.jpg'), alt: 'Mujer usando la app Rumboa en su celular', width: 1400, height: 933 } satisfies Photo,
  listTitle: 'Lo que podrás hacer',
  features: [
    'Pedir grúa, cerrajería o apoyo en la vía en pocos toques',
    'Compartir tu ubicación para que la ayuda llegue más rápido',
    'Consultar tu plan y tus servicios Rumboa Plus',
    'Seguir el estado de tus solicitudes en tiempo real',
  ],
  actions: [
    { icon: 'store-play', label: 'Google Play' },
    { icon: 'store-apple', label: 'App Store' },
  ] satisfies { icon: IconName; label: string; caption?: string }[],
  note: 'Demostración: la app todavía no está disponible.',
};

export const portalInfo = {
  name: 'portal',
  opens: '#portal',
  title: 'Portal Rumboa',
  text: 'Tu espacio personal para consultar tu plan y pedir asistencia desde un solo lugar.',
  listTitle: 'Lo que podrás hacer',
  features: [
    'Ver tu póliza y sus condiciones en «Mi plan»',
    'Solicitar asistencia y seguir cada servicio',
    'Descargar tus certificados y pagar tu seguro',
    'Actualizar tus datos y los de tu auto',
  ],
  actions: [
    { icon: 'log-in', caption: 'Próximamente', label: 'Entrar al portal' },
  ] satisfies { icon: IconName; label: string; caption?: string }[],
  note: 'Demostración: el portal todavía no está disponible.',
};

export const footer = {
  text: '© 2026 Rumboa · Marca ficticia · Contenido de muestra para una prueba de diseño web',
};
