// ============================================================
//  FabiPam — Tipos de datos compartidos
// ============================================================

export type Persona = 'fabi' | 'pame' | 'ambos';

// Rango de precio que ELIGEN ellos (no viene de ninguna API)
export type RangoPrecio = 1 | 2 | 3; // $ · $$ · $$$

export interface Restaurante {
  id: string;
  nombre: string;
  tipo_comida: string | null; // pizza, pollo, sushi, hamburguesa...
  direccion: string | null;
  lat: number | null;
  lng: number | null;
  rango_precio: RangoPrecio | null;
  foto_url: string | null; // base64 data-uri (la suben ellos)
  notas: string | null;
  le_gusta_fabi: boolean;
  le_gusta_pame: boolean;
  osm_id: string | null; // si vino de OpenStreetMap (evita duplicados)
  creado_en: string;
}

export interface Plato {
  id: string;
  restaurante_id: string;
  nombre: string;
  descripcion: string | null;
  precio: number | null; // en Bs
  foto_url: string | null; // base64 data-uri opcional
  le_gusta_fabi: boolean;
  le_gusta_pame: boolean;
  creado_en: string;
}

export interface WishlistItem {
  id: string;
  nombre: string;
  direccion: string | null;
  nota: string | null;
  foto_url: string | null;
  osm_id: string | null;
  creado_en: string;
}

export interface HistorialItem {
  id: string;
  restaurante_id: string | null;
  nombre_restaurante: string;
  comido_en: string; // fecha YYYY-MM-DD
  quien: Persona;
  nota: string | null;
  creado_en: string;
}

// Resultado normalizado de OpenStreetMap (Nominatim u Overpass)
export interface LugarOSM {
  osm_id: string;
  nombre: string;
  direccion: string | null;
  lat: number | null;
  lng: number | null;
  tipo: string | null; // amenity/cuisine
}

// Datos para crear/editar (sin campos auto-generados)
export type NuevoRestaurante = Omit<Restaurante, 'id' | 'creado_en'>;
export type NuevoPlato = Omit<Plato, 'id' | 'creado_en'>;
export type NuevoWishlist = Omit<WishlistItem, 'id' | 'creado_en'>;
export type NuevoHistorial = Omit<HistorialItem, 'id' | 'creado_en'>;
