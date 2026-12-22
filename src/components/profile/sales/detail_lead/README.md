# Detalle del cliente

Ficha en `/panel/clientes/lead/[id]`. Se abre desde la fila de **Clientes**. No es un tab del panel.

## Cómo se presenta

Tres bandas, de arriba a abajo:

1. **Identidad.** Nombre, pastilla de fuente (isotipo INEGI o Google Maps) y un solo **Guardar cambios**.
2. **Datos del negocio.** Empresa a la izquierda. La tarjeta del medio depende de la fuente. A la derecha, **Presencia y fechas** (redes + línea de tiempo) en un solo bloque, no cuatro columnas vacías.
3. **Pipeline y trabajo.** Tira compacta. Arriba: estatus (se guarda al elegir) y notas con **Guardar**. Abajo: cuatro pastillas con recuento **y un verbo** (Añadir / Registrar / Programar). **Añadir** proyecto abre el mismo formulario que en Proyectos (nombre basta; fechas y archivos plegados). Los modales de actividad, propuesta, seguimiento y proyecto se pintan en `document.body` para no recortarse dentro de la tira. El **Guardar cambios** de arriba sigue para redes, web y fechas.
4. **Calendario de este cliente** (si el plan tiene `CALENDAR_CRM`): mes compacto + día seleccionado y próximos eventos. El calendario grande de vendedores no se reutiliza a pantalla completa aquí.

Vacío de redes: inputs compactos, no un muro. Vacío de Google: no se muestra la tarjeta. Carga: spinner. Error: volver a Clientes.

## Fuente

- **Google Maps** → tarjeta **Info de Google** (rating, reseñas, mapa).
- **INEGI** → no se muestra Info de Google. En su lugar, **Registro INEGI**: razón social, actividad, empleados, calle, colonia, C.P., localidad y mapa. El email y el país van en la empresa si existen. En copy: **INEGI**, nunca DENUE, SCIAN ni códigos internos.
- **Otras** (Referido, etc.) → solo empresa + presencia/fechas.

Un mismo negocio puede existir como Google y como INEGI; esta ficha muestra la fuente de *este* registro.

## Copy

- En UI: **cliente**, no “lead” en títulos.
- WhatsApp y teléfono son acciones, no texto plano. Junto al teléfono hay el mismo botón de copiar que en la tabla de Clientes; el icono pasa a palomita un momento.
- No mencionar GraphQL, CLEE ni el establecimiento interno.

## Acceso

Se carga y edita el estatus de la empresa: uno por lead, compartido por todo el equipo. Lo que cambia un vendedor lo ve el admin y viceversa. Sin `clientes.ver_empresa` solo se abren los leads asignados. Editar ficha / pipeline: `clientes.editar`. Acciones de CRM y calendario siguen las features de plan (`sales_activities`, `proposals`, `follow_up_tasks`, `CALENDAR_CRM`) más los permisos del catálogo. Ver `usuarios/README.md` y `sales/README.md`.

## Rediseño v2 (2026-12-21)

La ficha pasa al sistema de marca v2 (DESIGN.md, maqueta `.impeccable/mocks/panel-v2/`), con el mismo lenguaje que Clientes. Es solo presentación: **no cambió ninguna consulta**, variable, política de caché, permiso, plan, ruta, evento ni ancla del tutorial. Se verificó con datos simulados: la pantalla sigue pidiendo las mismas 16 operaciones.

- **Encabezado.** «‹ Volver a Clientes» pequeño y gris; el nombre en Inter Tight 800 a la escala del título de Clientes; debajo, el estatus como píldora con punto (`PipelineStatusDot`, etiqueta en tipo oración) y una línea mono con categoría · ciudad, estado · fuente (con el isotipo). Contacto rápido en píldoras con borde: teléfono en mono (es `tel:` y tiene el botón de copiar), «WhatsApp» (ícono verde, nunca botón verde relleno; mismo `wa.me`) y «Email» (`mailto:`, la dirección va en el `title`). «Guardar cambios» es la única acción naranja: píldora partida con el círculo de tinta; mismo handler y mismo estado deshabilitado.
- **Por qué el WhatsApp subió.** Antes era un enlace verde dentro de la fila Teléfono. Ahora va junto al nombre, donde están las acciones de contacto; la fila Teléfono conserva el número y el copiar.
- **Tarjetas** (empresa, Google / INEGI, presencia y fechas): superficie con borde y radio de 20 px, título en mono mayúsculas gris. Ya no hay barra de encabezado teñida por estatus (`PIPELINE_STATUS_SECTION_HEADER` y `DEFAULT_PIPELINE_SECTION_HEADER` quedaron sin uso en `constants/constans.ts`; no se borraron). Filas como lista de definición con divisores finos; la etiqueta va a la izquierda y el valor debajo cuando la tarjeta es angosta (consulta de contenedor de 18 rem, así la tarjeta de Google en escritorio no aprieta el valor). Teléfono y email en mono; los enlaces en tinta o en el color de texto de acento, no naranja por todos lados. Reseñas en bloques `tile`. Inputs con el estilo de los filtros de Clientes.
- **Fechas.** Línea de tiempo con puntos pequeños: tinta para las fechas del trato (primer contacto, próximo seguimiento) y gris para las del registro (alta, actualizado).
- **Pipeline y trabajo.** Select y notas con el mismo input. El «Guardar» de notas pasa a píldora secundaria (la página tiene un solo naranja). Las cinco fichas de colores (Proyectos, Actividades, Propuestas, Seguimientos, WhatsApp) son ahora **una franja dividida** como `StatsSection`: etiqueta mono, número grande en Inter Tight y un botón secundario pequeño con el verbo de siempre (mismos handlers y mismos `aria-label`). Sin colores por ficha; íconos en gris. 2 columnas en teléfono (WhatsApp ocupa la fila completa) y 5 desde `md`. Sin la feature del plan, la celda queda atenuada y sin botón, como antes.
- **Calendario de este cliente.** Solo en la variante `compact` de `SalesCalendarView` (la usa únicamente esta ficha): tarjeta de 20 px sin barra teñida, título mono, flechas redondas, «Hoy» secundario, el día elegido con anillo de tinta y hoy en color de acento. Los colores de tipo de evento se quedan porque codifican información. El calendario de Vendedores (`full`) no cambió.
- **Modales** (registrar actividad / propuesta / seguimiento, detalles, proyectos, nuevo proyecto): panel de superficie con radio de 24 px y borde, título en Inter Tight, encabezados de tabla en mono, inputs como arriba, envío en píldora naranja con texto en tinta y cancelar como píldora secundaria. La fila elegida lleva el tinte naranja tenue de Clientes. El estatus del proyecto es una ficha neutra. La entrada pasa de un resorte con escala 0.9 a un fundido corto (escala 0.98, 160 ms). Campos, validaciones, mutaciones y mensajes son los mismos. El formulario interno de nuevo proyecto (`proyecto/ProjectCreateForm`) es compartido con Proyectos y pasó a v2 con esa sección (ver `proyecto/README.md`): este modal lo hereda sin cambios propios.
- **Sin animación de entrada** en las tarjetas (se quitó `clientes-row-in` de esta pantalla).
- Clases compartidas de esta carpeta en `detailLeadStyles.ts` (se apoya en `../clientesStyles.ts`).

### Capa de color (2026-12-21)

Cuadro azul con el ícono de negocio junto al nombre; estatus como píldora teñida; fuente en chip teñido. Títulos de tarjeta con cuadro de 22 px: empresa azul, Google / INEGI verde azulado, presencia y fechas violeta, pipeline y trabajo ámbar, calendario rojo. Franja de trabajo: Proyectos violeta, y Actividades naranja tenue, Propuestas azul y Seguimientos verde azulado para coincidir con la leyenda del calendario de abajo (`EVENT_COLORS`: naranja, azul, esmeralda; esmeralda → verde azulado para no chocar con WhatsApp verde). Solo presentación.
