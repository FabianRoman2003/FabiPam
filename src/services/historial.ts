// ============================================================
//  Servicio: historial (dónde ya comieron)
// ============================================================
import { supabase } from '../config/supabase';
import type { HistorialItem, NuevoHistorial } from '../types';

export async function listarHistorial(): Promise<HistorialItem[]> {
  const { data, error } = await supabase
    .from('historial')
    .select('*')
    .order('comido_en', { ascending: false });
  if (error) throw error;
  return (data ?? []) as HistorialItem[];
}

export async function crearHistorial(
  h: NuevoHistorial,
): Promise<HistorialItem> {
  const { data, error } = await supabase
    .from('historial')
    .insert(h)
    .select()
    .single();
  if (error) throw error;
  return data as HistorialItem;
}

export async function eliminarHistorial(id: string): Promise<void> {
  const { error } = await supabase.from('historial').delete().eq('id', id);
  if (error) throw error;
}
