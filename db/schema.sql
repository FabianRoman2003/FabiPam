-- ============================================================
--  FabiPam — Esquema de base de datos (Supabase / PostgreSQL)
--  Pega TODO esto en:  Supabase -> SQL Editor -> New query -> RUN
--  (Es gratis y sin tarjeta. NO usa Google ni nada de pago.)
-- ============================================================

-- 1) RESTAURANTES FAVORITOS  (los curan Fabi y Pame)
create table if not exists restaurantes (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null,
  tipo_comida   text,                          -- pizza, pollo, sushi... (lo ponen ellos)
  direccion     text,
  lat           double precision,
  lng           double precision,
  rango_precio  int check (rango_precio between 1 and 3),  -- 1=$ 2=$$ 3=$$$
  foto_url      text,                          -- foto que suben ellos (base64)
  notas         text,
  le_gusta_fabi boolean not null default false,
  le_gusta_pame boolean not null default false,
  osm_id        text,                          -- id de OpenStreetMap (si vino de ahí)
  creado_en     timestamptz not null default now()
);

-- 2) PLATOS FAVORITOS  (2-3 por restaurante)
create table if not exists platos_favoritos (
  id             uuid primary key default gen_random_uuid(),
  restaurante_id uuid not null references restaurantes(id) on delete cascade,
  nombre         text not null,
  descripcion    text,
  precio         numeric,                       -- en Bs
  foto_url       text,                          -- foto del plato (opcional, base64)
  le_gusta_fabi  boolean not null default false,
  le_gusta_pame  boolean not null default false,
  creado_en      timestamptz not null default now()
);

-- 3) WISHLIST  (lugares por probar)
create table if not exists wishlist (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null,
  direccion  text,
  nota       text,
  foto_url   text,
  osm_id     text,
  creado_en  timestamptz not null default now()
);

-- 4) HISTORIAL  (dónde ya comieron)
create table if not exists historial (
  id                 uuid primary key default gen_random_uuid(),
  restaurante_id     uuid references restaurantes(id) on delete set null,
  nombre_restaurante text not null,
  comido_en          date not null default current_date,
  quien              text not null default 'ambos',   -- 'fabi' | 'pame' | 'ambos'
  nota               text,
  creado_en          timestamptz not null default now()
);

-- Índice para cargar rápido los platos de un restaurante
create index if not exists idx_platos_restaurante on platos_favoritos(restaurante_id);

-- ============================================================
--  Permisos (RLS abierto: es una app privada solo para ustedes 2,
--  sin login. Se puede endurecer más adelante si quieren.)
-- ============================================================
alter table restaurantes      enable row level security;
alter table platos_favoritos  enable row level security;
alter table wishlist          enable row level security;
alter table historial         enable row level security;

-- Nota: "drop policy if exists" permite volver a correr este archivo sin error.
drop policy if exists "fabipam abierto" on restaurantes;
drop policy if exists "fabipam abierto" on platos_favoritos;
drop policy if exists "fabipam abierto" on wishlist;
drop policy if exists "fabipam abierto" on historial;

create policy "fabipam abierto" on restaurantes     for all to anon, authenticated using (true) with check (true);
create policy "fabipam abierto" on platos_favoritos for all to anon, authenticated using (true) with check (true);
create policy "fabipam abierto" on wishlist         for all to anon, authenticated using (true) with check (true);
create policy "fabipam abierto" on historial        for all to anon, authenticated using (true) with check (true);
