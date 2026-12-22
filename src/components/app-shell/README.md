# app-shell — shell de los paneles internos

Menú lateral agrupado, barra superior flotante, encabezado de página, gráficas sin librería y el movimiento de los paneles. Hoy lo usa **Operaciones** (`kadesh/components/admin`). La idea es que el **panel de control de clientes** lo adopte después (ver "Siguiente paso").

El lenguaje viene del admin de ICARM (`icarm-web-morelia`, `src/app/(admin)/admin.css`), traducido a Tailwind y framer-motion y con **solo colores de Kadesh**: neutros cálidos y naranja como único acento. El morado es de Kadesh AI.

## Tokens (`src/app/globals.css`)

Las variables `--dash-*` viven en `:root` / `.dark`, no dentro del shell. Así las leen también los modales y menús en portal. Se usan como utilidades de Tailwind (`@theme inline`), sin repetir `dark:`:

| Utilidad | Uso |
|---|---|
| `bg-dash-canvas` | Fondo (la raíz `.kd-dash` ya lo pone, con brillos naranja en las esquinas) |
| `bg-dash-surface` / `-surface-2` / `-surface-3` | Tarjetas / pistas, celdas y filas / bordes de pista y hover |
| `text-dash-ink` / `-soft` / `-muted` / `-faint` | Texto principal → tenue (`muted` cumple AA en claro y oscuro) |
| `border-dash-line` / `-line-strong`, `divide-dash-line` | Bordes |
| `bg-dash-hover`, `bg-dash-glass` | Hover neutro, barra de vidrio |
| `bg-dash-ink text-dash-on-ink` | Elemento "en tinta": chip activo, página actual (negro en claro, blanco en oscuro) |
| `shadow-dash`, `shadow-dash-lift`, `shadow-dash-accent(-lift)` | Sombra de tarjeta, tarjeta levantada, brillo del botón primario |
| `dash-grad-accent` / `dash-grad-dark` / `dash-grad-tint` | Degradados: botón y barra pico / KPI oscuro / KPI durazno |
| `dash-hatch` | Rayas para lo que va a medias (periodo en curso) |
| `dash-shimmer`, `dash-enter` | Skeleton con brillo; entrada CSS escalonada con `style={{ "--i": n }}` |
| `font-dash` | Inter (variable). `.kd-dash` ya la pone; úsala en portales |

## Componentes

- **`AppShell`**: `brandTitle`, `brandSubtitle`, `groups` (`AppNavGroup[]`), `crumbs`, `actions` (lo que va en la barra antes de la campana), `showNotifications` y `children`.
  - `collapsibleStorageKey`: el menú se colapsa a iconos en escritorio y se recuerda (`useSidebarCollapsed`).
  - `navDataTour`: ancla de tutorial para todo el menú.
  - Cada `AppNavItem` acepta `dataTour`, `variant: "ai"` (degradado de Kadesh AI) y `extra` (etiqueta Beta, punto en vivo).
  - Escritorio (`lg`): grid `272px | contenido` con el menú fijo.
  - Móvil: el menú es un cajón. Se cierra con Escape, el ✕, el velo o al elegir una sección. Mientras está abierto, el resto queda inerte y sin scroll, y al cerrar el foco vuelve al botón.
  - Incluye "Saltar al contenido".
- **`AppSidebar`**: logo en cuadro con el degradado naranja (la K es blanca y llena su lienzo, por eso lleva aire alrededor), grupos con título. La opción activa es una píldora blanca que se desliza (`layoutId`), con el icono en naranja y un globo rojo para pendientes. Abajo va la tarjeta del usuario (Ir al sitio, Salir).
- **`AppTopBar`**: migas (en móvil solo la página actual), `actions`, campana (`NotificationBell variant="panel"`), tamaño de texto, tema y saludo con avatar.
- **`UserMenu`** (el avatar de la barra): Mi perfil, cambio entre **Panel de control** y **Operaciones** (esta última solo para admins de plataforma; la actual va marcada), Novedades, Ir al sitio y Cerrar sesión. Reemplaza el menú del avatar de la barra del sitio, que era el único camino a Operaciones.
- **`AppPageHeader`**: eyebrow, título, descripción y acciones. El `h1` lleva `data-app-title`; quien navega le pasa el foco al cambiar de vista.
- **`Reveal`**: fade-up al montar, con `index` para escalonar.
- **`AnimatedNumber`**: cifra que cuenta hacia arriba. El lector de pantalla recibe el valor final.
- **`DashAvatar`**: foto o iniciales sobre el degradado naranja.
- **Gráficas** (`charts.tsx`), hechas con divs y SVG porque el worker de Cloudflare tiene tope de 10 MB:
  - `Sparkline`: línea con área y trazo animado.
  - `ColumnBars`: barras tipo píldora. La del pico va en naranja con su cifra en una burbuja, la del periodo en curso rayada, y admite desglose apilado. Con más de 14 barras solo lleva las fechas de los extremos y repite los datos en una tabla oculta.
  - `HBarList`: ranking horizontal en naranja.
  - `flat` (opcional, en `ColumnBars` y `HBarList`): versión de marca v2 sin animación de entrada; en `ColumnBars` el pico va en naranja sólido y el periodo en curso rayado en gris. En `HBarList` los colores van por `barClass`. Lo usa Inicio; Operaciones sigue sin `flat` hasta migrar.

## Movimiento (`motion.ts`)

- Una sola curva: `DASH_EASE = [0.16, 0.84, 0.44, 1]`.
- Entradas: 0.55 s, `y: 10`, escalón de 50 ms con tope de 8.
- Indicadores: resorte (`indicatorTransition`). Menús: `popTransition`.
- Movimiento reducido: el shell usa `<MotionConfig reducedMotion="user">` y `globals.css` apaga las animaciones CSS dentro de `.kd-dash`.

## Quién lo usa

- **Operaciones** (`AdminDashboard`).
- **Panel de control de clientes** (`kadesh/components/panel/PanelShell`) y sus subrutas. Ver `src/components/panel/README.md`.

## Notas del panel de clientes

Ya montado (2026-11-03). Lo que se cuidó:

- `scripts/check-tours.mjs` lee `navItems` de `DashboardSidebar.tsx` (ruta y formato fijos).
- Los anclajes `data-tour="nav-*"` y `main-tab-*`, y los pasos `side: "right"`.
- El mapa de Extracción a pantalla completa (`ObtenerClientesSection.tsx`, alto calculado sobre el header actual).
- `PanelControlSkeleton` y `PanelMapSkeleton`.

## Brand v2 (2026-12-21)

El marco del panel pasa al sistema de marca v2 (DESIGN.md), con la maqueta aprobada en `.impeccable/mocks/panel-v2/`. Cambia el marco; cada sección del panel migra en su propio paso. Clientes ya migró (ver `profile/sales/README.md`).

- **Tokens:** los neutros de `--dash-*` son los mismos que `--k-*` (lienzo `#f6f5f3` / `#0e0e0e`, tinta `#141414` / `#f4f2ef`, tile `#efedea` / `#1f1f1f`). El lienzo ya no lleva brillos naranja (`--dash-canvas-glow: none`).
- **Menú lateral:** columna sobre el lienzo con línea a la derecha. La sección actual es una píldora de **tinta** (antes blanca con icono naranja): la misma regla que el menú del sitio. Logo en cuadro de tinta (la K se invierte en oscuro), «Kadesh» en Inter Tight y títulos de grupo en mono. El globo de pendientes va en naranja con texto tinta.
- **Pie del menú (`footer` / `sidebarFooter`):** el panel de clientes pone ahí los **créditos** (cifra grande y punto de color según lo que queda; enlaza a comprar). Sin `footer` (Operaciones) sigue la tarjeta de usuario. La cuenta (perfil, ir al sitio, salir) vive en el menú del avatar.
- **Barra superior:** franja de vidrio de lado a lado con línea abajo (antes flotaba redondeada). Botones redondos con borde sobre superficie; migas con `/`.
- **Créditos en teléfono:** sin menú fijo, la píldora de créditos sigue en la barra (`lg:hidden`). Las dos llevan `data-tour="panel-credits"`; el tour usa la visible (`OnboardingProvider`).
- **«Nuevo cliente» salió de la barra:** duplicaba «Agregar cliente» del encabezado de Clientes. Una sola acción principal por pantalla.
- **Avatar con iniciales:** en tinta, no en el degradado naranja (el naranja queda para la acción principal).
- **`AppPageHeader`:** título en Inter Tight 800 y eyebrow en mono.
- **Sin cambio de consultas:** los créditos usan el mismo `useRemainingCredits` que ya usaba la píldora; no se agregó ninguna petición. El selector de espacio de trabajo de la maqueta **no** se montó en el menú: haría una consulta `SaasWorkspaces` en cada carga del panel; queda en Espacios de trabajo hasta que se decida.

## Capa de color (2026-12-21)

Variante aprobada: `.impeccable/mocks/panel-v2/color.html`. Tabla de tonos en `DESIGN.md` → «Capa de color».

- **Los tintes son tokens.** `--tint-{blue,green,amber,red,gray,violet,teal,orange}` y `--tint-*-fg` en `globals.css` (claro y oscuro), como utilidades `bg-tint-*` / `text-tint-*-fg`. No hace falta `dark:` para ellos. No uses hex sueltos para estos colores.
- **Tono de sección = tono del menú.** `NAV_TONES` (`panel/DashboardSidebar.tsx`) es la fuente: Clientes azul, Cotizaciones ámbar, Proyectos violeta, Calendario rojo, WhatsApp verde, Analítica y Usuarios verde azulado, Referidos y Extracción naranja tenue, Inicio y Espacios gris. El cuadro junto al título de la vista (`ToneIcon size="page"`, 48 px; 40 px en teléfono) usa ese tono y el mismo ícono.
- **En el menú lateral solo el ícono lleva color** (cambio pedido el 2026-12-21): el cuadro del ícono es blanco en tema claro y negro en oscuro, con borde fino, y el ícono va en el tono de la sección (`TONE_TEXT_CLASS`). Con 15 fondos de color el menú se veía cargado; el tinte completo queda para el cuadro del título de cada vista. El ítem activo conserva su cuadro naranja.
- **Pipeline por familia.** `PIPELINE_STATUS_TONE` (`constants/constans.ts`, junto a `PIPELINE_STATUS_DOT_CLASS`): gris = detectado / seleccionado / descartado, azul = contactado / interesado / creando propuesta / propuesta enviada, ámbar = sin respuesta / seguimiento / negociación, verde = aceptada / ganado, rojo = rechazada / perdido. `PipelineStatusDot variant="pill"` es la píldora teñida con punto `currentColor`; el punto solo (`variant="dot"`, por defecto) queda para espacios estrechos. Sobre una superficie gris (columnas del tablero) usa `surface="muted"` para que la píldora gris no se pierda.
- **Naranja fuerte solo para la acción principal.** El naranja tenue (`tint-orange`) sí puede ir en cuadros de comisiones, créditos y referidos.
- **Piezas:** `ToneIcon` (`page` 48 px, `stat` 26 px junto a la etiqueta de una cifra, `card` 22 px antes del título mono de una tarjeta); `TONE_TILE_CLASS` (fondo + texto), `TONE_TEXT_CLASS` (cifras en el tono), `TONE_FILL_CLASS` (barras); `personTone(id)` da un tono estable por persona (violeta, verde azulado, ámbar, azul, verde, rojo; nunca naranja) y `DashAvatar tone="person" toneKey={id}` lo aplica a las iniciales.
- **Gráficas:** `ColumnBars` acepta `barClass` / `peakClass` (solo con `flat`); sin ellos se ve igual que antes. La barra pico va sólida y las demás en el mismo tono al 45 %; sin degradados.
- **Operaciones no cambia:** todo lo nuevo es opcional (`variant="pill"`, `tone="person"`, `barClass`, `PipelineBars variant="tinted"`); los valores por defecto siguen igual.
