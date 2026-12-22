# Novedades (changelog)

Página pública `/novedades`: historial de versiones de **Kadesh Negocios** (releases `saas` y `all`), con preguntas frecuentes para buscadores y motores de respuesta.

## Datos

- Una sola consulta desde el navegador, `SaasChangelogList` (`queries.ts`), con `take` paginado de 8 en 8 (`CHANGELOG_PAGE_SIZE`) y el conteo en el back (`systemReleasesCount`). "Cargar más" vuelve a pedir con un `take` mayor.
- Las notas son texto simple con párrafos, listas (`-`, `*`, `•`) y `**negritas**` (`ChangelogReleaseBody`). Notas de más de 480 caracteres se recortan con "Leer notas completas".
- Metadata y JSON-LD (incluido el `FAQPage`) viven en `novedades-seo.ts`; el FAQ visible usa `NOVEDADES_FAQ`, así que coincide palabra por palabra.

## Marca v2 (2026-12-21)

La página usa la marca v2 (`DESIGN.md`, `kadesh/components/brand`), igual que la home: `BrandScope` + `BrandNavigation`, tokens `k-*` y mono solo para datos.

- **Encabezado:** título grande sobre el lienzo con una palabra en serif (`Novedades`) y el párrafo. Se quitó el hero con degradado naranja y la etiqueta "Actualizaciones del producto" encima del título: era un kicker, que la marca no usa.
- **Lista de versiones:** una lista de lectura con divisores, sin tarjetas ni riel con degradado. Desde `md`, versión y fecha (en mono) a la izquierda y título y notas a la derecha (medida de ~68 caracteres); en teléfono van arriba. La versión más reciente lleva la ficha de versión en tinta y "Más reciente" en `accent-strong`.
- **Sin animaciones de entrada** (antes framer-motion en el encabezado y en cada versión).
- **FAQ:** `FaqAccordion` de la marca; las respuestas siguen en el HTML aunque estén cerradas.
- **Cierre:** franja `tile` con "Ir al panel de control" como la única acción de acento. "Cargar más versiones" es secundaria (`ghost`).
- **`ChangelogReleaseBody`** tiene `variant`: `dash` (por defecto, la vista previa del editor de versiones en Operaciones, que sigue en los tokens del panel) y `brand` (esta página).
