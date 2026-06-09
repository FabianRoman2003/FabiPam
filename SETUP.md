# FabiPam 💕 — Guía de arranque

App para **Fabián y Pamela**: sus restaurantes y comidas favoritas de Cochabamba,
con una ruleta **"¿Qué comemos hoy?"** para cuando no se deciden.

> 💸 **Todo es GRATIS y SIN TARJETA.** No usa Google ni ningún servicio de pago.

---

## Stack
- **React Native 0.85.3** (CLI) + TypeScript → genera un APK real.
- **Supabase** (base de datos, gratis sin tarjeta) — sin backend propio, sin login.
- **OpenStreetMap** (Nominatim + Overpass) para buscar lugares y listar restaurantes
  de Cochabamba. Sin API key, sin tarjeta.
- **Fotos**: las suben Fabi/Pame desde galería o cámara (se guardan en la base).

---

## Pasos para dejarla funcionando

### 1️⃣ Crear la base de datos en Supabase (5 min, gratis)
1. Entra a **https://supabase.com** → *Start your project* (puedes entrar con GitHub).
2. *New project*. Ponle nombre (ej. `fabipam`), una contraseña, y región
   **South America (São Paulo)** si aparece. Espera ~2 min a que se cree.
3. Menú izquierdo → **SQL Editor** → *New query* → pega TODO el archivo
   [`db/schema.sql`](db/schema.sql) → botón **Run**. Debe decir *Success*.

### 2️⃣ Copiar las 2 llaves
1. Menú izquierdo → **Project Settings** (engranaje) → **API**.
2. Copia **Project URL** y la llave **anon public**.
3. Pégalas en [`src/config/env.ts`](src/config/env.ts):
   ```ts
   export const SUPABASE_URL = 'https://xxxxx.supabase.co';
   export const SUPABASE_ANON_KEY = 'eyJhbGciOi...';
   ```
   > Eso es **todo** lo que tienes que configurar. No hay nada más.

### 3️⃣ Correr la app
Conecta tu celular por USB (con *Depuración USB* activada) o abre un emulador. Luego:
```bash
npm start          # arranca Metro (deja esta terminal abierta)
npm run android    # en OTRA terminal: compila e instala la app
```

---

## Generar el APK para compartir (GitHub Releases + Netlify)
```bash
cd android
./gradlew.bat assembleRelease
```
El APK queda en:
`android/app/build/outputs/apk/release/app-release.apk`

Luego: súbelo a **GitHub Releases** y enlázalo desde una página HTML en **Netlify**
con un botón de descarga. (Cuando llegues aquí, avísame y te armo la landing.)

---

## Las 5 pestañas
| Pestaña | Qué hace |
|---|---|
| 🎲 **Ruleta** | Sortea uno de sus favoritos. Con filtros (para quién, presupuesto). |
| ❤️ **Favoritos** | Sus restaurantes, con fotos, precio y platos favoritos adentro. |
| 🗺️ **Explorar** | Todos los restaurantes de Cochabamba (OpenStreetMap). Agréguenlos con un toque. |
| ⭐ **Wishlist** | Lugares por probar. |
| 📖 **Historial** | Dónde ya comieron. |

## Notas
- La app **abre aunque falten las llaves**; solo muestra un aviso amarillo y no trae
  datos hasta que las pongas.
- Las fotos se guardan **comprimidas** en la base (no hace falta configurar Storage).
- Si el build de Android falla con `async-storage`, NO subas esa librería de versión:
  debe quedar en **1.24.0**.
