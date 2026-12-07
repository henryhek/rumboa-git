// Medición: configuración


export const ajustes = {
  mostrarEnConsola: true,
  enviarADataLayer: true,
  profundidadScroll: [25, 50, 75, 90],
  seccionVisible: 0.5,
};

export const eventos = {
  pagina_vista: 'Se abrió la página',
  tiempo_de_carga: 'Cuánto tardó la página en cargar (control)',
  ver_seccion: 'Una sección se vio al menos a la mitad',
  profundidad_scroll: 'Hasta dónde bajó la persona (25 %, 50 %, 75 %, 90 %)',

  clic_cotizar: 'Clic en un botón para cotizar (encabezado, hero o banner)',
  clic_ver_planes: 'Clic en «Ver planes y precios»',
  formulario_abierto: 'Se abrió el formulario de cotización',
  formulario_error: 'Intentó enviar con datos faltantes o mal escritos',
  formulario_enviado: 'Envió el formulario completo: COTIZACIÓN INICIADA',
  ver_planes: 'Vio la lista de planes',
  plan_elegido: 'Eligió un plan',

  clic_conocer_app: 'Clic en «Conocer la app»',
  clic_canal: 'Clic en un canal de atención (WhatsApp, portal o línea)',
  clic_proximamente: 'Clic en un botón de «Próximamente» (tiendas de apps, portal)',
  panel_abierto: 'Se abrió un panel lateral',
  panel_cerrado: 'Se cerró un panel lateral (indica en qué paso quedó)',

  abrir_pregunta: 'Abrió una pregunta frecuente',
  mover_carrusel: 'Usó las flechas o deslizó el carrusel de asistencias',
} as const;

export type Evento = keyof typeof eventos;

export function medir(evento: Evento, opciones: { ubicacion?: string; detalle?: string; id?: string } = {}): Record<string, string> {
  const attrs: Record<string, string> = { 'data-medir': evento };
  if (opciones.id) attrs.id = opciones.id;
  if (opciones.ubicacion) attrs['data-medir-ubicacion'] = opciones.ubicacion;
  if (opciones.detalle) attrs['data-medir-detalle'] = opciones.detalle;
  return attrs;
}

export function eventoDeEnlace(href: string): Evento | undefined {
  if (href === '#cotizar') return 'clic_cotizar';
  if (href === '#planes') return 'clic_ver_planes';
  if (href === '#app') return 'clic_conocer_app';
  return undefined;
}

export const seccion = (nombre: string) => ({ 'data-medir-seccion': nombre });
