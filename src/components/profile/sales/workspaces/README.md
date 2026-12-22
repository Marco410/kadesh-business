# Espacios de trabajo

Pestaña `?tab=workspaces` del panel (`WorkspacesTab`, montada en `panel/PanelControlSection.tsx`). Un espacio agrupa tareas, actividades, seguimientos y propuestas por equipo o cliente, en un tablero por estados CRM propios del espacio. El espacio elegido se guarda en `sessionStorage` (`kadesh-crm-workspace-id`, ver `queries.ts`) y también filtra Ventas y Calendario. Los miembros se gestionan en `members/` (ver `members/README.md`).

## Rediseño v2 (2026-12-21)

La sección pasó al sistema de marca v2 con la capa de color aprobada (`.impeccable/mocks/panel-v2/color.html`). Es **solo presentación**: no cambió ninguna consulta, variable, `take`, número de peticiones, mutación, lógica de arrastre, comportamiento de `WorkspaceContext`, permiso, ruta, evento ni texto (salvo lo que se indica abajo). Verificado con GraphQL simulado: mismas operaciones al abrir el tablero antes y después.

Las clases compartidas viven en `workspaceStyles.ts`, que se apoya en `../clientesStyles.ts` y `../detail_lead/detailLeadStyles.ts` para no repetir los valores de foco, píldoras y modales.

### Color: de dónde sale

El tono de la sección es **gris** (el de su ícono en el menú). Por eso el color no lo pone la sección sino el significado dentro de la vista:

- **Estados CRM del espacio → familias del pipeline** (las mismas cinco de Clientes). Los cuatro estados que crea kadesh-back al dar de alta un espacio se mapean por su `key`: `TODO` («Por hacer») gris, `IN_PROGRESS` («En progreso») azul, `COMPLETED` («Completado») verde, `CANCELLED` («Cancelado») rojo. Un estado propio toma la familia más cercana al color que la empresa eligió en la configuración (por tono: rojo, ámbar, verde, azul; colores grises o poco saturados quedan grises; violeta y rosa caen en azul y rojo). El color guardado no cambia y el selector de color sigue igual: el tablero solo lo traduce a la paleta para que todo el panel hable el mismo idioma. Función `crmStatusTone` en `workspaceStyles.ts`.
- **Tipo de registro → tonos del calendario** (`EVENT_TONES` en `constants/constans.ts`): tarea ámbar, actividad naranja tenue, seguimiento verde azulado, propuesta azul. Se ven como punto en cada pestaña del tablero y como chip en las tarjetas de «Ocultos» (la única vista que mezcla tipos; antes era una etiqueta naranja).
- **Personas → tono estable por persona** (`personTone` con el id del usuario): iniciales en el tablero, en la fila de miembros del encabezado, en el modal de miembros y en la página de usuarios. Es el mismo color que esa persona tiene en Clientes, Proyectos y el calendario.
- **Naranja fuerte `#f7945e`** solo para la acción principal de cada pantalla: «Agregar tarea / actividad / seguimiento / propuesta» en el tablero, «Crear espacio de trabajo» cuando no hay espacios, y el botón de guardar/crear de cada modal.

### Qué cambió

- **Encabezado.** Cuadro gris de 48 px con el ícono del menú (`WorkIcon`), título en Inter Tight 800 y una línea mono con datos que ya se tenían: con un espacio, «Nombre · N miembros · N estados» (de `SaasWorkspaceDetail`); en la vista general, «General · Todos los registros · N espacios». La descripción se queda debajo, igual.
- **Selector de espacio.** Píldora con borde y cuadro gris con la carpeta (antes, tarjeta con cuadro naranja). En el menú, la opción elegida lleva un círculo de tinta con ✓ en lugar del fondo naranja; «Crear nuevo espacio» va en tinta. En teléfono ocupa todo el ancho.
- **Editar espacio / Gestionar miembros.** Píldoras secundarias con borde. En teléfono quedan como botones redondos de 44 px con solo el ícono (el nombre queda en `aria-label` y `title`) para que no partan la fila; el ícono de editar pasó a engrane (`Settings02Icon`) porque abre la configuración del espacio.
- **Pestañas del tablero.** Control segmentado en píldora: la elegida en tinta, cada tipo con su punto de color; «Ocultos» aparte con el ícono de ojo tachado. En teléfono las cuatro pestañas se desplazan dentro de su píldora.
- **Tablero.** Columnas sobre `surface-2`, 20 px de radio, sin la franja de color arriba ni el fondo degradado del contenedor. Encabezado: punto de la familia, nombre en mono mayúsculas y conteo en Inter Tight. Las columnas miden 17 rem (18.5 rem desde `sm`) y el tablero se desplaza en horizontal **dentro de su contenedor**, sin desbordar la página.
- **Tarjetas.** Superficie con borde, 16 px de radio y sombra suave al pasar el cursor. Título en seminegrita; el nombre del cliente pasó a su propia línea (antes iba pegado al título con « · ») con «Abrir lead» en tinta subrayada (antes naranja); fechas, prioridad y monto en mono; abajo el estado como píldora teñida de su familia y la persona con su tono. El asa de arrastre es una franja angosta sin fondo gris. Las ocho variantes repetidas del JSX se juntaron en un `BoardCard` local: mismos textos y mismos handlers.
- **Arrastrar y soltar.** Misma lógica. La columna destino se marca con borde y anillo de tinta y un fondo `hover` (antes naranja).
- **Estados vacíos y carga.** Tarjetas de 20 px con borde punteado y título en Inter Tight; esqueletos con `dash-shimmer`.
- **Vista general (sin espacio elegido).** Tarjeta de superficie con cuadro gris, conteo en mono y filas de espacio con cuadro gris y flecha en círculo que se pone en tinta al pasar el cursor (antes todo naranja).
- **Modales** (crear espacio, editar espacio, añadir estado, y los ocho de crear/editar tarea, actividad, seguimiento y propuesta). Mismo lenguaje que los modales del detalle del cliente: título en Inter Tight, etiquetas `FORM_LABEL_CLASS`, campos `INPUT_CLASS` de 44 px, Cancelar como píldora secundaria y guardar como píldora naranja. En teléfono son **hojas inferiores a todo el ancho** (esquinas de arriba redondeadas, hasta 92 % del alto, se desplazan por dentro); desde `sm` son tarjetas centradas de 24 px. Checkboxes en tinta, grupo «Mostrar en este workspace» con título mono. El interruptor «Ocultar en este espacio» va en tinta al estar activo. En la configuración, las filas de estado ya no se marcan en naranja al reordenar (la línea de inserción y el anillo son de tinta) y «Por defecto» va en mono gris.

### Lo que no cambió

Consultas (`SaasWorkspaces`, `SaasWorkspaceDetail`, `TechTasks`, `TechSalesActivities`, `TechFollowUpTasks`, `TechProposals`, `CompanyUsersForWorkspace`), refetches, la lógica de arrastre y su mutación, la sincronización `?workspace=` ↔ contexto, permisos (`espacios.crear`, `espacios.miembros`), textos. `WorkspaceSwitcher` y `WorkspaceDashboard` solo se montan aquí. `tabs/StatusPill.tsx` solo lo usa el tablero; el tinte entra por la prop opcional `toneClassName`. `AssigneeAvatar` sumó la prop opcional `toneKey` (id del usuario).
