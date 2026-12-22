# Landing (home)

La home en `src/app/page.tsx` es la promesa pública: extraer leads B2B de Google Maps e INEGI y gestionarlos en el CRM. Desde el 2026-12-21 usa el **sistema de marca v2** (`DESIGN.md`, componentes en `kadesh/components/brand`). No insertes una feature nueva al inicio si el visitante aún no entiende extracción + CRM.

## Rediseño v2 (2026-12-21)

Marco sentía que el sitio «se ve hecho con IA». Se tomó lo mejor de 13 referencias y se aprobó un boceto (`.impeccable/mocks/brand-v2/`) antes de construir. Qué cambió y por qué:

- **De ~20 secciones a 11.** Cada bloque fusionado conserva los datos y los CTAs de las secciones que reemplaza; no se quitó contenido real.
- **Orden:** hero (con cifras en vivo) → problema + giros → cómo funciona + demo → costo por prospecto → plataforma → Kadesh AI → datos (bento) → para quién + crecimiento → prueba social → precios → cierre + demo agendada → FAQ → franja de referidos → footer.
- **Fusiones:**
  - `LandingStatsBand` → fila de cifras bajo el hero (en `HeroSection`). Solo aparece si el back devuelve al menos 100 negocios con teléfono y 5 ciudades: un «0+» resta más que nada.
  - `CategoriesMarqueeSection` → al final de `PainSection`.
  - `RealDataSection`, `UniqueLeadsSection` y `WhyKadeshSection` → bento en `DataSection`. Salió la tarjeta «Ahorra tiempo y dinero»: la banda de costo ya lo dice con la cifra.
  - `GrowthValueSection` → tarjeta de tinta junto a `PersonaBenefitsSection` (500 al mes, mes 1/2/6 y el cálculo del 5 %).
  - `SocialProofBanner` → `ProofSection`, junto al testimonio.
  - `FinalCTASection` → mitad izquierda de `ScheduleDemoSection` (el cierre y la demo agendada, lado a lado). Se conservan los ids `#agendar-demo` y `#cta-final`.
  - Se borraron esos archivos, `StatsCounter` y `constants.ts` (`LANDING_SECTION_IMAGES`).
- **Imágenes:** las de `public/images/sections/*.png` eran personas generadas con IA frente a pantallas con texto deformado; justo lo que hacía ver el sitio falso. Se reemplazaron por capturas reales del panel con datos ficticios en `public/images/home/` (registro en `images.ts`). La vitrina solo muestra las pestañas que tienen captura.
- **Preguntas para buscadores:** antes iban como texto pequeño encima del H2 (`SECTION_QUESTION_CLASS`), que es un kicker. Ahora abren el párrafo en negritas, seguidas de la respuesta directa (`SectionHeading question`). El texto de las preguntas es el mismo.
- **Botones:** siguen siendo solo dos acciones (`landing-cta.ts`), ahora con `PillButton`: «Probar gratis 7 días» en acento y «Agendar demo de 15 min» en `ghost`. Sobre bandas oscuras, `light`.
- **Movimiento:** se quitaron los fundidos de entrada de cada sección (framer-motion y GSAP en Kadesh AI y cierre). El único momento de autor es el de las fichas del escenario del hero (`k-chip-in`).
- **Menú:** la home usa `BrandNavigation` (píldora flotante). Las demás páginas siguen con `Navigation` hasta su paso.
- **Precios:** `PlansSection` recibió `hideHeader` para que la home ponga su encabezado v2; las tarjetas de planes siguen con los tokens del panel porque se comparten con `/precios` y el panel.
- **Botón de WhatsApp de la demo:** el texto pasó de blanco a verde oscuro: blanco sobre `#25D366` no pasaba contraste.

## Giros (marquee)

Una fila de chips con los giros de Google Maps e INEGI, al final de `PainSection`. Se desplaza despacio para poder leer el nombre (unos 32 px/s), con fundido en los dos bordes. Con `prefers-reduced-motion` se queda quieta.

## Rendimiento y accesibilidad

- El hero es **Server Component** sin GSAP: el copy debe ser visible en el primer paint (nada de fades que parten en opacity 0; retrasan LCP).
- El visual del hero es una captura real de la extracción dentro de `DeviceFrame` sobre `MediaStage`, con `priority`. En móvil el LCP es el titular (va antes que el escenario). `HeroVisual` y `HeroMapBackdrop` (el WebP animado de una interfaz dibujada) se borraron: ni la home ni `/prueba` los usan ya.
- Secciones below-the-fold se cargan con `next/dynamic` desde `page.tsx`. Onboarding (driver.js) y HeroUI solo montan en `/panel`, `/admin` y `/auth`.
- Contraste: el relleno naranja lleva texto de tinta `#141414`, no blanco (blanco sobre `#f7945e` no pasa AA). Texto chico en acento usa `accent-strong`.

## Kadesh AI (`#kadesh-ai`)

Va **después** de la vitrina de plataforma. Ahí ya vieron pipeline, cotizaciones y seguimientos; entonces tiene sentido el resumen del día.

Promesa: Kadesh AI ya conoce el negocio y propone 3 siguientes pasos (no un chat genérico). El recuadro de la derecha es un **ejemplo** sintético, etiquetado como tal.

Copy alineado con `src/components/profile/ai/README.md`: marca `Kadesh AI`; no proveedores, modelos, ni “inyectar contexto”. CTA a registro. El admin configura; el equipo lo ve en Inicio. **Está en todos los planes.** La administrada usa créditos del plan; API key propia no descuenta. El ítem del menú, los pasos y el anillo de la tarjeta usan el degradado violeta–azul (`--ai-urim-purple` / `--ai-urim-blue`, clase `ai-urim-fill`).

El hero **ya no** menciona Kadesh AI (2026-10-14): una sola promesa arriba (extracción). Kadesh AI aparece en la sección de dolor y en su propia sección, que conserva su violeta–azul (es el único bloque donde el naranja se hace a un lado).

Costo por lead y cuota Pro: `PRO_PLAN_PUBLIC` en `src/components/pricing/constants.ts` (500 créditos, ~1.60 MXN). No uses “400 leads” ni “menos de 1 MXN”.

## Hero, botones y prueba

- **Hero:** titular → subtítulo → botones → quitamiedos (mono) → frase de Alejandra García; a la derecha, el escenario; debajo, tres cifras en vivo de `landingStats` (empresas si pasan de `MIN_COMPANIES_TO_SHOW`, si no negocios con teléfono; ciudades; «< 1 min»). Se quitó la etiqueta sobre el titular (era un kicker).
- **Solo dos botones en toda la landing** (`landing-cta.ts`): «Probar gratis 7 días» (principal, al registro) y «Agendar demo de 15 min» (secundario, a `#agendar-demo`). Antes había ~9 textos distintos. El principal es `PillButton` de acento (naranja con texto de tinta) y, sobre bandas oscuras, `light`.
- **«70 créditos», nunca «70 leads»:** los créditos de la prueba sirven para extraer y para Kadesh AI; si usan la IA sacan menos de 70 prospectos.
- **Cifras:** tres (empresas, ciudades, «< 1 min para tu primera lista»). Se quitó el total de negocios en la base: para una herramienta que busca en todo Google Maps, unos miles se ven chicos.
- **Costo por prospecto:** se compara contra armar la lista a mano o comprar una base (la alternativa real del cliente), no contra Meta Ads. La comparación con Meta Ads sigue en las FAQ.
- **Giros:** una sola fila animada (con dos, en celular ocupaba media pantalla).

## Testimonios (`#testimonios`)

Solo testimonios reales y con permiso, en `testimonials.ts`. Hoy hay uno (Alejandra García), como tarjeta destacada con iniciales «AG» (no hay foto). Se quitaron los otros cuatro: no eran verificables, y Meta puede rechazar anuncios que llevan a reseñas que no se pueden comprobar. También se quitó la métrica de «35 horas ahorradas»: no la dio ella. `role` y `city` se muestran solo cuando estén confirmados. Con varios testimonios, van abiertos uno debajo de otro; sin carrusel en celular.

## Piezas compartidas con /prueba

`AiDigestCard` (tarjeta «Resumen de hoy»), `DemoPlayer`, `images.ts`, `landing-cta.ts` y `testimonials.ts` también los usa la página de anuncios `/prueba` (`kadesh/components/trial-landing`), ya en v2. Un cambio aquí cambia las dos páginas.

## Referidos

El programa completo vive en `/referidos` (`ReferralSection`). En la home solo queda `ReferralTeaserBand`, cerca del footer. La calculadora usa los precios de lista de `PRICING_PLAN_OFFERS` mientras `saasPlans` no responde: antes salía en $0 al cargar.

**`/referidos` en v2 (2026-12-21).** La página usa `BrandScope`, `BrandNavigation` y `ReferralSection` rediseñada con los componentes de `brand/`; mismo texto, mismas cifras y la misma consulta (`SaasPlans` con `useStableQuery`):

- Hero: H1 con «referidos» en serif, el párrafo, un solo `PillButton` de acento («Crear cuenta y obtener mi enlace») y a la derecha la cifra grande (`BigStat`) del porcentaje del primer pago, que sale del plan igual que el texto.
- Los tres planes en tarjetas (`PlanCommissionCard`): Starter y Agencia en `surface`, Pro en tinta con la etiqueta «Más vendido» en el acento. Los precios mensual y anual pasan a una línea en monoespaciada debajo del nombre (antes eran etiquetas de colores encima del título). El ejemplo de cada plan va en un bloque `tile` (`PlanExample`).
- «Ejemplo real de ingresos» en una tarjeta con los tres desgloses en bloques `tile`; «Potencial de ingresos» en la banda oscura con el rango en cifra grande.
- Se quitaron los emojis (💰 ⭐ 🚀 📈 💡) y los verdes, ámbar y azules por plan: el acento solo en la acción principal, la etiqueta y el dato. Se agregó un H2 solo para lectores de pantalla («Comisiones por plan») para no saltar de H1 a H3.
- `ReferralLinkSection` (el enlace del panel) no se tocó.

## Aliados

Ya no están en la home: van en el footer como «Familia Kadesh y aliados» (en medio de la página distraían a quien vino a probar). Detalle: `src/components/allies/README.md`.
