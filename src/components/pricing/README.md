# Precios (`/precios`)

Al entrar, lo primero es **la comparativa de planes** (`LandingPricingSection variant="page"`), no un hero. El H1 vive en esa sección. Debajo: valor, FAQ y CTA.

## Marca v2 (2026-12-21)

`/precios` usa el sistema de marca v2 (`DESIGN.md`), como la home:

- `PreciosPage` es componente de servidor dentro de `BrandScope`, con `BrandNavigation`. Solo son de cliente los planes y el acordeón. El JSON-LD (`buildPreciosStructuredData`) no cambió.
- Encabezado: H1 «Planes y precios de KADESH Negocios» (con «precios» en serif) a la izquierda y el mismo subtítulo a la derecha. Lo pinta `LandingPricingSection variant="page"`; `PlansSection` va con `hideHeader`, igual que en la home, así que las tarjetas de planes se ven igual que en la home y en el panel (siguen con los tokens `--dash-*`). La consulta `SaasPlans` es la misma de antes (`useStableQuery`).
- «Qué incluye cada plan de KADESH»: el H2 ya no está oculto; los tres puntos pasan de tarjetas iguales a renglones (título a la izquierda, texto a la derecha) sobre banda blanca.
- FAQ con `FaqAccordion` (sin framer-motion; las respuestas quedan en el HTML aunque estén cerradas y coinciden con el `FAQPage`). Se conserva el id `#preguntas-precios`.
- Cierre: banda oscura redondeada con «Empezar gratis» (`light`, a registro) y «Conocer KADESH» (`ghost-on-dark`). Mismos destinos (`Routes.auth.register`, `Routes.conocenos`). Se quitó el degradado del fondo.

**Montos de lista:** Starter 399 / Pro 799 / Agencia 1,999 MXN al mes. Anual = 2 meses de descuento. El tachado en vista anual es el **precio mensual vigente**, no un `costOld` inflado (eso se leía 50% off). No cambies esos montos en el front si Stripe/el API siguen cobrando lo mismo.

**Kadesh AI** (`key: kadesh_ai`) va primero en cada tarjeta y se pinta con el degradado violeta–azul (`ai-urim-fill`). Está en todos los planes. Tooltip y FAQ: la modalidad administrada usa **los mismos créditos** que extraer leads (~4 por resumen del día); con API key no descuenta. Pro/Agencia se venden por **más créditos** (más margen para extraer y para la IA), no por una IA distinta. Copy: `KADESH_AI_CREDIT_HINT`.

Cifras Pro para comparativas: `PRO_PLAN_PUBLIC` (500 créditos, ~1.60 MXN/lead). No digas “menos de 1 MXN” ni “400 leads”.

Copy de features no-AI: nombre y descripción salen del API.
