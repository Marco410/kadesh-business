# Planes (tarjetas de precios)

`PlansSection` se usa en tres lugares: la home (`#precios`), `/precios` y el panel (`/panel/clientes/planes`). Un cambio aquí se ve en los tres.

## Tarjeta del plan Gratis (2026-10-14)

En el backend el plan se llama «Free» y cuesta 0 al mes, pero es una **prueba de 7 días**. La tarjeta decía «Free» en una página en español y «$0.00 mxn /mes», que suena a gratis para siempre y chocaba con «Prueba gratuita de 7 días». Ahora:

- Nombre **Gratis**, precio **«$0 · 7 días»** y etiqueta **«Sin tarjeta»** (se oculta si es el plan actual, para no chocar con «Tu plan actual»).
- Frase principal y caja «Todo Kadesh, sin límites de funciones»: lo único que cuenta son los créditos (1 por prospecto; el resumen diario de Kadesh AI usa unos 4).
- Botón «Probar gratis 7 días» → registro, **solo para visitantes** (quien ya tiene sesión no lo ve).
- **Pendiente:** el texto de qué pasa al terminar los 7 días (cuenta y prospectos) no está publicado hasta confirmarlo.

## Funciones en 4 bloques

`PlanFeatureGroups` reemplaza los chips/filas sueltos en **todas** las tarjetas: Kadesh AI y WhatsApp Business como chips destacados, y el resto en «Encuentra clientes», «Da seguimiento», «Cierra la venta» y «Trabaja en equipo». Un bloque sin funciones incluidas no se muestra (por eso Starter no tiene «Trabaja en equipo»): así se comparan planes por créditos y por equipo, no contando chips.

**Al agregar una función nueva** (`PLAN_FEATURE_KEYS`), asígnala a un bloque en `FEATURE_GROUPS`; si no, cae en «Más funciones».

## Rediseño v2 (2026-12-22)

Las tarjetas se ven igual en los tres lugares (panel, home y `/precios`); la home y `/precios` solo ponen su encabezado y usan `PlansSection` tal cual, así que el cambio también les llega. Solo presentación: misma consulta (`SaasPlans`), mismos datos, mismo flujo a Stripe (`Routes.panelPlanSubscribe`), mismos textos.

- **Tarjetas:** superficie de 24 px, borde fino, alineadas a la izquierda. Nombre del plan en Inter Tight; frase de para quién es, en apagado.
- **Precio:** cifra grande en Inter Tight 800 (estilo `BigStat`, más chica para caber en la tarjeta) con `MXN / MES` debajo en mono. El precio tachado arriba, pequeño. El aviso del cobro anual y la línea de créditos quedan debajo, separados por una línea fina.
- **Plan resaltado:** borde de tinta de 2 px (1 px de borde + 1 px de sombra, sin mover el contenido) en el plan actual de pago; si no hay plan actual de pago, en el más vendido. «MÁS VENDIDO» y «Tu plan actual» son chips de tinta en mono. Se quitó el brillo naranja y el chip azul.
- **Botones:** un solo naranja fuerte por conjunto: la píldora partida (con flecha en círculo de tinta) del plan más vendido. Los demás son píldoras fantasma. «Plan actual» queda fantasma deshabilitado. En la tarjeta Gratis, «Probar gratis 7 días» (solo visitantes) es el `PillButton` de acento de la marca; en la home es la única acción naranja de la sección, porque ahí las tarjetas de pago no muestran botón.
- **Periodo:** selector Mensual/Anual en píldoras de tinta sobre superficie. «Ahorra 2 meses» pasa a chip verde en mono (es un ahorro; verde = ganado en la capa de color) y se quitó el emoji 🎁 (decoración).
- **Funciones:** palomita pequeña en tinta (antes círculo naranja), títulos de bloque en Inter Tight, la etiqueta «Incluido en tu prueba» en mono. El chip de WhatsApp Business usa el tinte verde de la capa de color; Kadesh AI conserva su degradado y Beta su violeta.
- **Tarjeta Gratis:** «Sin tarjeta» en chip verde mono; la caja «Todo Kadesh, sin límites de funciones» pasa de tinte naranja a `surface-2` (el naranja tenue es para dinero propio y créditos, no para un aviso).
- **Estados:** spinner en tinta; error con el tinte rojo.
