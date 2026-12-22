# Kadesh AI (panel)

Pantalla de empresa en `/panel?tab=ai` (`Routes.panelAi`).

## Acceso

- Ver la tab: `ai.ver`. Sin lista de permisos (legado): solo admin de empresa / plataforma (`canManageCompanyAi`).
- Tab **Configuración** y mutaciones de proveedor/key: `ai.configurar` (mismo fallback de legado).
- Quien solo tiene `ai.ver` ve Dashboard e Información; no la config. Catálogo: `usuarios/README.md`.

Marca en UI: `KADESH_URIM_AI_NAME` (`"Kadesh AI"`). No mostrar proveedor ni modelo al usuario en mensajes de éxito (p. ej. prueba de conexión: `"Conexión OK con Kadesh AI"`).

Color seleccionado: el mismo degradado violeta–azul de los chips de marketing (`ai-urim-fill`). Desde el rediseño v2 (ver abajo) solo lo usan el ítem del menú lateral, la marca del encabezado y la acción «activar / generar» de cada estado; la tab activa va en tinta.

No reexportes componentes React desde `index.ts` (rompe el language service). Importa archivos: `kadesh/components/profile/ai/AiSection`. El barrel solo exporta constants, queries y `useCompanyAiLive`.

Visuales compartidos en `AiVisuals.tsx`: `AiMeter` (barra violeta plana), `AiSegmentMeter` (puntos de una pregunta), `PillarStateIcon`, `AiKindTile` / `AiKindLabel`, `AiCard` / `AiCardHeader`, `AiActionLinkButton`, `AiThinking` y `AiSpinner`. Clases y mapa de colores en `aiStyles.ts`.

## Tabs (`AiSection`)

1. **Dashboard** — de arriba abajo:
   - `AiOverviewCard`: **qué hace la IA y en qué va**. Estado (Activa / Falta probar la conexión / Sin activar) y el flujo en 3 pasos, cada uno con su dato real: _Conoce tu negocio_ (medidor %), _Revisa tu pipeline_ (pendientes de hoy), _Te dice qué hacer_ (pasos listos o por generar). El único botón grande es activar/probar; completar el perfil es un enlace dentro del paso 1.
   - Columna izquierda: `AiTodayCard` (resumen del día) y `AiRecommendationsCard`. Columna derecha: `AiCompanyKnowledgeCard` (lo que ya sabe, fija al hacer scroll).
2. **Información** — paso a paso, una pregunta a la vez (`AiCompanyInfoTab`). Arriba: “N de 4 respondidas” con medidor y un stepper Qué / Quién / Cuánto / Cómo; cada pregunta **guardada con texto** lleva check verde, y un punto naranja marca cambios sin guardar. Por paso: la pregunta en grande (`question`), ejemplo como placeholder (`example`), medidor de “nivel de detalle” (misma regla de longitud que el backend) y a la derecha qué mencionar (`PILLAR_GUIDE_POINTS`) o, si el brief de IA está vigente para esa respuesta, “Kadesh AI aún no sabe” con sus huecos. Botón principal: “Guardar y seguir” / “Siguiente” / “Saltar por ahora”; en la última, “Guardar y terminar”. Desde el Dashboard se puede abrir directo en una pregunta (`initialStep`); sin paso, abre en la primera sin responder. Logo, colores, contacto y términos se quedan en Datos del perfil.
3. **Configuración** — modalidad BYOK vs administrado, créditos, API key, probar conexión (`AiSettingsSection`). En administrado, el saldo explica cobro y tope **sin jerga**: 1 crédito = 1,000 tokens (lo que escribe la IA cuenta ×5; un digest típico son 4 créditos); tope de 15 consultas/minuto y 500/día. Nunca digas “rate limit”, RPM ni el fallback de modelos. Si el cupo se llena: espera o pasa a API key propia. Números en `constants.ts`, alineados con kadesh-back. En marketing (`KADESH_AI_CREDIT_HINT`) di lo mismo: misma bolsa que extraer leads; Pro/Agencia = más créditos, no otra IA. No inventes un tope de IA distinto al backend.

   **BYOK:** al elegir “API key propia”, formulario y guía van **a mitades** (50/50): izquierda proveedor/key/modelo/guardar, derecha `ByokApiKeyGuide`. En móvil, formulario arriba y guía abajo. Claude, OpenAI y Gemini, cada uno con 3 pasos y enlace a su consola. Clic en **toda la tarjeta** elige el proveedor (el texto “Elegir” es solo la señal); el enlace a la consola sigue aparte. Copy y URLs en `AI_PROVIDER_KEY_GUIDES`. No prometas precios ni cupos de esos proveedores; el cobro es de su cuenta, no créditos Kadesh. En mensajes de éxito de conexión sigue sin nombrarse el proveedor.

**Tab por defecto (una sola vez al entrar):**

- IA **no configurada** → Configuración.
- IA **configurada** (`isCompanyAiConfigured`: managed, o BYOK con `aiApiKeyPreview`) → Dashboard.

No cambies de tab después de guardar. `configured` ≠ `isAiLive`: live exige además un `connection_test` exitoso. El digest, el playbook y el brief de empresa se piden al modelo solo si `isAiLive`.

## Tutorial guiado

El tour `ai` (`onboarding/registry.ts`) recorre encabezado y las tres tabs con anclas `data-tour="ai-header"`, `ai-tabs` y `ai-tab-<key>`; abre desde el botón "Tutorial" del panel. Solo resalta elementos siempre visibles: no cambia de tab. Mismo tono y prohibiciones de copy que esta pantalla (sin proveedor, modelo ni jerga). Si agregas una tab, agrégala al tour.

## Copy: la IA ya conoce el negocio

Al usuario: Kadesh **ya sabe** de su empresa por lo que van capturando (perfil / Información) y por cómo usan el SaaS.

**Nunca** digas que el contexto se reenvía, se inyecta o “alimenta cada llamada / cada respuesta”. Eso es detalle de implementación.

Misma regla en `ProfileCompanySection` (bloque Información del perfil) y en la tarjeta “Contexto de tu negocio” de Configuración. Los campos y labels canónicos están en `ONBOARDING_CONTEXT_FIELDS`.

## Landing

La sección `#kadesh-ai` (`KadeshAiSection` en home, después de la vitrina de plataforma) explica el mismo flujo: perfil → pipeline → 3 pasos de hoy. El mock del resumen es **ejemplo**, no datos reales. Misma marca y mismas prohibiciones de copy. CTA a registro.

## Motion

Corporate, igual que dashboard, perfil y CRM: 280 ms, `cubic-bezier(0.2, 0, 0, 1)`, subida de 12 px. Tokens en `motion.ts`.

- Encabezado y tablist entran en fade-up. La tab activa usa `layoutId` con el degradado `ai-urim-fill`; el contenido de cada tab entra/sale con `AnimatePresence` (wait).
- Dashboard anima la cabecera y las **dos columnas** (digest+recs vs conocimiento), no cada tarjeta suelta. Señales, pasos, recomendaciones y pilares entran en cascada corta. Los medidores crecen una vez (600 ms).
- Información: cada pregunta entra/sale con un desliz horizontal corto (`AnimatePresence` wait). El aviso de “Listo” aparece con fade.
- Mientras la IA genera, `AiThinking` muestra lo que está haciendo como checklist que avanza solo y se queda en el último paso hasta que llega la respuesta. Sustituye a los esqueletos grises.
- Configuración: contexto y formulario en cascada. Las dos modalidades de pago se animan como **un grupo** (`h-full` en cada radio). BYOK: las tres guías de proveedor en cascada.
- Respeta `prefers-reduced-motion`: solo opacity, sin y ni layoutId.

## Lo que sabe de la empresa (columna derecha)

Por cada pilar (Qué, Quién, Cuánto, Cómo): **estado** (check verde _Completo_, ámbar _Falta afinar_, gris _Sin responder_; siempre ícono + texto, nunca solo color), un medidor de 3 segmentos, el **resumen** y, plegado en “Para afinar (n)”, los huecos exactos con enlace a esa pregunta. Una pregunta vacía no repite “Todavía no…”: muestra la pregunta y “Responder”. Arriba: “N de 4 preguntas respondidas · conoce tu negocio al X%”.

**Cómo se calcula el %** (`companyKnowledge.ts`): cada pregunta vale 3 puntos (los 3 de `PILLAR_GUIDE_POINTS`). Vacía = 0; con texto, cada hueco resta un punto, sin bajar de 1. % = puntos / 12. Los huecos salen del brief de IA si sigue vigente para esa respuesta; si no, de la regla de longitud (la misma que `fallbackCompanyBriefPillars` en kadesh-back).

**Brief vigente por pregunta** (`useCompanyKnowledge`): el `sourceHash` del brief es el texto de las 4 respuestas unido con `\n---\n` (igual que kadesh-back). Si una respuesta cambió desde el brief, esa pregunta usa la lectura local hasta que se regenere: nunca mostramos huecos de un texto viejo.

**Cuándo se regenera**: al abrir el Dashboard, si no hay brief (y el perfil tiene texto) o si el perfil cambió desde el último (`force: true`; el backend no cobra si el hash coincide). Una vez por montaje, sin reintento en bucle. Datos del perfil sigue regenerando al guardar.

> Decisión (2026-10-28): Información ya **no** regenera al guardar. Con el paso a paso se guarda pregunta por pregunta y eso serían hasta 4 llamadas al modelo (créditos en administrado) por una sola sesión de llenado. Regenerar al ver el Dashboard cuesta una sola llamada y llega a tiempo, porque el brief solo se muestra ahí.

## Recomendaciones

Heurísticas inmediatas desde onboarding + nichos (`profileRecommendations.ts`). Si la IA está live, pueden pedir un playbook cacheado (`aiPlaybook` / `generateAiPlaybook` en el backend). El playbook sustituye las heurísticas cuando existe.

Se muestran como **tarjetas sin número** en rejilla de 2 (son consejos, no pasos en orden), cada una con tipo e ícono. Subtítulo: “Escritas por Kadesh AI · fecha” o “Sugerencias según tu perfil”. Sin perfil ni nichos: estado vacío con “Responder preguntas”. Lo que falta del perfil **no** va como recomendación: ya lo muestran los checks de “Lo que sabe”.

## Tipo de cada acción

`classifyAiAction` (`actionKinds.ts`) le pone tipo a cada paso del digest y a cada recomendación leyendo título y detalle: Seguimiento, Cotización, Reactivar, Calificar, Primer contacto, Prospección, Perfil, Mensaje o “Siguiente paso”. El tipo da ícono, etiqueta y a dónde ir (calendario, cotizaciones, clientes, extracción o la tab Información). El enlace solo aparece si la persona puede abrir esa pantalla (`canAccessNavTab`, vía `navCtx` que pasa `PanelControlSection`). Si el patrón no reconoce el texto, queda “Siguiente paso” sin enlace: mejor sin botón que un botón equivocado.

## Digest diario

`DailyDigestCard` vive en **Inicio** (`CompanyDashboard`). En esta tab, el digest es `AiTodayCard`. Ambos usan `useDailyDigest` (query, generar, créditos), así que se comportan igual. Desde el rediseño v2 de Inicio (2026-12-21) se ven distinto: Inicio lista los pasos en renglones con divisores y esta tab sigue con `AiStepTimeline` hasta que migre. No quitarlo de Inicio. Cache por día en backend.

`AiTodayCard` tiene dos bloques:

1. **Lo que revisa en tu pipeline**: 4 números del CRM, en el orden en que el backend los prioriza (`AI_PIPELINE_SIGNALS`): seguimientos vencidos, cotizaciones sin respuesta, sin primer contacto, leads fríos (`AI_COLD_LEAD_DAYS`, igual que `COLD_LEAD_DAYS` en kadesh-back). Los filtros de `useAiPipelineSignals` copian los de `gatherDailyDigestSnapshot`. No usan la IA: se ven aunque esté apagada, que es justo lo que explica qué hará. La primera señal con pendientes se resalta con “Empieza aquí”.
2. **Tus 3 pasos para hoy**: línea de tiempo numerada (tipo, título, detalle, enlace). Sin IA live: vista previa borrosa con candado y botón de activar/probar. Generando: `AiThinking`.

Por qué tarjetas de número y no una gráfica de barras: los conteos tienen escalas muy distintas (miles de leads sin contacto vs. 3 seguimientos) y una barra haría invisibles justo los más urgentes.

## Backend

GraphQL en kadesh-back: `dailyDigest` / `generateDailyDigest`, `aiPlaybook` / `generateAiPlaybook`, `companyAiBrief` / `generateCompanyAiBrief`. Tras añadir campos, hay que reiniciar el API.

## Rediseño v2 (2026-12-22)

La sección pasa al estilo v2 del panel con la capa de color (DESIGN.md → «Capa de color»). Es solo presentación: **no cambió ninguna consulta**, variable, mutación, llamada a la IA, cobro de créditos, regeneración automática del brief, permiso, ruta, evento ni ancla del tutorial (`ai-header`, `ai-tabs`, `ai-tab-*`; `pnpm check:tours` pasa). Mismas peticiones: Dashboard 16 al cargar (incl. los `RemainingCredits` de siempre), Información 2, Configuración 3, Inicio 12. Clases en `aiStyles.ts` (extiende `clientesStyles.ts`, `detailLeadStyles.ts` y `workspaceStyles.ts`).

- **Degradado de Kadesh AI, poco y con sentido.** Es el único degradado del panel. Va en la marca del encabezado (cuadro de 48 px, 40 en teléfono, como `ToneIcon size="page"`), en el ícono de las tarjetas (destellos en degradado sobre violeta tenue) y en la acción «Activar Kadesh AI / Probar conexión» o «Generar mis 3 pasos de hoy» del estado que toque. Las otras acciones de IA del mismo estado («Activar» dentro de la vista bloqueada, «Pedir a Kadesh AI», «Regenerar») son píldoras con borde, para no repetir el degradado. Se quitaron el brillo violeta del tope de la tarjeta de resumen, las sombras de color y los círculos numerados en degradado.
- **Encabezado:** marca + «Kadesh AI» en Inter Tight 800 y debajo el estado en vivo como píldora teñida (Activa verde, Falta probar la conexión ámbar, Sin activar gris) más la modalidad en mono (API key propia / Administrado por Kadesh). Sale de `useCompanyAiLive`, la consulta estable que la sección ya hacía: no agrega petición. Por eso la píldora de estado se quitó de la tarjeta «Así te ayuda»: decía lo mismo dos veces.
- **Sub-tabs** como píldoras segmentadas con la activa en tinta (antes, degradado con `layoutId`). En teléfono cada una mide lo que su texto y sin ícono, para que «Configuración» quepa en 390 px.
- **Tarjetas:** superficie de 20 px con línea fina, título en mono con cuadro de 22 px. Bloques internos (pasos del flujo, señales, guía, saldo) en surface-2 de 16 px.
- **Señales del pipeline:** contadores con el cuadro y la cifra en el tono del tipo de acción que las resuelve; la primera con pendientes («Empieza aquí», chip mono violeta) lleva borde de tinta. La prioridad va en chip mono adaptado de «alta roja, media ámbar, baja gris»: prioridad 1 rojo, 2 ámbar, 3 y 4 gris. Con 0 pendientes la cifra queda en gris.
- **Pasos y recomendaciones:** renglones con divisores, cuadro teñido de 32 px con el ícono del tipo, «01 · SEGUIMIENTO» en mono (el tipo en su tono), título en Inter Tight, detalle desplegable y enlace en tinta. Las recomendaciones siguen sin número y en dos columnas desde `sm`. `AiStepTimeline` es ahora la misma lista que usa Inicio (`DailyDigestCard`), así ambas pantallas se ven igual.
- **Lo que sabe:** estado de cada pregunta en círculo y chip teñidos (Completo verde, Falta afinar ámbar, Sin responder gris), medidor de segmentos y barra de avance en violeta plano; «Editar», «Responder» y «Agregarlo» en tinta.
- **Información:** stepper con la pregunta actual en borde de tinta, número en círculo de tinta, respondida en verde y cambios sin guardar con punto ámbar (antes naranja: el naranja es de la acción principal). Pregunta en Inter Tight, textarea de 16 px de radio, «Sin guardar» ámbar y «Guardada» verde como chips. «Guardar y seguir» es el único naranja fuerte de la pantalla; «Anterior» y «Saltar por ahora» van con borde.
- **Configuración:** contexto con chip Completo verde / Falta afinar ámbar y lo que falta como chips ámbar. Modalidad de pago como tarjetas con radio en tinta. Etiquetas en mono, campos de 44 px; la API key y el modelo en mono. Junto a «API key», chip de estado: Guardada verde / Sin API key ámbar; el resultado de la prueba va en aviso verde o rojo. La key sigue enmascarada (`password` y solo `aiApiKeyPreview` del back). Guía BYOK: tarjeta elegida con borde de tinta y chip «Elegido» en tinta, pasos con círculos de tinta numerados, enlace a la consola en tinta. «Guardar configuración» es el naranja de la pantalla. «Comprar créditos» pasó a enlace de tinta.
- **Movimiento:** se quitaron las cascadas de tarjetas y listas, la barra que crece y el `layoutId` de la tab. Quedan el fundido al cambiar de tab, el desliz corto entre preguntas de Información y los cargadores (que se detienen con movimiento reducido).

**Mapa de colores por tipo de acción** (`AI_KIND_TONE`, mismas familias que `EVENT_TONES`):

| Tipo | Tono | Por qué |
|---|---|---|
| Seguimiento | verde azulado | evento de seguimiento |
| Cotización | azul | propuesta enviada / en curso |
| Reactivar | ámbar | esperando al cliente |
| Primer contacto | naranja tenue | actividad |
| Prospección | naranja tenue | Extracción |
| Calificar | gris | seleccionar / descartar |
| Mensaje | verde | WhatsApp |
| Perfil, Siguiente paso | violeta | lo propone la IA |

**Lo que no aplica:** los pasos y recomendaciones solo traen título y detalle, sin cliente, etapa ni prioridad, así que no hay nombres de lead como enlace ni píldoras de etapa (no se agregaron campos a las consultas). No hay botón de copiar en ningún texto de esta sección; `ExpandableCopy` es un «Ver más» (ahora en tinta, también en Inicio).
