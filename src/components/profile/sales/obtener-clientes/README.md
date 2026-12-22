# Obtener clientes

Pantalla de extracción por mapa: el usuario elige un punto, un radio y un giro, y se le asignan leads a su empresa. Vive en `/panel/clientes/obtener-clientes` y también embebe en el panel (`?tab=extraccion`). Solo admin de empresa; el vendedor ve `RoleAccessDeniedSection`.

## Cómo se presenta

El mapa ocupa solo el alto que queda debajo del menú y de las pestañas, para que el panel de categorías entre completo en la pantalla. Una sola isla de búsqueda arriba, **todo en una fila** en desktop: fuente (Google Maps / INEGI), tipo (categoría / libre), query, radio, filtros (solo Google) y el CTA **Buscar leads**. El naranja sólido es solo el CTA; la selección de fuente y tipo va en tinta (ver «Rediseño v2»). El aviso de resultado (vacío o leads nuevos + **Ver en Clientes**) va **a la izquierda, debajo de la isla**, para no recortarse con el zoom, los FABs, el chat ni el panel de categorías.

Vacío: tarjeta de panel (superficie del tema, cuadro ámbar), nunca púrpura de Kadesh AI. Acciones de recuperación reales: ampliar radio, quitar filtros, y copy para cambiar de giro o de punto.

Éxito: recuento + **Ver en Clientes**. El recuento es lo que quedó en la lista de la empresa (`syncedLeadsCount`), el mismo número del aviso de arriba: incluye los negocios nuevos y los que Kadesh ya tenía de otras búsquedas. Si hubo de los dos, el renglón dice “N nuevos · M ya estaban en Kadesh”. No mostrar “0 ya estaban” ni “0 omitidos”: esos renglones solo aparecen si el número es mayor a cero. Escape cierra filtros o el panel de resultado.

El toggle de fuente lleva isotipos: pin de Google Maps y marca INEGI (azul institucional `#003057` / cian). El motion es de producto (Corporate): 280ms, `cubic-bezier(0.2, 0, 0, 1)`, respeta `prefers-reduced-motion`. El momento principal es el panel de resultado deslizándose desde la izquierda; el resto es feedback (pastilla del toggle, CTA, FABs). Mientras **Buscar leads** está en curso, el pin palpita y del centro salen anillos hasta el borde del radio: el círculo punteado avanza y su relleno respira. Con movimiento reducido el mapa se queda quieto.

Herramientas del mapa a la derecha: mi ubicación y **CDMX**. La primera vez abre en Ciudad de México. Si el usuario mueve el mapa, hace zoom o cambia el punto, esa vista queda en este navegador y la siguiente entrada abre ahí. En INEGI, el hint bajo la isla dice que el radio es 2 o 5 km y que no hay calificación ni reseñas.

Los clientes ya obtenidos de la empresa se dibujan como puntos chicos, detrás del pin y del radio de búsqueda. El clic en el mapa sigue moviendo el centro: los puntos no capturan el clic. El color es el de la categoría y no cambia si esa categoría crece: sale del nombre, no del volumen. Es el mismo puntito en el mapa, en el panel de la izquierda y en las tarjetas de abajo. “Sin categoría” es gris. A la izquierda, abajo, un panel lista cada categoría con su color, cuántos clientes tiene y un switch. Encendido, se ve en el mapa; apagado, se quita. La flecha de la cabecera pliega la lista; otra vez la abre. Plegado sigue el conteo de cuántas hay en el mapa. El riel del switch usa el color de esa categoría. Por defecto todas están encendidas. **Quitar todos** las apaga y **Ver todos** las enciende; el que no aplica queda atenuado. Apagar una categoría no cambia su número ni el conteo de las tarjetas.

Al abrir, el mapa no se muestra hasta que las calles ya están pintadas. Mientras tanto hay un velo con el pin y el radio de búsqueda, no el fondo gris con los puntos ya puestos. Cuando el mapa aparece, el pin cae a su lugar y los puntos entran desde el centro, primero los más cercanos. Si una búsqueda trae clientes nuevos, se pintan desde el centro de búsqueda hacia afuera, no todos a la vez; los que ya estaban no se vuelven a animar. Ocultar o volver a mostrar una categoría no repite esa entrada: solo cambia qué puntos se ven. Si las calles tardan demasiado, el velo se quita igual para no dejar la pantalla bloqueada. A los 5 segundos, si sigue ahí, aparece **Recargar**: vuelve a cargar la página.

## Rediseño v2 (2026-12-21)

Extracción B2B (`/panel` sin `tab`) pasa al sistema de marca v2 (DESIGN.md) con la capa de color, como Clientes, el detalle del cliente e Inicio. Es solo presentación: **no cambió ninguna consulta, mutación, variable, `take`** (sigue el `take: 10000` de `useCompanyLeadLocations`, anotado como punto caliente en CLAUDE.md), ni la lógica de créditos, búsqueda o sincronización, ni la configuración del mapa (Leaflet + MapLibre, estilo de calles, encuadre, `useFitLeadMapStage`), permisos, rutas, eventos ni el ancla `extraccion-buscar-leads` (`pnpm check:tours` pasa). Mismas peticiones al cargar y al buscar. El nombre de la empresa del encabezado llega como prop desde `ObtenerClientesPageContent`, que ya lo tenía (`UserCompanyCategories`); no se agregó ninguna consulta.

- **Encabezado** (solo dentro del shell del panel): cuadro naranja tenue con el ícono del rayo (el tono de Extracción en el menú), «Extracción B2B» en Inter Tight 800 a la escala de Clientes y debajo, en mono, empresa · N clientes obtenidos. Sin degradados. La ruta suelta `/panel/clientes/obtener-clientes` (v1, con `Navigation`) no lleva encabezado.
- **Mapa en tarjeta.** El mapa va en una tarjeta de 20 px con borde, debajo del encabezado (antes, de orilla a orilla en el teléfono y tarjeta de 24 px solo en escritorio). El hook sigue fijando la altura del escenario a lo que queda de la ventana; el escenario tiene relleno abajo para que la tarjeta no toque la orilla. En el teléfono el escenario guarda al menos 44rem: con el encabezado y la isla apilada, el mapa quedaba muy corto, así que la página baja un poco. Fondo del escenario y del velo de carga en `dash-surface-2` (antes azul grisáceo fijo); los anillos del velo en la línea del tema (antes naranja). El pin y el círculo de radio **siguen naranja**: son el punto de búsqueda en el mapa, no un botón.
- **Isla de búsqueda.** Superficie con borde y sombra suave. Fuente y tipo son segmentados en píldora con la opción elegida **en tinta** (antes naranja tenue). Cada fuente lleva su isotipo dentro de un círculo teñido: Google Maps azul, INEGI verde azulado, igual que el chip de fuente en Clientes. La búsqueda es un campo en píldora con borde y lupa; la lista de categorías del `Autocomplete` se reviste por `dropdownClassName` (prop que ya existía; el componente compartido no cambió). El radio es una píldora con borde y flecha. Filtros: botón redondo con borde, en tinta cuando hay filtros activos (antes un punto naranja). En escritorio ancho todo va en una fila; abajo de `xl` se parte en dos y en el teléfono se apila.
- **Buscar leads** es la única acción principal: píldora naranja `#f7945e` con texto tinta y círculo tinta con el radar (gira mientras busca). Antes, botón con degradado y texto blanco.
- **Filtros de calificación:** tarjeta de 20 px con título mono y cuadro ámbar de estrella; estrellas elegidas en ámbar (calificación), cifra «4+» en ámbar, campo de reseñas con el campo estándar.
- **Herramientas del mapa:** acercar/alejar en una sola píldora con divisor; mi ubicación y CDMX como círculos de superficie con borde y sombra suave (CDMX en mono). Sin naranja en hover.
- **Aviso bajo la isla:** chip de superficie con borde (antes texto suelto sobre el mapa).
- **Aviso de resultado.** Ahora va a la izquierda **justo debajo de la isla** (antes centrado en vertical): con el encabezado el mapa es más bajo y el aviso tapaba el panel de categorías. Tarjeta de 20 px; cuadro verde con la palomita si se agregaron leads, ámbar con el pin si no hubo nuevos. Debajo del título, el desglose va en chips: «N nuevos» verde azulado, «N ya estaban en Kadesh» gris, «N omitidos por rating» ámbar (mismo texto y mismas reglas de cuándo aparece; el renglón completo sigue para lectores de pantalla). «Ver en Clientes», «Ampliar a N km» y «Quitar filtros» son píldoras secundarias con borde: «Buscar leads» sigue visible arriba y nunca hay dos naranjas fuertes a la vez. «Recargar» del velo también es secundaria por lo mismo.
- **Panel de categorías** (`LeadMapCategoryPanel`) y leyenda (`LeadMapCategoryLegend`, hoy sin uso): tarjetas de superficie con título mono, conteos en mono. Los colores de categoría salen de `leadCategoryColors.ts` y **no cambiaron**: el punto, el riel del switch y la barra significan la categoría.
- **Resumen debajo del mapa** (`LeadsStatsCards`): una sola franja con borde (como `StatsSection`) con cuadros teñidos: Total de clientes obtenidos azul, Categorías ámbar y, tras buscar, Última búsqueda verde azulado (cifra de nuevos y debajo «nuevos · N ya estaban en Kadesh · N omitidos por rating»). Ese renglón antes iba suelto bajo el mapa y repetía «N nuevos» dos veces. En el teléfono, dos celdas por fila y la tercera a lo ancho. «Clientes por categoría» pasa de una cuadrícula de tarjetas iguales a una tarjeta con renglones: punto, nombre, % en mono, cifra en Inter Tight y una barra en el color de la categoría.
- **Esqueleto** (`panel/PanelMapSkeleton.tsx`): las mismas formas nuevas (encabezado, tarjeta, isla en píldoras, herramientas, panel) con el brillo neutro `dash-shimmer`; sin naranja ni degradado radial.
- **Mapa (CSS en `globals.css`):** se quitó el velo naranja de la parte baja del mapa y los enlaces de atribución pasan de naranja a tinta. Los filtros de color de las calles no cambiaron.
- **Fuera:** `dash-grad-accent`, `shadow-dash-accent`, `orange-50/500/600` en selección, hovers y foco (el foco usa el anillo de marca `#a8561f`), y `whileHover`/`whileTap` en botones (la píldora de acento ya tiene su propio `active:scale`).

## Fuente (toggle)

Default: **Google Maps**. El otro modo es **INEGI**. Misma barra (categoría o búsqueda libre, radio, Buscar leads) y la misma bolsa de créditos.

- **Google Maps** → `syncLeadsFront`. Radio 2–50 km. Filtros de calificación y reseñas. Dropdown: `GOOGLE_PLACE_CATEGORIES`.
- **INEGI** → `syncLeadsFromInegi`. Radio solo 2 y 5 km. Sin rating ni reseñas. Dropdown: `INEGI_DENUE_CATEGORIES`. Cada opción tiene `id` único (el Autocomplete no admite ids repetidos) y `value` ASCII sin acentos: varios labels pueden compartir keyword porque apuntan a la misma clase SCIAN (p. ej. Pediatras / Ginecólogos → `especializada`; Negocios locales / Otra → `todos`). Al API se manda el `value`, nunca el `id` ni el código SCIAN. Al cambiar de fuente se limpia la categoría. Búsqueda libre en INEGI también se manda sin acentos (`toInegiDenueKeyword`) para no romper la API. En copy: **INEGI**, nunca DENUE, SCIAN ni el nombre de la API.

Catálogos: Google vive en `src/constants/constans.ts`. INEGI en `src/constants/inegiDenueCategories.ts`, alineado con kadesh-back `utils/constants/inegiDenueCategories.ts`. Si cambia uno, actualiza el otro.

Si `success === false`, el toast muestra el `message` del backend tal cual (sesión, empresa, suscripción, trial, cupo, token). No traducir.

Tras un sync con leads nuevos: se refresca la cuota (`syncedCount` / `leadLimit`, vía `onLeadsSyncSuccess`) y las tarjetas de estadísticas. Los leads INEGI llegan con `source: "INEGI"` (exacto) en pipeline Detectado. Un mismo negocio puede existir como Google y como INEGI; no se deduplican entre fuentes.

## Qué no hace esta pantalla

No hay loop de `promoteInegiEstablishmentToLead`. No llama `syncEstablishmentsFromInegi` (eso es catálogo, no cobra). No manda CSV ni tokens INEGI. En copy: **INEGI**, nunca “INEGI DENUE”, tokens, SCIAN ni el nombre de la API.

## Lista de clientes

En Clientes hay un filtro **Fuente** (`Google Maps` | `INEGI`) alineado con `TechBusinessLead.source`. Al agregar un lead a mano, INEGI también está en el select de fuente. En la ficha, INEGI no muestra **Info de Google**: muestra **Registro INEGI** (razón social, actividad, empleados, dirección, mapa). Rating y reseñas solo en fuente Google Maps.

## Decisiones

### 2026-10-10 — El panel cuenta lo agregado, no solo lo creado

El aviso de arriba usaba `syncedLeadsCount` y el panel de la izquierda `created`. Cuando la búsqueda traía negocios que Kadesh ya tenía (de otra empresa), `created` era 0. El aviso decía “60 agregados” y el panel “No hay leads nuevos”, sin **Ver en Clientes**. Ahora el panel usa el mismo número que el aviso.
