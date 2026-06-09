// ============================================================
//  Servicio: platos favoritos de cada restaurante
// ============================================================
import { supabase } from '../config/supabase';
import type { NuevoPlato, Plato } from '../types';

export async function listarPlatos(restauranteId: string): Promise<Plato[]> {
  const { data, error } = await supabase
    .from('platos_favoritos')
    .select('*')
    .eq('restaurante_id', restauranteId)
    .order('creado_en', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Plato[];
}

export async function crearPlato(p: NuevoPlato): Promise<Plato> {
  const { data, error } = await supabase
    .from('platos_favoritos')
    .insert(p)
    .select()
    .single();
  if (error) throw error;
  return data as Plato;
}

export async function eliminarPlato(id: string): Promise<void> {
  const { error } = await supabase
    .from('platos_favoritos')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// Todos los platos (para la ruleta a nivel plato)
export async function listarTodosLosPlatos(): Promise<Plato[]> {
  const { data, error } = await supabase
    .from('platos_favoritos')
    .select('*');
  if (error) throw error;
  return (data ?? []) as Plato[];
}
