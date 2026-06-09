// ============================================================
//  Servicio: wishlist (lugares por probar)
// ============================================================
import { supabase } from '../config/supabase';
import type { NuevoWishlist, WishlistItem } from '../types';

export async function listarWishlist(): Promise<WishlistItem[]> {
  const { data, error } = await supabase
    .from('wishlist')
    .select('*')
    .order('creado_en', { ascending: false });
  if (error) throw error;
  return (data ?? []) as WishlistItem[];
}

export async function crearWishlist(w: NuevoWishlist): Promise<WishlistItem> {
  const { data, error } = await supabase
    .from('wishlist')
    .insert(w)
    .select()
    .single();
  if (error) throw error;
  return data as WishlistItem;
}

export async function eliminarWishlist(id: string): Promise<void> {
  const { error } = await supabase.from('wishlist').delete().eq('id', id);
  if (error) throw error;
}
