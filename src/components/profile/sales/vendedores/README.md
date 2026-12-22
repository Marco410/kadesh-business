# Vendedores

Sección del panel (`?tab=vendedores`) para revisar al equipo comercial: lista, calendario y detalle por persona.

## Rediseño v2 (2026-12-22)

La sección pasó al sistema de marca v2 con la capa de color aprobada (`.impeccable/mocks/panel-v2/color.html`). Es **solo presentación**: no cambió ninguna consulta, variable, número de peticiones, mutación, permiso, ruta, evento ni texto (salvo lo que se indica abajo). Verificado con GraphQL simulado: al abrir la lista salen las mismas 8 operaciones antes y después, el detalle sigue siendo una sola `UserVendedorDetail` y la pestaña Calendario pide lo mismo que antes. Las clases viven en `vendedoresStyles.ts`, que reexporta las de `../clientesStyles.ts`, `../detail_lead/detailLeadStyles.ts` y `../workspaces/workspaceStyles.ts`.

### Color: de dónde sale

- **Tono de la sección: azul**, el de su ícono en el menú (`UserGroupIcon`).
- **Personas → `personTone(id)`**: las iniciales de cada vendedor (tarjeta y modal) usan `DashAvatar tone="person"` con el id del usuario, el mismo color que esa persona tiene en Inicio, Clientes, el calendario y Espacios de trabajo.
- **Métricas → tonos por significado** (`METRIC_TONE`): leads asignados / clientes azul (como Clientes), actividades naranja tenue, propuestas azul y seguimientos verde azulado (los tres como `EVENT_TONES` del calendario), comisión naranja tenue con el numeral en el naranja de acento (como «Mis comisiones» en la franja de Clientes).
- **Verificado → verde** (chip teñido). **Estatus del lead → familia del pipeline** con `PipelineStatusDot variant="pill"` (antes, `PIPELINE_STATUS_COLORS`). La etiqueta del estatus se ve sin el prefijo «01 - », como en el resto del panel.
- **Naranja fuerte `#f7945e`** solo para la acción principal de la lista: «Gestionar vendedores» como píldora partida (antes, botón azul sólido). En la pestaña Calendario la acción principal sigue siendo «Nuevo evento».

### Qué cambió

- **Encabezado.** Cuadro azul de 48 px con el ícono del menú, título «Vendedores» en Inter Tight 800 y línea mono con datos ya cargados: «N vendedores · N verificados» (con búsqueda, «N de M vendedores»). La lista le pasa los conteos con `onSummaryChange`, sin otra petición. Por eso el título «Vendedores (N)» que estaba sobre la lista se quitó: el conteo vive ahora en esa línea.
- **Vendedores / Calendario.** Control segmentado en píldora, la opción elegida en tinta (el mismo de Espacios de trabajo), con `role="tab"`.
- **Barra de la lista.** La descripción a la izquierda; buscador en píldora de 44 px y «Gestionar vendedores» a la derecha. En teléfono, el botón va arriba a todo el ancho y el buscador debajo.
- **Tarjetas.** Superficie de 20 px de radio con sombra suave al pasar el cursor; iniciales con el tono de la persona; nombre en Inter Tight; email y teléfono en mono. Las cuatro métricas son una franja 2×2 con bordes, cuadro teñido pequeño, etiqueta mono y numeral Inter Tight (si una etiqueta no cabe, se parte en dos líneas y los números quedan alineados abajo). Comisión en una fila aparte. «Ver detalles» como píldora secundaria al pie.
- **Estados.** Vacío: tarjeta punteada con el cuadro azul. Carga: spinner en tinta. Error: tarjeta roja teñida.
- **Modal de detalle.** En teléfono es una **hoja inferior a todo el ancho** (hasta 92 % del alto, esquinas de arriba redondeadas, se desplaza por dentro); desde `sm`, tarjeta centrada de 24 px. Cabecera con iniciales de la persona, nombre en Inter Tight, empresa en mono y chips Verificado (verde) y comisión (naranja tenue). Pestañas como control segmentado en tinta con el conteo en mono. El cuerpo va sobre `surface-2` y cada bloque es una tarjeta: franja de 4 métricas (2×2 en teléfono, una fila desde `sm`) que siguen saltando a su pestaña; Contacto, Actividad reciente y Próximos seguimientos con título mono y cuadro del tono. Clientes, Actividad, Propuestas y Seguimientos son listas dentro de una tarjeta con líneas finas; fechas y montos en mono; checkboxes en tinta; «Desasignar» es una píldora secundaria que se pone roja al pasar el cursor.
- No hay gráficas ni ranking en esta sección, así que no se agregaron barras: hacerlo sería información nueva, no un cambio de estilo.

### Lo que no cambió

`CompanyVendedoresWithStats` (sin `take`; sigue en la lista de puntos calientes de usuarios de empresa), `UserVendedorDetail`, las mutaciones de propuesta y desasignar con sus refetch, permisos, textos de los estados y la pestaña Calendario (`VendedoresCalendar`, ya migrada con Mi Calendario; aquí sin `showPageHeader`). No se tocó ningún componente compartido.

## Detalle del vendedor (modal)

Al tocar **Ver detalles** en una tarjeta se abre un panel (hoja en móvil, modal centrado en `sm+`).

- **Cabecera:** nombre, empresa, verificado y % de comisión. Email y teléfono viven en el resumen como acciones táctiles (`mailto` / `tel`).
- **Pestañas:** Resumen · Clientes · Actividad · Propuestas · Seguimientos. Cada pestaña con conteo; no se apilan todas las listas a la vez.
- **Resumen:** números que saltan a su pestaña, contacto y un vistazo de actividad reciente / próximos seguimientos.
- **Clientes:** nombre enlaza a la ficha del lead; **Desasignar** es un botón con etiqueta (no solo icono), si el plan y permisos lo permiten.
- No mostramos IDs internos de empresa ni filas de datos personales poco útiles (edad suelta, etc.); el alta y el usuario van como chips secundarios.

## Acceso

La puerta es **permiso + rol de gerencia/admin**, no “¿es solo vendedor?”. Un usuario con Gerencia + Vendedor y `vendedores.crear` / `vendedores.editar` puede gestionar altas; el rol vendedor no bloquea.

- Ver lista: `vendedores.ver` (legado: admin empresa).
- Altas / edición en pantalla dedicada: `agregar-vendedor/README.md` (`vendedores.crear` / `vendedores.editar`; legado: admin empresa o Gerencia).
- Desasignar en el modal de detalle: `vendedores.editar` + `clientes.asignar` + plan `assign_sales_person`.
