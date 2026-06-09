// ============================================================
//  Fotos — las suben Fabi/Pame desde galería o cámara.
//  Se guardan COMPRIMIDAS como data-uri base64 en la base
//  (sin configurar Supabase Storage = más simple y a prueba de fallos).
// ============================================================
import {
  launchImageLibrary,
  launchCamera,
  type ImageLibraryOptions,
  type CameraOptions,
} from 'react-native-image-picker';

const opcionesBase: ImageLibraryOptions & CameraOptions = {
  mediaType: 'photo',
  includeBase64: true,
  maxWidth: 900, // comprime para no inflar la base de datos
  maxHeight: 900,
  quality: 0.6,
};

function aDataUri(base64?: string, tipo?: string): string | null {
  if (!base64) return null;
  return `data:${tipo ?? 'image/jpeg'};base64,${base64}`;
}

/** Abre la galería y devuelve la foto como data-uri base64 (o null si cancela). */
export async function elegirFotoGaleria(): Promise<string | null> {
  const r = await launchImageLibrary(opcionesBase);
  if (r.didCancel || !r.assets?.length) return null;
  const a = r.assets[0];
  return aDataUri(a.base64, a.type);
}

/** Abre la cámara y devuelve la foto como data-uri base64 (o null si cancela). */
export async function tomarFotoCamara(): Promise<string | null> {
  const r = await launchCamera(opcionesBase);
  if (r.didCancel || !r.assets?.length) return null;
  const a = r.assets[0];
  return aDataUri(a.base64, a.type);
}
