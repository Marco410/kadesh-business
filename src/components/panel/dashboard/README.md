# Dashboard de Inicio

`CompanyDashboard` es la tab `inicio` del panel.

## Acceso

- Entrar a Inicio exige `inicio.ver` cuando el usuario tiene lista de permisos (módulo `inicio` con `enforced: true`).
- Los **accesos rápidos**, el bloque **Requiere atención**, los “Ver todo” de cada sección y los enlaces a clientes/cotizaciones/proyectos solo aparecen si `canAccessNavTab` permite ese módulo. Sin permiso, el dato se muestra sin enlace.
- El enlace **Operaciones** al pie solo lo ve el rol `admin` de plataforma (`src/components/admin/README.md`).

Catálogo y fases: `src/components/profile/usuarios/README.md`.

## Digest de IA

El resumen diario de Kadesh AI (`DailyDigestCard`) **también** está en `/panel?tab=ai` (Dashboard, como `AiTodayCard`). No lo quites de Inicio al cambiar la pantalla de IA. Los dos comparten `useDailyDigest`; desde el rediseño v2 de Kadesh AI (2026-12-22) las dos pintan los pasos con la misma lista, `AiStepTimeline` (cuadro teñido por tipo de acción). `CompanyDashboard` le pasa `navCtx` para que cada paso enlace a la pantalla que lo resuelve (calendario, cotizaciones, clientes, extracción) solo si la persona tiene acceso.

Producto, copy y acceso de IA: `src/components/profile/ai/README.md`.

## Motion

Sin movimiento de entrada desde el rediseño v2 (ver abajo): ni cascadas, ni subida al entrar en viewport, ni barras que crecen. `motion.ts` solo conserva `barGrowDelay` para el aspecto de `PipelineBars` que usa Operaciones.

## Rediseño v2 (2026-12-21)

Inicio pasa al sistema de marca v2 (DESIGN.md) con el mismo lenguaje que Clientes y el detalle del cliente. Es solo presentación: **no cambió ninguna consulta**, variable, `take`, política de caché, agregación (`aggregate.ts`, `useCompanyDashboard.ts`), permiso, ruta, evento ni ancla del tutorial (Inicio no tiene anclas propias; `pnpm check:tours` pasa). Mismas peticiones al cargar: `CompanyDashboard`, `CompanyVendedoresWithStats`, `CompanyAiLiveStatus`, `DailyDigest` y `RemainingCredits`. Las clases compartidas viven en `dashboardStyles.ts` (extiende `clientesStyles.ts` y `detailLeadStyles.ts`).

- **Encabezado sin tarjeta.** La fecha va en la línea mono de arriba, «Hola, {nombre}.» en Inter Tight 800 a la escala del título de Clientes y debajo empresa · plan. Se quitó la tarjeta con el brillo naranja de la esquina: es el encabezado de la página y va sobre el lienzo. Los accesos rápidos siguen debajo (mismos enlaces y permisos) como píldoras con borde; el de Kadesh AI conserva su ícono en degradado.
- **Resumen del día (Kadesh AI).** Tarjeta de superficie con borde; la marca de IA (destellos en el degradado violeta→azul) va en un cuadro neutro, el título en Inter Tight y debajo «Kadesh AI · hora» en mono. Los 3 pasos son renglones con divisores: cuadro teñido del tipo de acción, número y tipo en mono, título, detalle desplegable y el enlace en tinta. Desde 2026-12-22 es la lista compartida `AiStepTimeline` (la misma de la tab de IA; mapa de tonos en `profile/ai/README.md`). «Configurar Kadesh AI» / «Probar conexión» van en texto violeta, no naranja (el naranja es de la acción principal). «Regenerar» es la píldora secundaria (en teléfono solo el ícono, con `aria-label`). Se conservan todos los estados: sin configurar, cargando, generando (`AiThinking`), error, vacío con «Generar…» (relleno de IA) y con pasos.
- **KPIs en una franja.** Las cinco cifras son una sola franja con divisores (como `StatsSection`): etiqueta mono, número grande en Inter Tight y, en «Nuevos este mes», el cambio contra el mes pasado (verde/rojo apagados). En teléfono va 2 + 1 + 2: «Pipeline abierto» ocupa todo el ancho porque una cifra en pesos no cabe en media columna. Las cuatro cifras secundarias (contactados, conversión, valor ganado, seguimientos vencidos) van en una banda con línea arriba, dentro de la misma franja.
- **Requiere atención.** Renglones con divisor, punto ámbar y flecha; todo el renglón es el enlace.
- **Gráficas.** Tarjetas de 20 px con borde y título mono. Pipeline comercial usa `PipelineBars variant="neutral"`: el punto de color por familia (`PipelineStatusDot`) junto a la etapa en tipo oración, barras neutras y la etapa con más clientes en naranja (antes, una barra de color distinto por etapa). Altas por semana usa `ColumnBars` con `flat`: la semana pico en naranja sólido (antes degradado) y la semana en curso rayada en gris. Categorías, ciudades, origen y los estados de cotizaciones y proyectos (`ShareBars`) van en barras neutras con la mayor en naranja (antes todas en degradado naranja). Las tablas ocultas para lectores de pantalla siguen.
- **Listas.** Agenda, clientes recientes, cotizaciones y proyectos son renglones con divisor. El estado ya no es un chip de color: es un punto (vencido rojo, hoy ámbar, próximo gris; etapa del pipeline con `PipelineStatusDot`; cotización y proyecto por familia) con el texto en gris. En cotizaciones el monto va en tinta y el estado en el punto (con `aria-label`/`title`, porque antes solo lo decía el color del chip).
- **Equipo comercial.** Encabezados en mono, divisores de la línea del tema. En teléfono la tabla se desplaza dentro de su tarjeta.
- **Créditos.** Cifra grande en Inter Tight y «Ver créditos» como píldora secundaria (antes botón naranja con degradado y sombra). La barra va en tinta suave; ámbar con menos de 20 y rojo con menos de 5, como antes.
- **Programa de referidos** (`home/ReferralLinkSection.tsx`, también en la tab Referidos): solo clases. Tarjeta de 20 px, ícono en cuadro neutro, título Inter Tight, etiquetas mono, campos con borde de tema y anillo de foco `#a8561f`. «Guardar» es la píldora naranja con texto tinta (es la única acción principal de la pantalla), «Cancelar» y «Editar» píldoras con borde, «Copiar» en tinta y el código en mono sobre tile.
- **Estados.** Esqueleto con tile y brillo neutro (`dash-shimmer`) en tarjetas de 20 px; error con «Reintentar» como píldora naranja; sin empresa: el mismo encabezado sobre el lienzo y `EmptyCompanySection`.
- **Fuera:** degradados (`dash-grad-*`, el brillo radial), `shadow-dash-accent`, naranja en enlaces y hovers, y todo el movimiento de entrada (framer-motion ya no se usa en Inicio).

### Capa de color (2026-12-21)

Cuadro gris con el ícono de Inicio junto al saludo (gris, nunca naranja). KPIs con cuadro teñido: Clientes azul, Nuevos este mes verde azulado, Pipeline abierto violeta, Cerrados ganados verde (cifra en verde), Tasa de cierre ámbar; en la banda secundaria, punto de color y cifra en verde (valor ganado) o rojo (vencidos, si hay). Requiere atención: cuadro rojo para vencidos y ámbar para sin vendedor y cotizaciones por vencer. Títulos de tarjeta con su cuadro. Pipeline comercial con `PipelineBars variant="tinted"` (píldora y barra por familia); altas por semana en verde azulado; categorías ámbar, ciudades verde azulado, origen azul; estados de cotizaciones y proyectos con su tono (`QUOTATION_TONE`, `PROJECT_TONE`), la mayor sólida. Agenda: chip Vencido rojo / Hoy ámbar / Próximo azul; cotizaciones y proyectos con chip de estado; iniciales del equipo por persona; créditos y referidos con cuadro naranja tenue. Solo presentación.
