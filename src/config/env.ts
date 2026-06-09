// ============================================================
//  CONFIGURACIÓN DE FabiPam  (Fabián + Pamela)
//
//  >>> SOLO NECESITAS PEGAR 2 LLAVES DE SUPABASE <<<
//  Todo es GRATIS y SIN TARJETA. No se usa Google ni nada de pago. 🎉
//
//  Dónde sacarlas (1 sola vez, 2 minutos):
//   1. Entra a https://supabase.com  ->  "Start your project" (gratis, sin tarjeta)
//   2. Crea un proyecto nuevo (elige región South America si aparece)
//   3. Menú izquierdo:  Project Settings (engranaje) -> API
//   4. Copia "Project URL"  y  "anon public" key  y pégalos aquí abajo.
// ============================================================

export const SUPABASE_URL = 'https://REEMPLAZAR.supabase.co';
export const SUPABASE_ANON_KEY = 'REEMPLAZAR_ANON_KEY';

// Identificador para OpenStreetMap (es de cortesía, no es una llave; déjalo así).
export const OSM_USER_AGENT = 'FabiPam/2.0 (app personal Fabian y Pamela)';

// Centro y caja aproximada de la ciudad de Cochabamba (para "Explorar").
export const COCHABAMBA = {
  centro: { lat: -17.3935, lng: -66.157 },
  // bounding box: sur, oeste, norte, este
  bbox: { sur: -17.46, oeste: -66.27, norte: -17.32, este: -66.07 },
} as const;

// Detecta si todavía faltan las llaves (la app muestra un aviso amable si faltan).
export const SUPABASE_LISTO =
  !SUPABASE_URL.includes('REEMPLAZAR') &&
  !SUPABASE_ANON_KEY.includes('REEMPLAZAR');
