# Proyectos

Lista en el panel (`?tab=proyectos`) y alta desde **Nuevo proyecto**. El detalle es otra ruta (`/panel/proyectos/[id]`).

## Cómo se presenta el alta

Modal, no una página. Pie fijo: **Cancelar** y **Crear proyecto**. El nombre es lo único obligatorio junto con el cliente (en la lista de proyectos hay que buscarlo; en la ficha del cliente ya viene elegido).

Estado en pastillas: Pendiente (default), En proceso, En revisión. No se ofrece Finalizado ni Cancelado al crear.

**Fechas, alcance y archivos** van plegados. No se muestran 4 campos vacíos de entrada. Ahí viven tipo de servicio, inicio, fin estimado, alcance y carpeta en la nube.

El foco cae en el nombre al abrir. Escape cierra.

## Copy

- Título: **Nuevo proyecto**.
- En UI: **cliente**, no “lead”.
- Toast de éxito: **Proyecto creado**.

## Acceso

Menú: `proyectos.ver`. Crear: `proyectos.crear`. Editar: `proyectos.editar`. Alcance empresa vs asignados: `clientes.ver_empresa`. El formulario conecta empresa, cliente y responsable (el usuario que crea). Catálogo: `usuarios/README.md`.

## Rediseño v2 (2026-12-21)

La lista, el detalle (`/panel/clientes/proyecto/[id]`) y el modal de alta pasan al sistema de marca v2 con la capa de color aprobada (DESIGN.md → «Capa de color», maqueta `.impeccable/mocks/panel-v2/color.html`), con el mismo lenguaje que Cotizaciones y la ficha del cliente. Es **solo presentación**: no cambió ninguna consulta, variable, `take`, permiso, plan, ruta, evento ni texto (salvo decoración y el conteo, que pasa de una ficha naranja a la línea mono). Se verificó con datos simulados: la lista sigue pidiendo las mismas 8 operaciones y el detalle las mismas 7. Esta carpeta no tenía ni tiene anclas `data-tour`.

- **Tono de la sección: violeta** (el del ícono `FolderIcon` en el menú). El naranja fuerte `#f7945e` (píldora partida con texto en tinta y círculo de tinta) es solo la acción principal: «Crear proyecto» en la lista (en el encabezado con filas, en la tarjeta vacía sin filas; nunca las dos) y «Guardar» en el detalle mientras se edita. «Editar» y «Ver ficha del lead» son píldoras secundarias en la cabecera de su tarjeta. El texto del botón sigue siendo «Crear proyecto» (no se cambió copy).
- **Encabezado de la lista.** Cuadro violeta de 48 px con el ícono del menú, «Proyectos» en Inter Tight 800 y una línea mono con empresa · alcance («Todos los proyectos de la empresa», solo si ve toda la empresa) · conteo. La empresa sale de `UserCompanyCategories` y el conteo de la lista que ya se pedía; no hay consultas nuevas.
- **Lista.** Antes eran tarjetas en rejilla de 3. Desde `md`, tabla como la de Cotizaciones (clases de `../quotations/quotation-table-classes.ts`): proyecto en tinta seminegrita, cliente, servicio, inicio en mono, «Creado por» con `DashAvatar tone="person"`, estado en píldora y flecha; la fila entera abre el detalle. La tabla tiene `min-w-[760px]` y se desplaza dentro de su tarjeta. En el teléfono, lista dividida en la misma tarjeta: nombre y cliente a la izquierda, estado a la derecha, servicio · inicio en mono y las iniciales de quien lo creó en un círculo de 22 px con su tono de persona (el `DashAvatar` más chico mide 32 px y alargaba la fila; el nombre completo va en texto `sr-only`). La lista sigue sin paginación ni búsqueda: agregarlas sería lógica nueva.
- **Vacío, carga y sin empresa.** Vacío: tarjeta con el cuadro violeta, «Sin proyectos» en Inter Tight y el CTA naranja. Carga: el encabezado se queda y la tabla es un esqueleto `dash-shimmer` (antes un spinner naranja reemplazaba toda la sección). Sin empresa: el mismo texto en una tarjeta neutra bajo el encabezado.
- **Estado del proyecto** (píldora teñida con punto, `ProjectStatusPill.tsx`, mapa `PROJECT_STATUS_TONE` en `constants/constans.ts`, junto a los otros mapas de estatus):

  | Estado | Tono |
  |---|---|
  | Pendiente | gris |
  | En proceso | azul |
  | En revisión | ámbar (espera la revisión del cliente) |
  | Finalizado | verde |
  | Cancelado | rojo |

  Sustituye a `PROJECT_STATUS_CLASSES` (ámbar/azul/morado/verde/gris de Tailwind), que solo usaba esta carpeta y se eliminó. «En revisión» deja el morado para no chocar con el violeta de la sección.
- **Detalle.** «‹ Volver al lead: …» pequeño y gris; cuadro violeta y el nombre en Inter Tight 800; debajo, la píldora de estado y una línea mono con servicio · inicio; el responsable con `DashAvatar tone="person"`. Una **franja** como la de totales de Cotizaciones con Inicio, Fin estimado y, si hay propuesta origen, su Monto en una celda ámbar (en el teléfono, una fila por dato). Por eso esas filas ya no se repiten dentro de las tarjetas, y «Responsable» vive en el encabezado.
- **Tarjetas** (20 px, borde, título mono con cuadro de 22 px, filas `Field` de `detail_lead/LeadDetailCard`): «Información general» violeta (con Editar), «Cliente / Lead» azul (tono de Clientes, con «Ver ficha del lead») y «Propuesta origen» ámbar (vendedor con `DashAvatar tone="person"`). Enlaces externos en el color de texto de acento (`ACCENT_LINK_CLASS`). La edición sigue en la misma tarjeta, con inputs de `detailLeadStyles` y Cancelar como píldora secundaria. Fechas de creación y actualización al pie, en mono.
- **Error / no encontrado / ID inválido:** mensaje centrado con el cuadro violeta y «Volver» como píldora secundaria (antes naranja).
- **Modal de alta y formulario** (`CreateProjectModal`, `ProjectCreateForm`): como los modales de Cotizaciones y la ficha del cliente: panel de superficie con radio de 24 px, título en Inter Tight, cierre redondo, inputs de `detailLeadStyles` (44 px en el teléfono), «Crear proyecto» en píldora naranja con texto en tinta y Cancelar como píldora secundaria (apiladas en el teléfono). El estado se elige con píldoras con borde; la elegida va en tinta y cada una conserva el punto de su tono. «Fechas, alcance y archivos» pasa a etiqueta mono. Entrada con fundido corto (escala 0.98, 160 ms). `ProjectCreateForm` también lo usa `detail_lead/CreateProjectModal` (ya en v2), que hereda el formulario nuevo sin cambios propios.
- Fuera de este paso: `ClientProjectAutocomplete`, `ClientLeadAutocomplete`, `ConfirmModal` y `DatePickerField` (su ícono de calendario sigue naranja). El modal de alta desde la ficha del cliente se monta en `ModalPortal`, fuera del árbol que fija la fuente del panel, y por eso su texto sale en otra familia; ya pasaba antes y no es de esta sección.
