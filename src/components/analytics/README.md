# Analítica (módulo del cliente)

Sección **Analítica** del panel (`?tab=analitica`). Es un módulo de pago: `PLAN_FEATURE_KEYS.ANALYTICS` (`analytics`). Qué planes lo incluyen se decide en Operaciones → Planes → Módulos. Sin el módulo se ve el aviso de "mejora tu plan" (`FeatureLockedSection`, copy "Analítica").

## Qué muestra

Velocidad comercial **solo de la empresa de quien entra** (`companyAnalytics` en kadesh-back toma la empresa de la sesión; no acepta otra):

- Cierre: tasa de cierre, ciclo de venta, valor ganado y tratos estancados.
- Primer contacto: tiempo al primer contacto y contactados en 48 h.
- WhatsApp: tiempo de respuesta, contestados en 1 h y si los clientes contestan.
- Etapas del pipeline: entraron, avanzaron, se perdieron, días en la etapa, estancados.
- Tu equipo (solo con permiso): los mismos números por vendedor, más actividades y WhatsApp enviados.
- Tratos estancados: lista con enlace al lead.

La regla de cálculo es la misma que ve Kadesh en Operaciones → Analítica → Ventas (`utils/analytics/salesVelocity.ts` del back).

## Quién ve qué

- Permiso **Ver analítica** (`analitica.ver`): entra a la sección. Sin lista de permisos, todos.
- Permiso **Ver la analítica de todo el equipo** (`analitica.ver_equipo`): ve a todo el equipo. Sin él, solo los leads que tiene asignados (lo dice arriba de la sección). Sin lista de permisos: admin de la empresa y Gerencia.

## Ayudas

Empieza con **Cómo leer esta sección** y cada número, tarjeta y columna tiene un ícono ⓘ (`InfoTip` de `kadesh/components/shared`). Los textos están en `help.ts`, en español sencillo y hablándole a "tu equipo". Hay un tour de la sección en `onboarding/registry.ts` (`analitica`).

## Decisiones

### 2026-10-12 — Módulo propio y solo de su empresa

Kadesh vende la analítica como módulo aparte. La empresa siempre sale de la sesión para que nadie pueda pedir números de otra empresa, y el vendedor sin permiso de equipo solo ve lo suyo para no exponer el desempeño de sus compañeros.

## Rediseño v2 (2026-12-22)

Solo presentación: misma consulta `CompanyAnalytics` (una por periodo), mismas variables, mismos permisos, textos y anclas del tour (`analytics-guide`, `analytics-period`, `analytics-kpis`, `analytics-stalled`). Clases y mapa de color en `analyticsStyles.ts`.

- **Encabezado**: cuadro de 48 px verde azulado (el tono de Analítica en el menú) con `Analytics01Icon`, título en Inter Tight 800 y una línea mono con el alcance («Todo el equipo» / «Tus leads») y el periodo, sacada de la respuesta (sin petición extra). Abajo sigue la frase de alcance de siempre.
- **Cómo leer esta sección**: dejó el fondo naranja (el naranja fuerte es solo para la acción principal y esta pantalla no tiene) y pasó a tarjeta neutra con cuadro de información verde azulado; la fecha «Datos desde…» va en mono.
- **Periodo**: control segmentado en píldora; el elegido va en tinta (nunca en naranja). 44 px de alto en teléfono, 36 px desde `sm`. No hay selector de alcance: el alcance lo decide el back por permiso, por eso solo se muestra en la línea mono.
- **Números**: cada grupo (Cierre, Primer contacto, WhatsApp) es un título en Inter Tight con cuadro de 22 px y una tira con bordes finos (misma forma que la tira de Clientes): etiqueta mono con cuadro de 26 px teñido, cifra en Inter Tight y nota en mono. Colores por significado: tasa de cierre y valor ganado verde (el valor también con la cifra en verde), ciclo de venta y primer contacto azul (en curso), WhatsApp verde (el tono de su sección), estancados ámbar con la cifra en ámbar cuando hay alguno y gris si es 0 (antes era un borde ámbar).
- **Etapas del pipeline**: tabla v2 (cabecera mono sobre surface-2). Cada etapa es la píldora de su familia (`PipelineStatusDot`, mismos tonos que Clientes: gris nuevo, azul en curso, ámbar esperando, verde ganado, rojo perdido) y «Entraron» lleva una barra plana del color de la familia, relativa a la etapa con más entradas: funciona como embudo sin pedir datos nuevos. Cifras en mono; estancados > 0 en ámbar.
- **Tu equipo**: tabla v2 con avatar de iniciales teñido por persona (`DashAvatar tone="person"`, por id del usuario, el mismo color que en Usuarios y Vendedores); «Sin vendedor» en gris. Ganados > 0 en verde, estancados > 0 en ámbar.
- **Tratos estancados**: lista en tarjeta; nombre en Inter Tight, píldora de la etapa, días sin moverse en mono ámbar e iniciales del vendedor con el mismo tono que en la tabla del equipo.
- **Estados**: error en tinte rojo, carga con shimmer de 20 px de radio, sin datos en tarjeta punteada con el cuadro verde azulado.
- En teléfono (390 px) las tablas de etapas y equipo se desplazan dentro de su tarjeta (conservan los ⓘ de cada columna); la página no se desborda.
