import { getCollection } from 'astro:content';
import { GROUPS, type NavGroup } from './constants';

export interface NavPage {
  id: string;
  title: string;
  summary: string;
  icon: string;
}
export interface ResolvedGroup extends Omit<NavGroup, 'pages'> {
  pages: NavPage[];
}

/** Icons shown by the matching modules in TerraCore App. Content-specific pages keep their icon. */
const APP_MODULE_ICONS: Record<string, string> = {
  'equipo/usuarios': 'users',
  'equipo/sedes': 'map-pin',
  'finca/animales': 'beef',
  'finca/cultivos': 'sprout',
  'finca/insumos': 'package',
  'finca/produccion': 'trending-up',
  'finca/salud-animal': 'stethoscope',
  'numeros/panel': 'layout-dashboard',
  'numeros/finanzas': 'dollar-sign',
  'suscripcion/tarjeta-pagos': 'credit-card',
};

/** Navigation tree with titles and icons resolved from the content frontmatter. */
export async function getNav(): Promise<ResolvedGroup[]> {
  const entries = await getCollection('guide');
  const byId = new Map(entries.map((e) => [e.id, e]));
  return GROUPS.map((g) => ({
    ...g,
    pages: g.pages.flatMap((id) => {
      const e = byId.get(id);
      return e
        ? [
            {
              id,
              title: e.data.title,
              summary: e.data.summary,
              icon: APP_MODULE_ICONS[id] ?? e.data.icon,
            },
          ]
        : [];
    }),
  }));
}
