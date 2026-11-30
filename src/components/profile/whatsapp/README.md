# WhatsApp Business (panel)

Tab del panel en `/panel?tab=whatsapp` (ítem **WhatsApp Business** del menú lateral, no una ruta nueva). Si el plan actual lo tiene en beta, el menú y el título de esta sección muestran la etiqueta **Beta**. Cada empresa conecta **su propio** número y su propia App de Meta (BYOK): no hay una App de Kadesh compartida. La parte de servidor, los permisos y por qué está así están en `kadesh-back/models/README.md` (entradas 2026-09-22 y 2026-09-23).

## Acceso

- Menú y sección: `whatsapp.ver` (legado: admin empresa) + feature de plan `WHATSAPP`.
- Pestaña **Configuración** (conectar Meta): `whatsapp.configurar` (legado: admin empresa). Sin ese permiso solo se ve **Chats**.
- Sin `whatsapp.ver`: acceso denegado. Sin plan: `FeatureLockedSection`.

Con solo ver, la bandeja muestra lo que el backend permite (clientes asignados, chats internos donde participa). La ficha del cliente (`WhatsAppChatModal`) sigue disponible aparte.

## Tabs

**Chats** y **Configuración**. Arranca en **Configuración** y no salta sola a Chats: sin credenciales conectadas no hay nada que ver.

### Chats

Bandeja estilo WhatsApp: conversaciones a la izquierda, chat abierto a la derecha. En móvil se ve una cosa a la vez (lista o chat, con flecha para volver).

- **Siempre se entra a Chats** (2026-11-30). Antes quien podía configurar caía en Configuración cada vez, aunque ya estuviera conectado. Configuración se abre con su pestaña o con `&vista=configuracion` (el enlace se puede compartir y sobrevive al recargar). Si no hay ningún chat, la bandeja ofrece «Revisar la conexión con WhatsApp». No se agregó una consulta para saber si está conectado: costaría una petición en cada entrada.
- **Buscar y filtrar** (2026-11-30): búsqueda por nombre, teléfono o texto del último mensaje, sin acentos (`normalizeSearchText`), y filtros con su conteo: Todos, **No leídos**, **Por responder** (su último mensaje no tiene respuesta; no cuenta «No le interesa»), Clientes, Kadesh Pet, Equipo, Números nuevos y Sin asignar (solo admins). Todo en el navegador: el resolver ya manda todas las conversaciones que la persona puede ver, así que filtrar o buscar no pide nada. Un filtro sin chats se esconde, salvo el que está activo.
- **No leídos** (`useSeenConversations`): cada navegador guarda cuándo viste cada chat (`localStorage`, `kadesh-whatsapp-seen:{empresa}`, hasta 500). Un chat cuyo último mensaje es de la otra persona y llegó después de esa hora sale con punto verde, nombre en negritas y hora verde; abrirlo lo marca como visto. La primera vez todo lo que ya estaba cuenta como visto. Con Chats abierto: el número de no leídos va en la pestaña «Chats» y en el título del navegador («(2) …»), y un aviso dice de quién es el mensaje nuevo si no tienes ese chat abierto. **No es un leído por persona en el servidor**: otro dispositivo o compañero lleva su propia cuenta. Hacerlo en el servidor necesita un modelo nuevo en kadesh-back.
- **Borrar conversación** (ícono de bote en el encabezado del chat; solo quien puede configurar WhatsApp): pide confirmación y borra **para siempre** todos los mensajes del chat y sus archivos en R2 (`deleteWhatsAppConversation` en kadesh-back). No toca al cliente, a la persona ni a la ficha de la veterinaria, y a la otra persona no se le borra nada (WhatsApp no lo permite). Si después vuelve a escribir, el chat reaparece. La lista se corrige en el caché sin volver a pedirla. Queda `whatsapp.conversation_deleted` en Actividad, con cuántos mensajes y archivos (nunca el texto).
- **Fila**: avatar con iniciales (color estable por chat; el equipo lleva su ícono), hora como WhatsApp (hora hoy, «Ayer», día de la semana, luego dd/mm/aa), palomitas del último mensaje si es nuestro (`lastMessageStatus`) y una línea de contexto (Kadesh Pet, número nuevo, asignado a…, sin asignar).
- **Chat**: separadores por día, burbujas con hora y palomitas dentro, mensajes seguidos del mismo lado agrupados (5 min), formato de WhatsApp (`*negritas*`, `_cursiva_`, `~tachado~`, ```` ``` ````monoespaciado```` ``` ````) y enlaces clicables con `WhatsAppText` (arma nodos de React, nunca HTML). Las imágenes ya no se recortan a lo ancho y abren completas en otra pestaña. «No enviado» lleva el motivo. Si subes a leer historial y llegan mensajes, aparece el botón para bajar con cuántos llegaron. El cuadro de texto crece hasta ~6 líneas.

- La lista trae **solo conversaciones que ya tienen mensajes**, la más reciente arriba. Excepción: un chat que abriste en esta sesión y aún no tiene mensajes aparece como **Nuevo** para poder escribirle. Eso vive solo en el navegador: al recargar desaparece hasta que haya un mensaje (el cliente sí queda guardado en Clientes).
- **Al abrir un chat se ven los últimos mensajes, ya posicionado abajo y sin animación.** Se traen de a 30; al subir con el scroll (o con **Ver mensajes anteriores**) se cargan los anteriores sin mover lo que estás leyendo. Un mensaje nuevo baja solo únicamente si ya estabas abajo (o si lo mandaste tú): si subiste a leer historial, no te jala de regreso. Es paginado por cursor, no por `skip`, a propósito: mientras se conversa llegan mensajes y un `skip` fijo repetiría o se comería alguno. No vuelvas a traer "los primeros N": eso era lo que mostraba el arranque de la conversación en vez de lo reciente.
- **Encabezado del chat**: el nombre de un cliente es un enlace a su ficha (`Routes.panelLead`) y al lado va su teléfono. En un chat interno el nombre no enlaza (no hay ficha de cliente), pero sí muestra el teléfono.
- **Nueva** abre dos pestañas:
  - **Cliente** — alta rápida con solo nombre y teléfono (`addOwnLead`, fuente `WhatsApp`). No pedimos categoría ni ubicación a propósito: es para escribir ya. El formulario completo sigue en `sales/lead`.
  - **Mi equipo** — no crea nada; usa el teléfono del perfil de la persona. Sin teléfono aparece deshabilitado.
- **Sondeo (no hay websockets)**: la lista de conversaciones se pide cada 15 s, los mensajes del chat abierto cada 10 s y el estado de la ventana de 24 h cada 60 s. Todo se detiene con la pestaña oculta y se pide de inmediato al volver (`kadesh/utils/pageVisibility`). Antes eran 8 s, 5 s y 15 s sin pausa: unas 23 peticiones por minuto por pestaña, aunque nadie la viera. El estado puede ir cada minuto porque se vuelve a pedir en cuanto llega un mensaje de la otra persona (eso es lo que abre la ventana) y después de enviar.
- **Palomitas** (2026-11-30): lo que mandamos muestra ✓ enviado, ✓✓ entregado y ✓✓ azul leído; «no enviado» lleva el motivo de Meta. El estado lo escribe el webhook por wamid (kadesh-back `utils/whatsapp/messageStatus.ts`, solo avanza). Para no sumar peticiones, el sondeo de 10 s del chat abierto empieza en el mensaje nuestro más viejo, de los últimos 20, que aún no está leído (en vez de después del último), y así la misma petición trae su estado nuevo.
- **Invitaciones de Kadesh Pet**: las conversaciones con una veterinaria invitada desde Operaciones → Kadesh Pet → Veterinarias se llaman «Clínica · Kadesh Pet», dicen «Kadesh Pet · invitación a reclamar su ficha» y, si respondió «No me interesa», llevan la etiqueta **No le interesa** (`petPlaceId` / `petPlaceDeclined` de `whatsappConversations`). Sus respuestas caen en la misma conversación.
- **Regla de las 24 h de Meta**: si la persona no ha escrito en 24 h, en vez del cuadro de texto se ve **Iniciar conversación** (plantilla aprobada). Aplica igual a chats con clientes y a chats internos. Las plantillas de marketing las cobra Meta por mensaje.

### Quién ve qué (lo decide el backend, la UI solo lo refleja)

| Conversación                     | La ven                                           |
| -------------------------------- | ------------------------------------------------ |
| Cliente asignado a un vendedor   | Ese vendedor + admins                            |
| Cliente sin asignar              | Solo admins                                      |
| Chat interno                     | La persona + quien lo abrió + admins             |
| Número que aún no es cliente ni compañero | Solo admins, como **Número nuevo** |

**Número nuevo.** Cuando alguien que no está en Clientes ni en el equipo te escribe, su conversación aparece en la lista solo para los admins, con el nombre de perfil de WhatsApp si lo mandó (si no, el teléfono) y la etiqueta **Número nuevo · aún no es cliente**. Se le puede contestar igual (texto, archivos, y la plantilla si pasaron 24 h), siempre al número **exacto** con el que escribió. **Guardar como cliente** crea el cliente (`addOwnLead`) y **enlaza el historial que ya tenía**: la conversación pasa a ser la del cliente y deja de ser "número nuevo". Si el enlace falla, el cliente queda guardado y solo el historial previo se queda aparte (se avisa). Un vendedor no ve un número nuevo mientras siga siéndolo; cuando el admin lo guarda como cliente y se lo asigna, el vendedor sí ve **todo** el historial, porque queda enlazado al cliente.

**Asignar un chat = asignarle el cliente al vendedor** (el mismo campo del CRM). No existe una asignación propia de WhatsApp a propósito: la visibilidad ya cuelga de esa asignación y un segundo campo sería una segunda verdad. El selector **Asignado a** solo lo ve el admin; **Nadie (solo admins)** deja el chat sin dueño. En la lista, un chat sin dueño muestra **Sin asignar** solo a quien puede asignar.

### Configuración

Credenciales (Phone Number ID, WABA ID, Access Token, App Secret), guardar / probar / quitar, guía paso a paso e **Importar historial de chats**.

- **Solo se sondea mientras se espera algo de Meta**: que apruebe la plantilla de inicio (`pending`) o que llegue el primer mensaje real por el webhook. En ese caso se revisa cada 20 s con la pestaña visible. Con todo en verde no se pide nada (antes eran 20 s siempre). Guardar, probar y quitar la conexión siguen refrescando al momento.
- **El access token necesita dos permisos**: `whatsapp_business_messaging` (mandar y recibir) y `whatsapp_business_management` (crear la plantilla de inicio de conversación). Con solo el primero todo parece bien —la conexión prueba OK y los chats funcionan— pero la plantilla nunca se crea. La guía y la pista del campo Access Token deben pedir los dos.
- **La plantilla de inicio** la crea sola la primera vez que se prueba la conexión (no la redacta el usuario). Si falla, el aviso ámbar muestra **lo que respondió Meta** ("Meta respondió: …"): ese motivo no se guarda, solo llega en la respuesta de la prueba, así que se ve hasta la siguiente. No lo reemplaces por un mensaje genérico: es la única pista de por qué falló. Antes de crear la plantilla el backend comprueba que el WABA ID guardado sea de la cuenta dueña del número conectado; si no, el aviso lo dice en claro. Los demás errores traen el nombre de la cuenta de WhatsApp Business.
- **La plantilla de inicio se elige a mano, siempre** (`WhatsAppStartTemplateModal`). El botón "Iniciar conversación" abre un selector con las plantillas **aprobadas** de la cuenta, leídas en vivo de Meta (`companyWhatsappTemplates`), con sus variables y una vista previa de cómo le va a llegar. No se guarda un catálogo local a propósito: el estado de una plantilla cambia del lado de Meta y una copia se desincronizaría igual que pasó con `whatsappTemplateStatus`. Antes se mandaba siempre la plantilla de leads, que en un chat interno con el equipo sonaba a mensaje de ventas — de ahí el cambio. Como propuesta, `{{1}}` se prellena con el destinatario y `{{2}}` con la empresa, pero ambos son editables.
- **El estado de la plantilla se relee de Meta en cada prueba de conexión**, no solo por webhook. El webhook (`message_template_status_update`) es un paso manual que mucha gente no completa, y sin él la plantilla se queda en "pendiente de aprobación" para siempre aunque Meta ya la haya aprobado — que era exactamente el síntoma reportado. Por eso "Probar conexión" también sirve como "refrescar estado": si ves aprobada en WhatsApp Manager y pendiente aquí, es el botón que lo arregla. Si la plantilla ya no existe en Meta, la prueba la vuelve a crear.
- **La App de Meta tiene que estar Publicada (modo Live).** En modo Desarrollo Meta solo manda al webhook las pruebas del panel: **ningún mensaje real llega**, ni de admins ni de testers. Con todo lo demás bien (URL, token, suscripción verificada) es la causa de "escribo y no me aparece nada", y el aviso naranja de Meta en Webhooks lo dice. Es un paso de la guía (justo antes de pegar los datos); no lo quites ni lo muevas después del guardado.
- **Advertencia de exportar antes de conectar**: al mover un número a la Cloud API deja de usarse en la app normal de WhatsApp y su historial ya no se puede sacar de ahí. Está en tres sitios que deben decir lo mismo: el banner ámbar (solo mientras **no** está conectado), el paso 2 de la guía y el texto de Importar historial.
- **La Callback URL y el Verify Token nunca van en el código del front.** Se piden en vivo con `companyWhatsappWebhookInfo` (autenticada, solo para quien puede administrar el WhatsApp de la empresa; el valor sale de env vars del backend). Si esa consulta falla, la guía dice "pídeselos a tu contacto en Kadesh". El token se muestra **oculto hasta el clic**, con botón de copiar. Ocultarlo es solo para que no quede a la vista en pantalla: no es una barrera de seguridad.
- El aviso **Conexión OK** no se borra en el efecto que sincroniza el formulario. Una prueba exitosa actualiza `whatsappConnectedAt`, el refetch dispara ese efecto y antes se llevaba el mensaje al instante.

## Un solo panel de chat

`WhatsAppChatPanel` recibe `target` (`{ kind: "lead" | "team", id }`) y lo usan el tab de Chats **y** el modal de la ficha del cliente. Es a propósito: polling, plantilla de inicio, adjuntos y ventana de 24 h se comportan igual en los dos sitios. Si cambias uno, cambia el otro sin querer. El modal solo pone el marco.

`WhatsAppNewConversationModal` reutiliza `ADD_OWN_LEAD_MUTATION`, que `sales/lead` exporta en su barrel para esto.

## Copy

En UI decimos **cliente** (no "lead"), **chat**, **conversación**, **equipo**, **asignado**. Nunca `salesPerson`, `teamMember` ni ids.
