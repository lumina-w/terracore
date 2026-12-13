// Single source of truth for site-wide constants and the navigation tree.
//   GROUPS -> Sidebar / NavSheet / home page / prev-next pager (order = reading order)
// Each id in GROUPS is a file in src/content/guide/<id>.mdx (checked by nav.test.ts).

export const SITE_NAME = 'TerraCore';
export const SITE_TITLE = 'Guía de TerraCore';
export const APP_URL = 'https://app.terracoreapp.co';

// Same contact number as the landing, read at build time.
export const WHATSAPP_NUMBER = import.meta.env.CONTACT_WHATSAPP || '573108283088';
export const waLink = (text?: string) =>
  text
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${WHATSAPP_NUMBER}`;

/** Date the guide content was last reviewed against the product (ISO). */
export const LAST_REVIEWED = '2026-11-22';

export interface NavGroup {
  id: string;
  label: string;
  /** Short welcome summary shown on the section's landing page. */
  summary: string;
  /** Lucide icon name without the `lucide:` prefix. */
  icon: string;
  /** Page ids (`<group>/<slug>`), in reading order. */
  pages: string[];
}

export const GROUPS: NavGroup[] = [
  {
    id: 'empezar',
    label: 'Empezar',
    summary:
      'Guías esenciales para crear y preparar tu cuenta, ubicarte en la plataforma y comenzar a trabajar.',
    icon: 'rocket',
    pages: ['empezar/que-es-terracore', 'empezar/crear-cuenta', 'empezar/recorrido'],
  },
  {
    id: 'finca',
    label: 'Tu finca',
    summary:
      'Lleva el registro diario de tus animales, cultivos, salud animal, insumos, herramientas y producción en un solo lugar.',
    icon: 'tractor',
    pages: [
      'finca/animales',
      'finca/cultivos',
      'finca/salud-animal',
      'finca/insumos',
      'finca/herramientas',
      'finca/produccion',
    ],
  },
  {
    id: 'numeros',
    label: 'Tus números',
    summary:
      'Consulta el Panel Central, registra ventas, gastos, compras y personal, revisa la rentabilidad y gestiona tus notificaciones.',
    icon: 'chart-column',
    pages: ['numeros/panel', 'numeros/finanzas', 'numeros/movimientos', 'numeros/notificaciones'],
  },
  {
    id: 'equipo',
    label: 'Tu equipo',
    summary:
      'Administra los usuarios de tu finca, sus roles y permisos, tu perfil personal y la operación por sedes.',
    icon: 'users',
    pages: ['equipo/usuarios', 'equipo/roles-permisos', 'equipo/perfil', 'equipo/sedes'],
  },
  {
    id: 'datos',
    label: 'Datos y conexión',
    summary:
      'Importa y exporta tus registros, trabaja sin conexión a internet en campo e instala la app en tu dispositivo.',
    icon: 'wifi-off',
    pages: ['datos/importar-csv', 'datos/sin-conexion', 'datos/instalar-app'],
  },
  {
    id: 'flujos',
    label: 'Flujos de la app',
    summary:
      'Guías rápidas para resolver situaciones puntuales como recuperar tu contraseña, aceptar una invitación o gestionar accesos y exportaciones.',
    icon: 'workflow',
    pages: [
      'flujos/recuperar-contrasena',
      'flujos/restablecer-contrasena',
      'flujos/contrasena-temporal',
      'flujos/aceptar-invitacion',
      'flujos/cuenta-bloqueada',
      'flujos/solo-lectura',
      'flujos/plan-requerido',
      'flujos/solicitud-exportacion',
    ],
  },
  {
    id: 'suscripcion',
    label: 'Tu suscripción',
    summary:
      'Revisa el estado de tu cuenta, actualiza tu tarjeta o método de pago y conoce cómo gestionar tu suscripción.',
    icon: 'credit-card',
    pages: [
      'suscripcion/estado-cuenta',
      'suscripcion/tarjeta-pagos',
      'suscripcion/prueba-gratuita',
      'suscripcion/cancelar',
    ],
  },
  {
    id: 'planes',
    label: 'Planes',
    summary:
      'Conoce qué incluye cada plan de TerraCore, sus topes de usuarios y sedes, y cómo unirte a la lista de espera o conocer el plan a la medida.',
    icon: 'layers',
    pages: ['planes/semilla', 'planes/profesional', 'planes/enterprise'],
  },
  {
    id: 'referencia',
    label: 'Referencia',
    summary:
      'Consulta guías completas de punta a punta, preguntas frecuentes y los mensajes comunes del sistema.',
    icon: 'book-open',
    pages: ['referencia/guias', 'referencia/preguntas-frecuentes', 'referencia/mensajes-comunes'],
  },
];

export const ALL_PAGE_IDS: string[] = GROUPS.flatMap((g) => g.pages);

export const groupOf = (pageId: string): NavGroup | undefined =>
  GROUPS.find((g) => g.pages.includes(pageId));

/** Previous and next page ids in reading order, or null at the ends. */
export function neighbours(pageId: string): { prev: string | null; next: string | null } {
  const i = ALL_PAGE_IDS.indexOf(pageId);
  return {
    prev: i > 0 ? ALL_PAGE_IDS[i - 1] : null,
    next: i >= 0 && i < ALL_PAGE_IDS.length - 1 ? ALL_PAGE_IDS[i + 1] : null,
  };
}

/** "3 de octubre de 2026" for an ISO date, in es-CO (the design system writes dates long). */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
