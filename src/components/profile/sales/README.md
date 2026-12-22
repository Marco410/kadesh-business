# Clientes (CRM)

Lista principal del panel (`?tab=clientes`). Es la vista de trabajo: ver, filtrar, paginar, exportar y asignar leads. No es una ruta nueva.

## Cómo se presenta

De arriba a abajo (rediseño v2, ver la sección de abajo):

1. **Encabezado.** Título `Clientes` grande y debajo, en mono, `EMPRESA · N CLIENTES`. A la derecha: **Exportar** (píldora con borde) y **Agregar cliente** (píldora naranja, la única acción principal).
2. **Resumen.** Las cuatro cifras (contactados, clientes ganados, mis comisiones, comisiones sin cierre) en una sola franja.
3. **Barra de filtros.** Buscar por nombre y píldoras: Vendedor (si el plan y el rol lo permiten), Categoría, Fuente y Ubicación (ciudad, estado y país juntos). Al final, Lista / Tablero.
4. **Pipeline.** Una fila de chips que se desliza; el elegido va en tinta.
5. **Barra de selección** (solo con clientes marcados) y **la lista o el tablero**, con la paginación al pie.

**Asignar a un vendedor** es una acción, no un filtro. Los checkboxes salen si el plan y el rol lo permiten; al marcar uno aparece la barra de tinta para elegir vendedor (buscable) y confirmar. El filtro por vendedor no asigna a nadie.

Encima de los registros hay **Lista** y **Tablero** (`?vista=tablero`). El tablero reparte la página actual en columnas por estado del pipeline: mismos filtros, mismo `page` y mismo `limit` que la lista. Arrastrar una tarjeta (el asa de la izquierda; en teclado, flechas izquierda/derecha) guarda ese estado. Cada columna se oculta con el botón de su encabezado y queda una franja con el nombre y el conteo; esa preferencia se guarda en el navegador. Soltar una tarjeta en una columna oculta la vuelve a abrir. La paginación (`1–10 de 606`, tamaño de página y números) es la misma en las dos vistas.

En la columna **Teléfono**, el número abre la llamada. Al lado hay un botón redondo que copia ese número al portapapeles; el icono pasa a palomita un momento. Ese clic no abre la ficha. El mismo botón está en el detalle del cliente.

Sin animaciones de entrada: la vista aparece de una vez (DESIGN.md: nada de movimiento decorativo en el panel). Solo se animan los popovers al abrir (`clientes-pop-in`, apagado con `prefers-reduced-motion`).

Vacío: invita a cambiar filtros o ir a Extracción B2B. Carga inicial: esqueleto de filas. Cambio de página: se mantiene la tabla anterior con velo, no un vacío intermitente.

## Paginación

Default **25** por página (10 / 25 / 50). `limit` y `page` viven en la URL; `limit` no se escribe si es 25. La nav es compacta (`1 … 4 5 6 … 12`), no un `<select>` con todas las páginas. Se precargan la página siguiente y la anterior. En la caché de Apollo, cada combinación de filtros + página es una entrada aparte (`skip`/`take` en `keyArgs`); si no, cambiar de página pisaba la lista anterior.

## Copy

- **Asignar a un vendedor** vs **Filtrar por vendedor**: no se mezclan.
- No mencionar GraphQL, Apollo, pipeline interno ni “leads” en el título de página: en UI decimos **clientes**. Los toasts de asignación pueden seguir diciendo leads si ya están así en el producto.
- **INEGI** y **Google Maps** como fuente, igual que en Obtener clientes.

## Acceso

El menú exige `clientes.ver` (o rol vendedor si el usuario no tiene lista de permisos). Ver toda la bolsa de la compañía: `clientes.ver_empresa` (antes: admin empresa / usuario empresa). Editar ficha: `clientes.editar`. Asignar: `clientes.asignar` + plan `assign_sales_person`. Exportar y agregar: `clientes.exportar` / `clientes.crear` más el plan. **Agregar cliente** abre un wizard de 3 pasos en `/panel/clientes/lead/agregar` (ver `lead/README.md`).

**Un solo pipeline por empresa (2026-10-12):** cada lead tiene **un** estatus por empresa y todo el equipo lo comparte; si un vendedor lo mueve, el admin y los demás ven la misma etapa. Antes había un estatus por vendedor y nadie se enteraba de los cambios de los otros. La query pide `status(where: { saasCompany })` y se toma el primero (`helpers/company-lead-status.ts`). El filtro de pipeline, el conteo y la paginación van en el servidor. Mover en el tablero o en la ficha actualiza esa fila o la crea si falta; nunca escribe `salesPerson` en el estatus. **Asignar** solo conecta al vendedor con el lead y crea el estatus en Detectado si el lead aún no tenía uno, sin tocar una etapa existente. En el export se quitó la columna "Pipeline aplicado por"; quién movió qué queda en la actividad.

**Filtro por vendedor:** coincide con la columna **Asignado a** (relación del lead). El estatus ya no tiene vendedor. “Sin asignar” = sin vendedor de la empresa en esa relación; un vendedor concreto = solo leads donde aparece en Asignado a.

**Categoría / ubicación:** la categoría del filtro abarca Google e INEGI con la misma etiqueta (p. ej. Médicos → `médicos` y `medicina`). Empresa, ciudad, estado y país se filtran en cliente sin acentos (`México` = `mexico`), porque el API no hace unaccent.

**Vendedores** (`?tab=vendedores`): ver `vendedores.ver` (legado: admin empresa). Altas: `vendedores.crear`. Editar / reasignar en el modal: `vendedores.editar` + `clientes.asignar`. Detalle del modal (pestañas, resumen): `vendedores/README.md`.

**Archivos / Calendario / Espacios**: `archivos.*`, `calendario.*`, `espacios.*` en el catálogo. Miembros del espacio (modal): `workspaces/members/README.md`. Catálogo completo: `usuarios/README.md`.

## Rediseño v2 de Clientes (2026-12-21)

La vista pasa al sistema de marca v2 (DESIGN.md) con la maqueta aprobada en `.impeccable/mocks/panel-v2/`. Es solo presentación: **no cambió ninguna consulta**, variable, permiso, plan, ruta, evento ni ancla del tutorial.

- **Encabezado.** Título en Inter Tight 800; el recuento ya no va en naranja, va en la línea mono con la empresa. «Agregar cliente» es la píldora partida naranja con el círculo de tinta y el `+` (antes era un botón verde); «Exportar» es la píldora secundaria con borde.
- **Resumen arriba.** `StatsSection` subió de debajo de la tabla a debajo del encabezado y pasó de cuatro tarjetas a una franja dividida (2×2 en teléfono, 4 en fila desde `md`). Subió porque son el contexto de la lista: antes quedaban debajo de la paginación y casi nadie las veía. Mismas cuatro consultas de siempre (siguen en la lista de pendientes de carga del CLAUDE.md). Bajo las comisiones va el porcentaje del vendedor (`salesComission`, dato que ya se tenía); la definición de cada cifra sigue en su ícono de información.
- **Filtros en una línea.** La tarjeta «Filtrar lista» se cambió por la búsqueda en píldora y una píldora por filtro (`FilterPill`) que abre un popover con el mismo control de antes (mismos callbacks e ids). Ciudad, estado y país van juntos en «Ubicación». Con valor, la píldora se pone en tinta con el valor y una ✕ para quitarlo. Se cierra con Escape (el foco vuelve a la píldora) o con clic fuera. En teléfono las píldoras sin valor se juntan en «Filtros», que abre una hoja desde abajo con todo; las que tienen valor se quedan visibles. «Limpiar filtros» sigue apareciendo cuando hay algo activo. La clase `clientes-band` queda en la barra de filtros porque es el ancla del paso «Filtra tu lista» del tutorial (antes la tomaba el encabezado, que era la primera banda).
- **Pipeline con punto de color.** Chips neutros con un punto; el elegido en tinta. Las etiquetas van en tipo oración (`Sin respuesta`, no `Sin Respuesta`); el valor guardado no cambia. El mismo punto sale en la columna Pipeline, en la lista de teléfono y en los encabezados del tablero. Colores por familia (`PIPELINE_STATUS_DOT_CLASS` en `constants/constans.ts`; los mapas viejos siguen porque los usan otras pantallas):
  - **Gris:** detectado, seleccionado, descartado (nuevo o descartado).
  - **Azul:** contactado, interesado, creando proyecto propuesta, propuesta enviada (en curso).
  - **Ámbar:** sin respuesta, seguimiento, en negociación (esperando al cliente).
  - **Verde:** propuesta aceptada, cerrado ganado.
  - **Rojo:** propuesta rechazada, cerrado perdido.
- **Barra de asignar contextual.** Antes era una tarjeta fija que ocupaba lugar aunque no hubiera nada marcado. Ahora `AssignLeadsBar` solo existe con al menos un cliente marcado: barra de tinta con «N seleccionados», «Asignar a…», «Asignar» en naranja y ✕ para quitar la selección. La lógica, las props y la condición `canAssign` son las mismas; los checkboxes son la entrada.
- **Tabla.** Tarjeta de 20 px, encabezados en mono, filas sin saltos de línea (el nombre se corta con `title`). Columnas: Empresa (con la categoría debajo), Pipeline, Teléfono (mono, copiar y WhatsApp en círculos de 28 px), Ubicación («Ciudad · País» con el estado debajo), Oportunidad, Rating, Fuente y Asignado (iniciales + nombre, o «Sin asignar»). Ninguna columna se quitó: se muestran según el ancho (Asignado de 900 px y desde `xl`, Ubicación desde `xl`, Fuente desde 1440 px, Oportunidad y Rating desde 1500 px) y en el detalle está todo. Debajo de 700 px cada cliente es un renglón compacto (casilla, nombre, punto y estado, categoría, teléfono y los dos íconos). La fila marcada lleva un tinte naranja tenue. Checkbox propio (`LeadCheckbox`) sobre el input nativo, en tinta al marcar.
- **Paginación** al pie de la tarjeta: `1–6 de 58`, botones redondos de 34 px y la página actual en tinta.
- **Tablero.** Mismo arrastre y mismos handlers; columnas sobre `tile` con el punto, el nombre y el conteo que ya se calculaba; tarjetas blancas con borde.
- **Sin GSAP.** Se quitó la cascada de entrada de las bandas (y su import) y la entrada de filas: el panel no lleva movimiento decorativo.

### Capa de color (2026-12-21)

Cuadro azul con el ícono del menú junto a «Clientes»; cuadros teñidos en la franja de cifras (Contactados azul, Clientes ganados verde con la cifra en verde, Mis comisiones naranja tenue, Comisiones sin cierre ámbar); estatus del pipeline como píldora teñida por familia en la tabla, la lista y los encabezados del tablero; chips de etapa teñidos (el elegido en tinta, «Todos» neutro); fuente Google Maps azul / INEGI verde azulado / otra gris; iniciales del vendedor con tono estable por persona. Ver `app-shell/README.md` → «Capa de color». Solo presentación.

- La columna donde vas a soltar una tarjeta en el tablero se marca con borde y anillo en tinta (antes naranja), igual que en Espacios de trabajo: el naranja fuerte queda solo para la acción principal.

## Rediseño v2 de Mi Calendario (2026-12-21)

La variante `full` de `SalesCalendarView` (Mi Calendario y Vendedores → Calendario) pasó a v2 con la capa de color: tarjeta de 20 px, mes en Inter Tight, hoy en círculo de tinta, chips teñidos por tipo de evento (`EVENT_TONES`: actividad naranja tenue, propuesta azul, seguimiento verde azulado, tarea ámbar, evento violeta, Google gris con el punto de su calendario). La variante `compact` (ficha del cliente) no cambió. Detalle y razones en `google-calendar/README.md` → «Rediseño v2». Solo presentación.

