# NEON FORGE · Arquitectura 0.2

## Decisiones
SPA local con SolidJS 1.x, TypeScript estricto y Vite. No SSR, router ni servidor de datos: el juego tiene una única pantalla. SolidJS actualiza enlaces reactivos en lugar de reconstruir manualmente el DOM. El CSS y los catálogos se mantienen desde la versión 0.1. El directorio legacy conserva el juego anterior.

## Estructura
- src/main.tsx: punto de entrada, montaje y CSS global.
- src/app/App.tsx: raíz de aplicación.
- src/features/game: estado de dominio, reloj, coordinación y composición de pantalla.
- src/features/core: núcleo, partículas, audio.
- src/features/resources: resumen de energía, producción y multiplicadores.
- src/features/shop: catálogos, economía, máquinas, mejoras y modos de compra.
- src/features/milestones: objetivos y progreso.
- src/features/prestige: renacimiento y estrellas.
- src/features/persistence: validación, guardado, carga, importación y exportación.
- src/shared/components: Panel, Header, Footer, Navigation, Toast.
- src/shared/utils y styles: formato numérico y estilos comunes.
- tests: pruebas unitarias de servicios y reglas de dominio.

Cada feature tiene types.ts, services/, components/ y un componente raíz. game/types.ts define el contrato de estado compartido; los servicios puros no importan componentes ni SolidJS. El controlador orquesta cambios, y los componentes reciben datos y callbacks. shared no importa features. Evitar acceder al DOM para actualizar datos; solo se permiten refs locales para interacción física, por ejemplo partículas e input de archivo.

## Flujo de datos
Interacción → controlador → servicio puro → nuevo GameState → señales/memos → JSX. El estado se guarda con la clave neon-forge-save-v1. El reloj calcula tiempo transcurrido usando last; en pestaña oculta no sobrescribe el instante de salida y al volver liquida hasta 8 horas. Compra MAX suma los costes enteros exactos.

## Compatibilidad y dependencias
Versiones exactas seleccionadas (no rangos flotantes): solid-js 1.9.21, vite-plugin-solid 2.11.14, vite 8.1.5, typescript 5.9.3, pnpm 10.28.2. Metadatos de estas versiones verificados en registry.npmjs.org. El plugin declara Solid ^1.7.2 y Vite ^8.0.0 entre sus peers; Vite requiere Node ^20.19.0 o >=22.12.0. TypeScript requiere Node >=14.17; pnpm >=18.12. Se elige Node 24 LTS como línea de ejecución del proyecto. Se conserva Solid 1.x para usar su API conocida; no combinar con el renderer/plugin de Solid 2.x.
Referencias: https://registry.npmjs.org/vite-plugin-solid/2.11.14 ; https://registry.npmjs.org/vite/8.1.5 ; https://pnpm.io/10.x/settings ; https://v1.solidjs.com/

pnpm: peers y engines estrictos, edad mínima 1440 minutos para nuevas resoluciones, scripts de compilación restringidos a esbuild; revisar otros scripts antes de autorizarlos. No equivale a garantía de seguridad. Tras instalar, ejecutar auditoría y conservar pnpm-lock.yaml; usar instalación congelada en CI.

## Ejecución y verificación
Node y pnpm no estaban disponibles en el entorno de VS Code. No se instalaron sin autorización. Se ejecutaron las 8 pruebas de dominio con Node 24.22.3 integrado en VS Code (8/8 correctas). Pendientes: instalación, generación del lockfile, pnpm typecheck, pnpm test con el runtime definitivo, pnpm build, pnpm audit y validación visual y de navegador. La compatibilidad declarada no equivale a una compilación validada.
Una vez autorizada la instalación:
    pnpm install
    pnpm typecheck
    pnpm test
    pnpm build
    pnpm audit
    pnpm dev
Abrir la URL local que imprime Vite. Para producción, servir dist mediante HTTP; no abrir el HTML fuente mediante file://.

## Migración de partidas
La estructura de guardado y su clave se mantienen. El almacenamiento del navegador está aislado por origen; file:// y localhost no comparten necesariamente datos. Exportar el JSON desde la página antigua e importar con la flecha ↑ de la nueva. Si la partida antigua sigue en la URL file:// original, el HTML de entrada incorpora un botón de rescate que permite exportarla al abrirlo directamente. No borrar datos del navegador antes de confirmar la importación.

## Añadir una feature
1. Definir tipos y reglas de dominio.
2. Implementar servicios puros y pruebas de límites.
3. Crear componentes pequeños y raíz de feature; no duplicar componentes comunes.
4. Integrar datos y callbacks en Game.tsx/controller.ts.
5. Verificar tipos, pruebas, build y comportamiento móvil.
6. Si cambia el guardado, añadir migración y pruebas de datos anteriores.

## Supervivencia (0.3)
La feature survival es la entrada principal. El motor es modular y la arena Canvas se monta mediante un adaptador SolidJS; la edición standalone se genera de las mismas fuentes con scripts/build-standalone.mjs. Ver README-SURVIVORS.md. Las features del clicker se conservan.
