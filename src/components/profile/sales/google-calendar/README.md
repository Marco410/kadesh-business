# Google Calendar en Mi Calendario

## Promesa
El vendedor y el administrador ven en un solo calendario lo que pasa en Kadesh y en sus calendarios de Google, y lo que crean en Kadesh aparece también en Google.

## Acceso
Menú `?tab=calendar`: `calendario.ver`. Crear/editar eventos nativos: `calendario.gestionar`. El plan `calendar_crm` sigue siendo el techo. Catálogo: `usuarios/README.md`.

## Qué ve el usuario
- **Nuevo evento**: crea un evento (título, inicio/fin o todo el día, lugar, descripción). Sin fin dura 1 hora. Se envía a los calendarios de Google marcados.
- **Google Calendar**: control ancho, con el logo de Google Calendar y una línea de estado ("Conecta tu cuenta…", "1 cuenta · 2 calendarios visibles" o "Google pidió volver a conectar tu cuenta"). Al pulsarlo se despliega el panel de cuentas. Cada usuario conecta *su* cuenta; el administrador de empresa además puede conectar una cuenta **compartida** para todo el equipo.
- **Nuevo evento** y **Google Calendar** van en su propia fila, encima de las capas. La cuadrícula ocupa todo el ancho hasta que hay un día seleccionado o eventos próximos que mostrar.
- Cada calendario de una cuenta se marca o desmarca: marcado = se ve en Mi Calendario y recibe los eventos de Kadesh.
- Los tipos de Kadesh se distinguen por color: actividad (naranja), propuesta (azul), seguimiento (verde), **tarea** (ámbar; solo lectura, sale de `TechTask` por `responsible`) y **evento** (creado en Kadesh). Los eventos de **Google** conservan el color de su calendario en Google (puntos, etiqueta y borde); al hacer clic abren Google Calendar.
- **Capas visibles** (barra sobre el calendario, sustituye a la leyenda): una casilla por cada tipo de Kadesh (Actividades, Propuestas, Seguimientos, Tareas, Eventos) y una por cada calendario de Google visible, agrupadas por cuenta, con el color de Google. Son casillas independientes (se pueden ver varias a la vez); "Todos/Ninguno" actúa sobre un grupo. Es solo de vista y se reinicia al recargar.
- En "Google Calendar" (botón con flecha) cada cuenta es una tarjeta plegable con todos sus calendarios. Un interruptor por calendario lo hace visible u oculto; cuando está visible aparece "Kadesh envía aquí" con casillas para **Actividades, Propuestas, Seguimientos y Tareas** (por defecto todas activas, y solo aplican a registros nuevos). Con más de 8 calendarios hay buscador.
- La cuenta compartida se muestra siempre como **"Cuenta compartida de la empresa"** (barra de capas, destinos de "Nuevo evento", etiqueta de sus eventos); su calendario principal se llama "Principal" y el correo de quien la conectó solo se ve en el panel del admin (`labels.ts`).
- El panel solo lista las cuentas que el usuario puede administrar: un vendedor ve únicamente las suyas y no ve la cuenta compartida de la empresa (sus calendarios visibles sí aparecen como capas en el calendario y como destino al crear un evento). El admin de empresa ve todas.
- **Nuevo evento** pregunta a qué calendarios de Google se envía (todos los visibles vienen marcados). Un evento creado a mano solo va a los que se dejen marcados; si no hay ninguno, queda solo en Kadesh.

## Reglas de negocio (las aplica el backend)
- Cuenta personal: solo su dueño la administra. Cuenta compartida: solo el administrador de la empresa cambia su selección o la desconecta; el resto de la empresa la ve en modo lectura.
- Depende del feature de plan `calendar_crm` (ya gatea la pestaña).
- Solo las actividades, seguimientos, tareas y propuestas **nuevas** generan evento en Google; las anteriores no. En Mi Calendario esos registros siguen saliendo de sus propias queries: aquí solo se muestran los eventos `native` para no duplicar.
- Los eventos que Kadesh mismo empujó a Google (`kadeshEventId`) se omiten al leer Google, por la misma razón.

## Flujo OAuth
1. `getGoogleCalendarAuthUrl(scopeType)` → redirige a Google.
2. Google regresa a `Routes.panelGoogleCalendarCallback` (`/panel/google-calendar/callback`) con `?code&state`. Ese mismo URL debe ser `GOOGLE_CALENDAR_REDIRECT_URI` del backend y estar autorizado en Google Cloud.
3. `GoogleCalendarCallbackSection` llama a `connectGoogleCalendarAccount(code, state)` **una sola vez** (el `code` es de un solo uso) y vuelve a `?tab=calendar`.

## Archivos
- `queries.ts`: todas las queries/mutaciones y tipos (cuentas, OAuth, eventos nativos, pull de Google).
- `GoogleCalendarConnectionsPanel.tsx`: cuentas, calendarios, reconectar, actualizar lista, desconectar.
- `CalendarLayersBar.tsx`: capas visibles (una píldora por tipo de Kadesh y por calendario de Google).
- `GoogleCalendarCallbackSection.tsx`: destino del OAuth.
- `CalendarEventModal.tsx`: crear / ver / borrar eventos nativos.
- `useGoogleCalendarAccounts.ts`: cuentas + ids de calendarios seleccionados (caché compartida).
- La integración con el calendario vive en `../vendedores/VendedoresCalendar.tsx` y `../SalesCalendarView.tsx`.

## Límites actuales
- Google se lee bajo demanda para el mes visible (no hay actualización en vivo); cambiar de mes o tocar un toggle vuelve a consultar.
- Los eventos de varios días de Google solo se pintan en su día de inicio.
- Los eventos nativos se crean y borran; editarlos aún no.

## Rediseño v2 (2026-12-21)

Mi Calendario (`?tab=calendar`) pasa al sistema de marca v2 con la capa de color (`DESIGN.md` → «Capa de color», maqueta `.impeccable/mocks/panel-v2/color.html`). Es **solo presentación**: no cambió ninguna consulta, variable, `take`, número de peticiones (15 al abrir la sección, igual que antes), flujo OAuth, permiso, ruta, evento ni ancla del tutorial (`calendar-new-event`, `calendar-google-toggle`, `calendar-filters`, `calendar-google-accounts`, `calendar-google-connect`).

- **Encabezado** (solo en `?tab=calendar`, prop `showPageHeader` de `VendedoresCalendarioTab`): cuadro rojo de 48 px con el ícono del menú (`CalendarIcon`; Calendario = rojo en el menú), «Mi Calendario» en Inter Tight 800 y una línea mono con datos ya cargados: vendedores del equipo (o «Tus eventos») y eventos visibles del mes en pantalla. Dentro de Vendedores → Calendario no sale el título (esa sección ya tiene el suyo), solo la fila de acciones.
- **Acciones.** «Nuevo evento» es la única píldora naranja fuerte de la pantalla (partida, círculo de tinta con `+`). «Google Calendar» pasa a píldora secundaria con borde, el logo de Google y la misma línea de estado; abierta, el borde va en tinta. En el teléfono «Nuevo evento» va arriba.
- **Capas** (`CalendarLayersBar`): píldoras como los filtros de Clientes. Visible = píldora en tinta; oculta = píldora con borde, texto apagado y punto hueco. Cada capa lleva un punto de color (Kadesh: tono medio de su familia; Google: el color de su calendario). El encabezado de grupo va en mono y «Todos/Ninguno» como enlace en tinta (antes naranja).
- **Cuadrícula** (`SalesCalendarView` variante `full`): tarjeta de 20 px con borde; arriba el título en mono y el mes en Inter Tight; flechas redondas con borde y «Hoy» como píldora secundaria. Días de la semana en mono, número del día en Inter Tight, **hoy en círculo de tinta**, día elegido con anillo de tinta, celdas fuera del mes en `surface-2`. Desde `sm` cada día muestra hasta 3 chips teñidos con el nombre (y «+N más»); en el teléfono, un punto por tipo. Solo hay vista de mes: el componente no tenía semana ni día y agregarlas sería lógica nueva.
- **Colores de evento** (`EVENT_TONES` en `constants/constans.ts`, junto a `EVENT_LABELS`): actividad naranja tenue, propuesta azul, seguimiento verde azulado, tarea ámbar, evento de Kadesh violeta, Google gris + punto con el color de su calendario en Google. Son las mismas familias que `EVENT_COLORS` y que la franja de trabajo de la ficha del cliente (esmeralda → verde azulado para no confundirse con WhatsApp), así un tipo se ve igual en las dos pantallas. Los eventos de Google se distinguen por el chip gris con el punto de su calendario y por el logo de Google junto a la cuenta.
- **Panel lateral** (día elegido / Próximos): tarjeta `surface-2`; cada evento es una tarjeta con borde (borde en tinta al pasar), chip teñido del tipo, hora en mono, detalle y la persona con sus iniciales en su tono estable (`personTone` por id; los de Google llevan el logo).
- **Cuentas de Google** (`GoogleCalendarConnectionsPanel`): tarjeta de 20 px. «Conectar mi cuenta» y la cuenta compartida son píldoras secundarias (el naranja fuerte ya es «Nuevo evento»). Cada cuenta con `DashAvatar tone="person"`; tipo («Personal»/«Empresa») en chip gris; estado por tinte: **Conectada verde**, **Desconectada por Google ámbar** (hay que reconectar), y el error de sincronización en una franja roja. «Reconectar» en tinta, «Actualizar» con borde, «Desconectar» con texto rojo. Interruptores y casillas en tinta (antes naranja), buscador con el campo de Clientes, spinner en tinta.
- **Modal de evento** (`CalendarEventModal`): mismas clases que los modales de la ficha del cliente (`detailLeadStyles`): panel de 24 px, título en Inter Tight, cierre redondo, campos `rounded-xl`, «Crear evento» como píldora naranja con texto en tinta. Los calendarios destino son píldoras (tinta = se envía) con el punto de su color. El detalle muestra el chip violeta «Evento»; el 📍 se cambió por el ícono de ubicación de Hugeicons y «Eliminar evento» es una píldora con borde y texto rojo.
- **Regreso del OAuth** (`GoogleCalendarCallbackSection`): tarjeta de 20 px con «Google Calendar» en mono, cuadro verde (conectada) o rojo (falló) con tintes, título en Inter Tight y «Ir a mi calendario» como píldora naranja. La página (`src/app/panel/google-calendar/callback/page.tsx`) no se tocó: sigue montando `Navigation`.
- **Compartidos.** La variante `compact` de `SalesCalendarView` (ficha del cliente) quedó igual píxel por píxel: sigue con `EVENT_COLORS` y su propio `EventListItem`. Vendedores → Calendario usa el mismo componente y por eso también se ve en v2 (sin el título grande).
