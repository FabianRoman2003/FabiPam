# FabiPam 💕

App móvil personal de **Fabián y Pamela** para decidir *"¿qué comemos hoy?"* entre sus
restaurantes y platos favoritos de **Cochabamba, Bolivia**.

> Hecha con React Native. **100% gratis, sin tarjetas, sin servicios de pago.**

## ✨ Funciones
- 🎲 **Ruleta "¿Qué comemos hoy?"** — sortea un favorito, con filtros (para quién, presupuesto).
- ❤️ **Favoritos** — restaurantes curados con foto, precio ($/$$/$$$) y platos favoritos.
- 🗺️ **Explorar Cochabamba** — todos los restaurantes de la ciudad (OpenStreetMap, gratis).
- ⭐ **Wishlist** — lugares por probar.
- 📖 **Historial** — dónde ya comieron.

## 🛠️ Stack
- React Native 0.85 (CLI) + TypeScript
- Supabase (base de datos, gratis sin tarjeta)
- OpenStreetMap: Nominatim + Overpass (sin API key)
- Sin login · sin backend propio

## 🚀 Cómo arrancar
Ver la guía paso a paso en **[SETUP.md](SETUP.md)**.

Resumen rápido:
1. Crea un proyecto en [supabase.com](https://supabase.com) y corre [`db/schema.sql`](db/schema.sql).
2. Pega tus 2 llaves en [`src/config/env.ts`](src/config/env.ts).
3. `npm start` y `npm run android`.
