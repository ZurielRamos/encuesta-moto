# Cuestionario SILLINES 2026

```bash
npm install
npm run dev
```

## Configuración (en el código)

- `src/lib/api.js` → `SHEETS_URL`: URL de la aplicación web de Apps Script donde se guardan las respuestas.
- `src/lib/api.js` → `STRICT_PLATE_CHECK`: `true` corta la encuesta si el mes de la tecnomecánica no coincide.

## Hoja de Google Sheets

El script está en `apps-script/Code.gs`. Se pega en **Extensiones → Apps Script** de la hoja y se implementa como aplicación web con acceso para *Cualquier persona*.

Cada encuesta agrega una fila en la hoja `Respuestas` y las columnas se crean solas. La columna `Estado` indica `completa` o `terminada`. Si cambias el script, crea una **nueva versión** de la implementación.

Como respaldo, cada respuesta queda también en `localStorage` (clave `sillines-2026`).
