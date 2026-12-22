# Cotizaciones

Lista del panel (`?tab=cotizaciones`). No es una ruta nueva: crear abre un modal y el detalle vive en `/panel/cotizacion/[id]`.

La vista pública (`/cotizacion/[slug]`) es el documento que recibe el cliente. No es un formulario del panel: es papel de la empresa (logo y colores), con total a la vista, conceptos en tarjetas en móvil y tabla desde `md`. Las firmas solo salen al imprimir; en pantalla el CTA es **Imprimir** y, si hay teléfono, WhatsApp al asesor. Términos se leen a 14px. Si la vigencia ya pasó, se avisa arriba. El documento queda blanco aunque el visitante tenga tema oscuro.

El detalle del panel (`/panel/cotizacion/[id]`) es el editor. Folio, estado y total encabezan; no se muestra el ID interno. Acciones: copiar enlace, ver como el cliente, PDF (secundario, no rojo de peligro). Conceptos en tarjetas en móvil; descuento en tabla solo si “Mostrar descuento al cliente” está activo. Guardar queda arriba en desktop y fijo abajo en el teléfono. Atrás vuelve a `?tab=cotizaciones`.

## Cómo se presenta

1. **Identidad.** Título `Cotizaciones` y una línea de para qué sirve. Sin tabs internos: el catálogo de productos/servicios está apagado.
2. **Lista.** En móvil, cada cotización es una tarjeta (folio, cliente, estado, total). Desde `md`, tabla con la misma información; la fila entera abre el detalle.
3. **Vacío.** No se muestra una tabla hueca. Hay un estado que invita a crear la primera cotización. El CTA primario vive ahí; con filas, el mismo CTA pasa a la barra superior.
4. **Carga.** Esqueleto de tarjetas/filas. Al paginar se mantiene la lista con un velo, no un vacío intermitente.

## Motion

Misma curva Corporate que clientes y dashboard: 280 ms, `cubic-bezier(0.2, 0, 0, 1)`, respeta `prefers-reduced-motion`.

El momento autorado es el vacío: icono → título → copy → CTA en cascada. Las filas/tarjetas entran con `clientes-row-in` al cargar o cambiar de página. Hover/press: escala del CTA y un lavado naranja en la fila, sin desplazar el layout.

## Copy

- En UI decimos **cotizaciones**, no quotes ni invoices.
- Vacío: **Aún no hay cotizaciones**, no “no hay resultados con estos criterios” (no hay filtros).
- El modal pide primero el **cliente**; fecha y notas son opcionales.

## Acceso

Menú: `cotizaciones.ver`. Crear: `cotizaciones.crear`. Editar: `cotizaciones.editar`. Alcance empresa vs propias: `clientes.ver_empresa` (mismo criterio que leads). La feature de plan se valida en el shell del panel (`FeatureLockedSection`). Catálogo: `usuarios/README.md`.

## Rediseño v2 (2026-12-21)

La lista, el detalle del panel y sus modales pasan al sistema de marca v2 con la capa de color aprobada (DESIGN.md → «Capa de color», maqueta `.impeccable/mocks/panel-v2/color.html`), con el mismo lenguaje que Clientes y la ficha del cliente. Es **solo presentación**: no cambió ninguna consulta, variable, `take`, política de caché, permiso, plan, ruta, evento ni texto (salvo decoración). Se verificó con datos simulados: la lista sigue pidiendo las mismas 8 operaciones y el detalle las mismas 9. Esta carpeta no tiene anclas `data-tour` (el tutorial apunta a `nav-cotizaciones`, en el menú).

- **Tono de la sección: ámbar** (el del ícono `FileIcon` en el menú). El naranja fuerte `#f7945e` (píldora partida con texto en tinta y círculo de tinta) es solo la acción principal: «Nueva cotización» en la lista (en el encabezado con filas, en la tarjeta vacía sin filas; nunca las dos) y «Guardar» en el detalle (arriba en escritorio, barra fija abajo en el teléfono). «Agregar línea» deja de ser naranja y pasa a píldora de tinta: el detalle tenía dos botones naranjas a la vista.
- **Encabezado de la lista.** Cuadro ámbar de 48 px con el ícono del menú, «Cotizaciones» en Inter Tight 800 y una línea mono con la empresa · el alcance («Todas las cotizaciones de la empresa» / «Cotizaciones donde eres el vendedor asignado», el mismo texto de antes, que antes iba sobre la tabla). La empresa sale de `UserCompanyCategories`, que el hook ya pedía (`useQuotationsList` ahora también devuelve `companyName`); no hay conteo total porque la lista no lo pide (paginación con `take + 1`) y agregarlo sería una consulta nueva.
- **Lista.** Desde `md`, tabla como la de Clientes: tarjeta de 20 px con borde, encabezados en mono mayúsculas sobre `surface-2`, folio en tinta seminegrita, fecha en mono gris, total en Inter Tight y la fila entera abre el detalle (hover gris, sin lavado naranja). En el teléfono, una lista dividida dentro de la misma tarjeta (como Clientes): folio y cliente a la izquierda; estado y total a la derecha; fecha y vencimiento en mono. La paginación (Anterior / Siguiente, mismos handlers) queda en el pie de la tarjeta con botones redondos como `LeadsPageNav`. **Sin búsqueda ni filtros**: la lista nunca los tuvo y agregarlos sería lógica nueva, no presentación.
- **Vacío, carga y error.** Vacío: tarjeta con el cuadro ámbar, título en Inter Tight y el CTA naranja. Carga: esqueleto de la tarjeta con filas `dash-shimmer`; al paginar, velo del color de la superficie. Error: tarjeta neutra con cuadro rojo tenue y «Reintentar» como píldora secundaria.
- **Estado de la cotización** (píldora teñida con punto, `QuotationStatusPill`, mapa `QUOTATION_STATUS_TONE` en `constants/constans.ts`, junto a los otros mapas de estatus):

  | Estado | Tono |
  |---|---|
  | Borrador (`draft`) | gris |
  | Enviada (`sent`) | azul |
  | Aceptada (`accepted`) | verde |
  | Rechazada (`rejected`) | rojo |
  | Expirada (`expired`) | ámbar |

  No existe un estado «vista»; el backend solo tiene estos cinco. `QUOTATION_STATUS_COLORS` se quedó igual porque lo usa Operaciones (`admin/clients/company/format.ts`).
- **Detalle** (`/panel/cotizacion/[id]`). «‹ Cotizaciones» pequeño y gris; cuadro ámbar y el folio en Inter Tight 800; debajo, la píldora de estado y una línea mono con cliente · proyecto; el vendedor asignado con `DashAvatar tone="person"` (dato que la consulta ya traía). Copiar enlace, Ver como cliente y PDF son píldoras secundarias. Los totales pasan a una **franja** como la de Clientes (etiqueta mono, número en Inter Tight; Total en una celda ámbar tenue): 4 columnas desde `md` y, en el teléfono, una fila por importe (etiqueta a la izquierda, valor a la derecha) para que «$46,643.60 MXN» no se corte. El total ya no se repite debajo del folio porque la franja queda justo abajo.
- **Formulario en tarjetas** (20 px, borde, título mono con cuadro de 22 px): «Cotización» ámbar (folio, estado, moneda, vigencia, fechas de envío y aceptación en mono), «Cliente» azul (tono de Clientes; autocompletes de cliente y proyecto sin tocar) y «Notas y términos» gris (casillas en tinta y los dos textos lado a lado desde `lg`). Sigue siendo un solo `<form>` con el mismo `fieldset` deshabilitado sin permiso de edición.
- **Conceptos.** Tarjeta ámbar con la tabla al estilo Clientes (borde a borde dentro de la tarjeta, encabezado fijo al hacer scroll, total de línea en Inter Tight) y, en el teléfono, lista dividida con cantidad × precio en mono. Editar y eliminar son botones redondos con borde (44 px en el teléfono, 36 px desde `md`); eliminar en rojo de texto, no relleno. La confirmación sigue siendo `ConfirmModal` (compartido, no se tocó). La tabla ancha se desplaza dentro de su tarjeta.
- **Modales** (nueva cotización, agregar/editar línea): como los de la ficha del cliente: panel de superficie con radio de 24 px, título en Inter Tight, cierre redondo, inputs de `detailLeadStyles`, enviar en píldora naranja con texto en tinta y cancelar como píldora secundaria (apiladas en el teléfono). Entrada con fundido corto (escala 0.98, 160 ms) en lugar del resorte. Campos, validaciones y mutaciones iguales.
- **Sin animación de entrada por fila** (`clientes-row-in`): Clientes ya no la usa y en capturas de página completa dejaba filas a medio aparecer.
- Clases de esta carpeta en `quotation-table-classes.ts` (se apoya en `../clientesStyles.ts` y `../detail_lead/detailLeadStyles.ts`). `cn` no fusiona clases de Tailwind: por eso las celdas no traen color ni tamaño y la tarjeta reemplaza (no suma) el relleno del cuerpo.
- `QuotationProductsTablePanel.tsx` no se monta en ninguna pantalla; solo se cambiaron sus botones a las clases nuevas para que no quede naranja v1 si vuelve.
- Fuera de este paso: la vista pública `/cotizacion/[slug]` (`PublicQuotationView`), `ConfirmModal`, `DatePickerField` (su ícono de calendario sigue naranja) y los autocompletes compartidos.

## Cotización pública — Rediseño v2 (2026-12-22)

La página que el cliente de Kadesh le manda a **su** cliente (`/cotizacion/[slug]`, `PublicQuotationView.tsx` con `PublicQuotationMessage` y `PublicQuotationSkeleton`) pasa a v2. Es **solo presentación**: misma consulta (`PUBLIC_SAAS_QUOTATION_DETAIL_QUERY`, `network-only`, una sola petición), mismas variables, mismo parseo del slug, mismo `?export=pdf`, mismos metadatos (`noindex`) y mismos textos. Esta página no tiene mutaciones (no hay aceptar/rechazar).

- **Manda la marca de la empresa, no la de Kadesh.** Logo (o inicial sobre su `colorPrimary`, con texto en tinta o blanco según el contraste) y nombre arriba a la izquierda en Inter Tight. Kadesh queda en una línea mono discreta «Hecha con Kadesh» debajo del documento (enlace a la home, oculta al imprimir). Se quitaron la franja degradada de colores de la empresa y el encabezado de tabla relleno con su color: v2 no usa degradados ni bordes de un solo lado, y un color de marca arbitrario con texto blanco no siempre se leía. `colorSecondary` se sigue pidiendo pero ya no se usa.
- **Documento tranquilo:** lienzo `--k-canvas`, una tarjeta de superficie de 24 px (máx. 880 px) con sombra suave. Folio y fecha en mono; a la derecha la **píldora de estado** (`QuotationStatusPill`, mismos tonos que el panel: borrador gris, enviada azul, aceptada verde, rechazada roja, expirada ámbar) y la vigencia en mono (roja si ya venció). Antes la vista pública no mostraba el estado. Cliente y Asesor en una rejilla de dos columnas con etiquetas mono (apiladas en el teléfono).
- **Desviación:** las fechas (emisión y vigencia) quedaron en la línea mono del encabezado y no como celdas de la rejilla, para no inventar etiquetas nuevas («Fecha», «Vigencia») y conservar los textos «Vigente hasta…» / «Venció el…».
- **Conceptos:** desde `md`, tabla con encabezados mono sobre `tile` y total de línea en Inter Tight; en el teléfono, lista apilada con cantidad × precio en mono. Si la tabla no cabe, se desplaza dentro de su tarjeta (la página nunca se desborda). Las clases viven en el propio archivo y leen `--k-*`, no `quotation-table-classes.ts` (`--dash-*`), para no tocar las vistas del panel.
- **Totales** alineados a la derecha; el total final es la cifra grande de la página (Inter Tight 700, ~38 px). Ya no se repite arriba a la derecha: en el teléfono va en la barra fija de abajo.
- **Notas y términos** en un bloque `tile` de 20 px.
- **Acciones:** no hay acción principal (no existe «aceptar»), así que **no hay naranja**: «Imprimir» pasa de píldora degradada naranja a píldora de tinta y WhatsApp es píldora secundaria con borde. En el teléfono, barra fija de superficie con el total y un botón redondo de contacto (WhatsApp, correo o llamada, igual que antes) junto a «Imprimir».
- **Modo oscuro:** antes la hoja era `bg-white` con texto `--dash-ink`, que en oscuro es casi blanco: el documento salía ilegible. Ahora usa `--k-surface` / `--k-ink` y se ve bien en ambos temas.
- **Impresión / PDF:** siempre sale claro. El documento redefine en `@media print` los tokens `--k-*` y los tintes de estado a sus valores claros (antes, en oscuro, el PDF salía con texto casi blanco). Se ocultan acciones, barra fija y «Hecha con Kadesh»; sin sombra, borde ni radio en la hoja; el bloque de notas pasa a borde sin relleno; se conservan las líneas de firma. Además la impresión usa siempre la **tabla** (no la lista del teléfono): una hoja A4 mide menos de 768 px de ancho y antes imprimía la lista apilada. Se mantiene el bloque `@media print` de la página (A4, margen 12 mm, fondo blanco, sin aviso de cookies).
- **Carga y error:** esqueleto con la misma forma del documento (`dash-shimmer`); mensajes de enlace inválido / no encontrada en una tarjeta de superficie con ícono en círculo `tile`, título en Inter Tight y el mismo texto.
- Verificado con GraphQL simulado (sin mutaciones): la página sigue haciendo una sola petición (`PublicSaasQuotationDetail`) y no se desborda a 390 px; el detalle del panel sigue igual (9 operaciones).
