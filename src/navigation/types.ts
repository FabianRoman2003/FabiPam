// ============================================================
//  Tipos de navegación (compartidos entre pantallas)
// ============================================================

export type PrefillRestaurante = {
  nombre?: string;
  direccion?: string | null;
  lat?: number | null;
  lng?: number | null;
  osm_id?: string | null;
  tipo_comida?: string | null;
};

export type RootStackParamList = {
  Tabs: undefined;
  RestauranteDetail: { id: string };
  AgregarRestaurante: { prefill?: PrefillRestaurante } | undefined;
};

// Permite que useNavigation() quede tipado sin pasar genéricos en cada pantalla.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
