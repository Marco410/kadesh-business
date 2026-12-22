# Página /prueba (solo anuncios)

Landing para el tráfico de Meta Ads. A diferencia de la home: **sin menú, sin enlaces a otros productos y una sola acción** (crear la cuenta gratis). La demo por WhatsApp queda como enlace secundario en el cierre. No se indexa (`robots: noindex`) ni va en el sitemap: repite el contenido de la home.

## Estructura (9 secciones, marca v2)

Desde 2026-12-21 la página usa el sistema de marca v2 (`DESIGN.md`, `kadesh/components/brand`), igual que la home: `BrandScope product="negocios"`, tokens `k-`, Inter Tight en títulos y `PillButton`.

Encabezado mínimo (solo logo + «¿Ya tienes cuenta? Inicia sesión», sin menú) → hero → dolor → cómo funciona (3 pasos + demo interactiva de la home) → qué recibes en cada prospecto → más que una lista (CRM + tarjeta «Resumen de hoy» de Kadesh AI) → testimonios → precio → preguntas frecuentes → cierre en banda oscura → footer mínimo. En celular hay una barra fija abajo con «Probar gratis 7 días».

- **Hero:** lo mismo que la home: la captura real de la extracción (`HOME_SHOTS.extraction`) en `MediaStage` + `DeviceFrame` con tres fichas de datos. Sustituye a `HeroVisual` (un WebP animado de una interfaz dibujada, no del producto). Las fichas que se asientan al cargar (`k-chip-in`) son el único movimiento de autor de la página.
- **Titular:** la última palabra de `TRIAL_HEADLINES[angulo]` va en la serif de acento (`splitLastWord`); el texto del titular no cambia.
- **Qué recibes:** la ficha real de un prospecto (`HOME_SHOTS.leadDetail`, captura del panel con datos ficticios) en un marco de navegador, junto a la lista de campos.
- **Testimonios:** `TrialTestimonials` (v2, mismo diseño que la prueba social de la home) lee `TESTIMONIALS`; ya no usa el `TestimonialsSection` v1 de la home.
- **Preguntas frecuentes:** `FaqAccordion` de marca (la primera abierta). Las respuestas siguen en el HTML aunque estén cerradas. Antes era `<details>`.
- **Barra fija en celular** (`StickyTrialBar`): se oculta mientras el hero está en pantalla (el hero ya tiene su botón; así nunca hay dos botones de prueba a la vista) y aparece al bajar. Va en tinta, no en acento: es parte del marco de la página, como el menú.
- **Botones:** el mismo `TRIAL_CTA_HREF` (`/auth/register`) en el hero, en «Probarlo ahora gratis», en el precio, en el cierre y en la barra. La demo por WhatsApp sigue como enlace secundario en el cierre.

Reutiliza de `kadesh/components/home`: `AiDigestCard`, `DemoPlayer`, `HOME_SHOTS` (extracción y ficha del prospecto), los textos y la ruta de `landing-cta.ts`, las cifras de `landing-stats.ts` y los testimonios de `testimonials.ts`. Si cambias esas piezas, cambian en las dos páginas.

## Titular por anuncio (`?angulo=`)

Lo que promete el anuncio debe repetirse en el titular. Cada anuncio apunta a su variante:

| Ángulo del anuncio | URL |
| --- | --- |
| Genérico | `/prueba` |
| Grabación del Radar | `/prueba?angulo=radar` |
| Bases de Excel que no contestan | `/prueba?angulo=bases` |
| CRM por vendedor | `/prueba?angulo=crm` |
| Kadesh AI | `/prueba?angulo=ia` |
| Prospectar otras ciudades | `/prueba?angulo=ciudades` |

Un valor desconocido cae en el genérico. Los `utm_*` del anuncio siguen funcionando: `AttributionTracker` guarda la primera visita (incluida la ruta `/prueba`) y llega al registro.

## Copy

- «70 créditos», no «70 leads»: los créditos sirven para extraer y para Kadesh AI.
- Las preguntas frecuentes son solo objeciones y van en acordeón (`FaqAccordion`): son respaldo, no el argumento.
- **Pendiente:** la pregunta «¿Qué pasa al terminar los 7 días?» no está publicada hasta confirmar qué pasa con la cuenta y los prospectos. Cuando se confirme, agrégala en `TRIAL_FAQ` (`constants.ts`).
- Testimonios: solo reales y con permiso (ver `src/components/home/README.md`).

## Medición

El evento `CompleteRegistration` del píxel se dispara al terminar el registro (`kadesh/utils/facebook-pixel`), no en esta página: el botón lleva directo a `/auth/register`.
