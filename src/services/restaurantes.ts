// ============================================================
//  Servicio: restaurantes favoritos (CRUD sobre Supabase)
// ============================================================
import { supabase } from '../config/supabase';
import type { NuevoRestaurante, Restaurante } from '../types';

export async function listarRestaurantes(): Promise<Restaurante[]> {
  const { data, error } = await supabase
    .from('restaurantes')
    .select('*')
    .order('creado_en', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Restaurante[];
}

export async function obtenerRestaurante(id: string): Promise<Restaurante | null> {
  const { data, error } = await supabase
    .from('restaurantes')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return (data as Restaurante) ?? null;
}

export async function crearRestaurante(
  r: NuevoRestaurante,
): Promise<Restaurante> {
  const { data, error } = await supabase
    .from('restaurantes')
    .insert(r)
    .select()
    .single();
  if (error) throw error;
  return data as Restaurante;
}

export async function actualizarRestaurante(
  id: string,
  cambios: Partial<NuevoRestaurante>,
): Promise<Restaurante> {
  const { data, error } = await supabase
    .from('restaurantes')
    .update(cambios)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Restaurante;
}

export async function eliminarRestaurante(id: string): Promise<void> {
  const { error } = await supabase.from('restaurantes').delete().eq('id', id);
  if (error) throw error;
}
