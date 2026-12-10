# 100 Cristianos Dijeron — Windows

Proyecto de escritorio basado en los archivos originales de la V9 web.

## Compilar localmente
Requiere Node.js 22 y Windows:
1. Abrir una terminal en esta carpeta.
2. Ejecutar `npm install`.
3. Ejecutar `npm run dist`.
4. El instalador estará en `dist/`.

## Compilar desde GitHub
Subir todos los archivos y carpetas de este proyecto a la raíz de la rama `main`.
Después abrir **Actions** y ejecutar **Crear instalador Windows** (o hacer un push).
El `.exe` aparecerá como artefacto de la ejecución.

## Notas
- Los archivos originales de la V9 (`index.html`, `app.js`, `styles.css`, `projector.html`, `projector.js`, etc.) se conservan.
- Electron sirve los archivos desde localhost para que la sincronización BroadcastChannel funcione entre las ventanas del juego y del proyector.
- La generación del instalador se configura para Windows x64.
