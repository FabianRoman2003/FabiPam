// ============================================================
//  OpenStreetMap — 100% GRATIS, sin API key, sin tarjeta.
//   · Nominatim:  buscar un lugar/dirección por nombre.
//   · Overpass:   listar restaurantes dentro de Cochabamba.
//  Reemplaza a Google Places (que pedía prepago).
// ============================================================
import { COCHABAMBA, OSM_USER_AGENT } from '../config/env';
import type { LugarOSM } from '../types';

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const OVERPASS = 'https://overpass-api.de/api/interpreter';

// Etiqueta amigable a partir del amenity de OSM
function tipoLegible(amenity?: string, cuisine?: string): string | null {
  if (cuisine) return cuisine.split(';')[0].replace(/_/g, ' ');
  if (!amenity) return null;
  const mapa: Record<string, string> = {
    restaurant: 'Restaurante',
    fast_food: 'Comida rápida',
    cafe: 'Café',
    bar: 'Bar',
    ice_cream: 'Heladería',
    pub: 'Pub',
  };
  return mapa[amenity] ?? amenity.replace(/_/g, ' ');
}

/**
 * Busca un lugar por nombre o dirección dentro de Bolivia (centrado en Cbba).
 * Úsalo al agregar un restaurante para autollenar nombre + dirección + coords.
 */
export async function buscarLugares(texto: string): Promise<LugarOSM[]> {
  const q = texto.trim();
  if (q.length < 3) return [];

  const params = new URLSearchParams({
    q,
    format: 'jsonv2',
    addressdetails: '1',
    countrycodes: 'bo',
    limit: '12',
  });

  const res = await fetch(`${NOMINATIM}?${params.toString()}`, {
    headers: { 'User-Agent': OSM_USER_AGENT, Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);

  const data: any[] = await res.json();
  return data.map(item => {
    const a = item.address ?? {};
    const calle = [a.road, a.house_number].filter(Boolean).join(' ');
    const zona = a.suburb || a.neighbourhood || a.city_district || a.city || '';
    const direccion = [calle, zona].filter(Boolean).join(', ') || item.display_name;
    return {
      osm_id: `${item.osm_type ?? 'n'}/${item.osm_id}`,
      nombre: item.name || item.display_name?.split(',')[0] || 'Sin nombre',
      direccion,
      lat: item.lat ? Number(item.lat) : null,
      lng: item.lon ? Number(item.lon) : null,
      tipo: tipoLegible(item.type, a.cuisine),
    } as LugarOSM;
  });
}

/**
 * Lista restaurantes/comida dentro de la ciudad de Cochabamba (Overpass API).
 * Para el apartado "Explorar Cbba". Puede tardar unos segundos.
 */
export async function listarRestaurantesCochabamba(): Promise<LugarOSM[]> {
  const { sur, oeste, norte, este } = COCHABAMBA.bbox;
  const bbox = `${sur},${oeste},${norte},${este}`;
  const query = `
    [out:json][timeout:25];
    (
      node["amenity"~"^(restaurant|fast_food|cafe|ice_cream)$"]["name"](${bbox});
      way["amenity"~"^(restaurant|fast_food|cafe|ice_cream)$"]["name"](${bbox});
    );
    out center 250;
  `;

  const res = await fetch(OVERPASS, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': OSM_USER_AGENT, // sin esto Overpass devuelve 406/504
      Accept: 'application/json',
    },
    body: `data=${encodeURIComponent(query)}`,
  });
  if (!res.ok) throw new Error(`Overpass ${res.status}`);

  const data = await res.json();
  const elementos: any[] = data.elements ?? [];

  const lugares = elementos.map(el => {
    const t = el.tags ?? {};
    const lat = el.lat ?? el.center?.lat ?? null;
    const lng = el.lon ?? el.center?.lon ?? null;
    const calle = [t['addr:street'], t['addr:housenumber']]
      .filter(Boolean)
      .join(' ');
    return {
      osm_id: `${el.type}/${el.id}`,
      nombre: t.name as string,
      direccion: calle || null,
      lat,
      lng,
      tipo: tipoLegible(t.amenity, t.cuisine),
    } as LugarOSM;
  });

  // Ordenar alfabéticamente y quitar duplicados por nombre
  const vistos = new Set<string>();
  return lugares
    .filter(l => {
      const k = l.nombre.toLowerCase();
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}
