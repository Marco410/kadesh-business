# Página de servicios (`/servicios`)

Página pública donde Marco ofrece desarrollo a la medida: sistemas, apps Android e iOS y páginas web. **No es una página de Kadesh Negocios**: vende el servicio de desarrollo, y su meta es que la visita pida un diagnóstico gratis o escriba por WhatsApp.

## Contenido

- Todo el texto vive en `constants.ts`. Si falta un dato real, se escribe como `[PENDIENTE: …]` y **se muestra en la página a propósito**, para que no salga a producción sin que se note. Hoy no queda ninguno en el texto; búscalos con `grep -rn PENDIENTE src/components/services`. Un proyecto sin captura muestra el recuadro «[PENDIENTE: captura]».
- No se inventan clientes, testimonios, cifras ni casos, y no se nombran proyectos hechos bajo NDA. El portafolio solo tiene productos propios de Kadesh.
- Tono: español de México, directo, que lo entienda alguien de 12 años. Nada de "automatización e IA para todo": el mensaje es resolver procesos reales.

## Cómo está armada

- `ServicesPage.tsx` es un componente de servidor. Solo son de cliente los botones de WhatsApp (`ServicesWhatsAppButton`), el acordeón (`FaqAccordion` de `kadesh/components/brand`) y el formulario (`DiagnosisForm`).
- La página no hace ninguna petición GraphQL al cargar. La única es la mutación `RequestServiceDiagnosis`, al enviar el formulario.
- Capturas en `public/images/servicios/` (WebP de 28–34 KB). La imagen para compartir es `og-servicios.png` (1200×630).
- Metadatos en `src/app/servicios/layout.tsx`. El JSON-LD sale de `structuredData.ts` y lo inserta `src/app/servicios/page.tsx`: un `ProfessionalService` con `priceRange` y un `OfferCatalog` con los cuatro precios «desde», y un `FAQPage` con las preguntas frecuentes. Se arma con las mismas constantes de `constants.ts` que muestra la página: al cambiar un precio o una respuesta, el JSON-LD cambia solo.
- Navegación: "Servicios" en el menú (escritorio y celular) y "Servicios de desarrollo" en el pie. También está en `sitemap.ts` y `public/llms.txt`.

## Formulario

- Reglas en `validation.ts`, copia de kadesh-back `utils/services/diagnosisRequest.ts`. **Si cambias una, cambia la otra.**
- WhatsApp: 10 dígitos de México (acepta `+52` y `521`) o `+`/`00` con la lada de otro país.
- Contra spam: campo trampa `website` oculto (si viene lleno se muestra éxito sin enviar nada) y en el back un límite de 5 envíos por IP por hora.
- Al enviar con éxito: mensaje "Listo, te escribo por WhatsApp en menos de 24 horas hábiles." y botón para abrir WhatsApp.
- Qué hace el back con la solicitud (lead en el CRM de Kadesh, espacio "Servicios de desarrollo", correo y campana): kadesh-back `utils/services/README.md`.

## Medición (píxel de Meta)

- `Lead` al enviar el formulario con éxito (`content_category` = tipo de proyecto).
- `Contact` en cada clic a WhatsApp (`placement`: `hero`, `closing`, `form_success`).
- Solo salen si la persona aceptó cookies (Consent Mode del píxel). No llevan datos personales.

## Diseño: «Carta de Marco» en la marca v2

La página sigue siendo una carta firmada por Marco, ahora con el sistema de marca v2 (`DESIGN.md`, componentes en `kadesh/components/brand`), igual que la home. Mismas secciones, mismo orden y mismo texto.

- Raíz `BrandScope product="negocios"` y menú `BrandNavigation` (la píldora flotante de la home).
- Encabezado: saludo «Hola, soy Marco.» como primera línea de la carta (texto normal, no etiqueta), título con «propio.» en serif, firma (monograma «MC», sin foto por decisión de Marco) y los dos botones. A la derecha, la captura de Kadesh Pet en un `DeviceFrame` sobre el escenario oscuro (`MediaStage`) con una ficha «Kadesh Pet · pet.kadesh.com.mx»; debajo, la línea «Sistemas que construí y opero:» con los tres nombres, que lleva a `#proyectos`.
- Problemas: lista con renglones (la libreta que reemplaza), íconos en círculos.
- «Qué hago»: bento; «Sistemas a la medida» en la tarjeta grande de tinta, apps y web a la derecha. Antes eran tres renglones iguales.
- Proyectos: bento con Kadesh Pet a lo ancho y Negocios, Food y POS debajo, tres por fila (`md:col-span-2`), cada captura en un marco de navegador sobre fondo `tile`.
- Kadesh POS (`POS_SERVICE`): después de los proyectos, la opción ya hecha para quien vende en mostrador. Captura de la caja, precio «desde», seis servicios y botón `ghost` a pos.kadesh.com.mx.
- «Cómo trabajo»: pasos numerados (aquí sí importa el orden) en tarjetas en una banda blanca.
- «Por qué confiar»: una hoja firmada sobre el lienzo.
- Paquetes: precio grande en Inter Tight, «MXN MÁS IVA» en mono, botones `ghost` («Pedir diagnóstico») para que el naranja quede en la acción principal. Debajo, soporte mensual y una tarjeta de tinta con el pago por etapas: la frase de `PACKAGES_PAYMENT_NOTE` y una barra 50/30/20 que solo la dibuja (oculta a lectores de pantalla porque la frase ya lo dice).
- FAQ con `FaqAccordion` (respuestas en el HTML aunque estén cerradas, igual que el `FAQPage` del JSON-LD). Se borró `ServicesFaq.tsx`.
- Formulario sobre banda blanca, en una hoja `canvas`. Campos con tokens `k-`, tipo de proyecto como chips (el elegido en tinta, como `ChipGroup`) pero con radios nativos para no tocar la validación ni el foco del primer error. Enviar es `PillButton` de acento.
- Cierre: banda oscura redondeada (como el cierre de la home) con el título, «— Marco» y los botones en `light` y `ghost-on-dark`.
- Botones: `PillButton`. El de WhatsApp (`ServicesWhatsAppButton`) ahora recibe `variant` y sigue mandando el evento `Contact` con su `placement`.
- Movimiento: el único momento de autor es la ficha del escenario (`k-chip-in`, el mismo de la home). Se quitó la animación de la hoja del encabezado (`services-sheet-settle`); el keyframe también se quitó de `globals.css`.

## Decisiones

### 2026-12-23: Servicios de Kadesh POS

- Marco pidió agregar los servicios del POS. Van en su propia sección y no en «Paquetes» ni en el JSON-LD de ofertas, porque es una mensualidad de un producto hecho y no un desarrollo.
- Marco pidió que también salga en «Proyectos propios»: va al final de `PORTFOLIO`, con la captura de su página de inicio (`kadesh-pos-home.webp`); la sección propia usa la de la caja (`kadesh-pos.webp`).
- Los datos salen de la landing del POS (kadesh-pos `src/components/landing/content.ts`). El precio es el del plan Básico y está escrito a mano para que la página siga sin consultar el back: **si cambia el plan, cambia `POS_SERVICE.priceFrom`.**
- «Recibos y recargas» dice que se activa a solicitud, porque Kadesh la activa tienda por tienda. No se nombran marcas (CFE, Telcel…) mientras no se revisen contra el catálogo del proveedor. Al 2026-12-23 el proveedor aún no está integrado en el back.

### 2026-12-21: Marca v2

Se migró a la marca v2 para que se vea del mismo mundo que la home aprobada. El campo naranja con hojas blancas, los botones `PRIMARY_CTA_*` de `home/landing-cta.ts` y la fuente Poppins salieron; se quedan la voz de carta, el orden y todo el texto. Las capturas son las mismas de `public/images/servicios/`.

### 2026-12-21: Rediseño

La primera versión (encabezado oscuro con brillos, píldora sobre el título, filas de tarjetas iguales con íconos y colores fuera de `DESIGN.md`) se veía hecha con IA. Se rehízo con el sistema de `DESIGN.md` y la estructura «Carta de Marco», que Marco eligió entre tres bocetos.

### 2026-12-21: Número de WhatsApp

Los botones usan el WhatsApp de soporte de Kadesh (`KADESH_SUPPORT` en `constants/support.ts`), con el mensaje "Hola Marco, vi tu página de servicios…". Si Marco quiere otro número para servicios, cámbialo en `SERVICES_WHATSAPP_URL`.

### 2026-12-21: Precios

Marco fijó los precios «desde», todos en MXN **más IVA**: página web $9,900, sistema a la medida $35,000, app móvil $60,000 y soporte mensual (después de los 30 días incluidos) $1,500 al mes. Pagos por etapas: 50% al iniciar, 30% a mitad y 20% al entregar.

- «más IVA» va junto a cada precio: comparado contra un precio con IVA, uno sin la aclaración parece más caro.
- El «desde» es el proyecto más chico que Marco acepta con gusto. No se baja para competir con precios de Facebook; el rango de presupuesto del formulario ya filtra a quien busca lo más barato.
- Sistema y app pueden salir más baratos que una agencia porque reutilizan lo que ya existe en Kadesh (usuarios, permisos, CRM, reportes, pagos, backend).
- Las cuentas de Google Play y App Store van a nombre del cliente y las paga él; queda dicho en el paquete de app.
- Años de experiencia: más de 7.

### 2026-12-21: Tiempos, código y proyectos

- Tiempos de entrega: entre 1 y 4 semanas según la complejidad.
- El código se entrega en GitHub. El servidor lo paga el cliente, o puede quedarse en el servidor de Marco con una renta mensual aparte.
- Captura de Kadesh Food tomada de la página de inicio de food.kadesh.com.mx (`public/images/servicios/kadesh-food.webp`, 800×500).
- Se quitó por ahora la tarjeta pendiente de «Kadesh POS u otros proyectos». Con tres proyectos, la cuadrícula es de dos columnas: el primer proyecto a lo ancho y debajo los otros dos. (Con la marca v2 la cuadrícula es el bento de seis columnas; ver «Diseño».)
- Las tres capturas de proyectos son ahora la página de inicio (el hero) de cada producto en producción, tomadas a 1440×900 y recortadas a 800×500, sin la burbuja de WhatsApp. Así se ven iguales entre sí y muestran la cara pública de cada producto, no una pantalla interna del panel. En Negocios se tomó el momento en que la demo ya muestra los 12 leads.
- Kadesh Pet va primero (tarjeta ancha y captura principal del encabezado), luego Negocios y Food, por decisión de Marco. El orden sale de `PORTFOLIO` en `constants.ts`.

### 2026-12-21: Precios y preguntas en el JSON-LD (GEO)

- Los buscadores con IA (ChatGPT, Perplexity, Google AI) responden mejor «¿cuánto cuesta…?» y «¿cuánto tarda…?» si la página trae los datos estructurados. Por eso los precios van como ofertas y las preguntas como `FAQPage`. Google casi no muestra preguntas frecuentes como resultado enriquecido desde 2023, pero el marcado sigue siendo válido y otros motores lo leen.
- Los precios usan `minPrice` («desde») con `valueAddedTaxIncluded: false`, porque son más IVA. El soporte lleva `unitCode: "MON"` (por mes).
- El fundador lleva `sameAs` con el LinkedIn de Marco (`SIGNATURE.linkedinUrl`), para que las IA puedan confirmar que hay una persona real detrás. Marco decidió no agregar GitHub.
