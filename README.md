# Cuestionario SILLINES 2026

```bash
npm install
npm run dev
```

## Guardar las respuestas en Google Sheets

1. Crea una hoja de cálculo en Drive.
2. Menú **Extensiones → Apps Script**. Pega el contenido de `apps-script/Code.gs` y guarda.
3. (Opcional, recomendado) **Configuración del proyecto → Propiedades del script → Añadir propiedad**: `TOKEN` con un valor secreto cualquiera.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: *Yo*. Quién tiene acceso: *Cualquier persona*. Copia la URL que termina en `/exec`.
5. Crea un archivo `.env` en la raíz del proyecto:

   ```
   VITE_SHEETS_URL=https://script.google.com/macros/s/XXXX/exec
   VITE_SHEETS_TOKEN=el-mismo-valor-del-paso-3
   ```
6. Reinicia `npm run dev` (o vuelve a compilar y desplegar). Las variables `VITE_` se incrustan al compilar.

Cada encuesta agrega una fila en la hoja `Respuestas`. Las columnas se crean solas en la primera respuesta. Si cambias el código del script, hay que crear una **nueva versión** de la implementación.

Se guarda una fila por cada encuesta completa y por cada una terminada antes de tiempo (columna `Estado`: `completa` o `terminada`).

Aunque el envío falle, cada respuesta queda también en `localStorage` (clave `sillines-2026`).
