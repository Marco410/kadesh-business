---
name: Kadesh
description: Sistema de marca v2 de Kadesh (Negocios, Pet, Food y POS). Un núcleo común y un color de acento por producto.
version: 2
colors:
  canvas: "#f6f5f3"
  surface: "#ffffff"
  tile: "#efedea"
  ink: "#141414"
  ink-body: "#3b3b3b"
  ink-muted: "#6b6b6b"
  line: "#e4e1dc"
  stage: "#161412"
  night-canvas: "#0e0e0e"
  night-surface: "#181818"
  night-tile: "#1f1f1f"
  night-ink: "#f4f2ef"
  night-ink-body: "#cfccc8"
  night-ink-muted: "#9a9793"
  night-line: "#2c2c2c"
  negocios-accent: "#f7945e"
  negocios-accent-strong: "#a8561f"
  negocios-accent-text: "#b55e22"
  negocios-accent-soft: "#fff1e6"
  pet-accent: "#216bfa"
  pet-accent-strong: "#1550c4"
  food-accent: "#5aa469"
  food-accent-strong: "#2f7a43"
  ai-purple: "#8b5cf6"
  ai-blue: "#38bdf8"
typography:
  display:
    fontFamily: "Inter Tight, Inter, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 4.4rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Inter Tight, Inter, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.2vw, 3.4rem)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  tile-title:
    fontFamily: "Inter Tight, Inter, system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  accent-word:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontStyle: "italic"
    fontWeight: 400
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  meta:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.72rem"
    fontWeight: 500
    letterSpacing: "0.06em"
    textTransform: "uppercase"
rounded:
  stage: "32px"
  card: "24px"
  chip-card: "20px"
  control: "9999px"
spacing:
  section: "72px / 120px (phone / desktop)"
  band: "24px / 40px"
  container: "1240px, padding 16px / 24px"
components:
  pill-button-accent:
    backgroundColor: "{colors.negocios-accent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "56px (sm 44px)"
    arrowDot: "ink circle 44px, white arrow"
  pill-button-ghost:
    border: "1.5px {colors.line}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
  media-stage:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.stage}"
    glow: "radial accent 34% from top right"
  data-chip:
    backgroundColor: "rgba(255,255,255,0.85) + blur 12px"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
---

# Kadesh — sistema de marca v2

Un solo Kadesh para todos los productos: **Negocios** (este repo), **Pet** (kadesh-landing y kadesh-pet-mobile), **Food** (kadesh-food-front) y **POS** (kadesh-pos). Comparten núcleo (lienzo, tinta, tipografía, radios, componentes) y cada uno tiene **un color de acento**. Se construyó a partir de 13 referencias (Orra, Tripoo, HALO, Snack Club, Velora, SkyVista, VYRA, BuildPro, Meat Bari…) para dejar de verse «hecho con IA».

**Estado (2026-12-21):** todas las páginas públicas de Negocios ya usan v2: home, `/precios`, `/servicios`, `/conocenos`, `/contacto`, `/referidos`, `/clientes-para-*`, blog, `/novedades`, `/prueba`, legales, `/eliminacion-de-datos` y la 404. Siguen en v1 las secciones internas del panel (`/panel`, `/admin`; el marco ya es v2), `/auth/*`, `/cotizacion/[slug]` y las tarjetas de planes (`PlansSection`, compartidas con el panel) (sección «Transición» al final). Pet, Food y POS migran después, cada uno en su repo.

## Overview

Producto real en escena, sobre un lienzo cálido y tranquilo. La tinta es el segundo color; el acento del producto se usa poco: la acción principal, una palabra del título y un dato.

Las ocho reglas que salen de las referencias:

1. **Producto en escena.** Un escenario oscuro y muy redondeado (32 px) con una captura real dentro de un dispositivo y hasta tres fichas de datos flotando encima.
2. **Botón píldora partido.** Texto a la izquierda y un círculo de tinta con flecha a la derecha, que gira al pasar el mouse.
3. **Tinta como segundo color.** Chip seleccionado, pestaña activa y menú en negro sólido (blanco en oscuro). El acento queda para la acción principal.
4. **Titulares pesados con una palabra en serif.** Inter Tight 700–800 muy apretada; como máximo una palabra por sección en Instrument Serif itálica, en el acento. Nunca en el cuerpo.
5. **Cifras grandes** para un dato real por bloque ($1.60 por prospecto, 500 al mes).
6. **Lienzo tranquilo.** Blanco hueso `#f6f5f3`, tarjetas blancas con sombra muy suave, aire generoso y sin degradados de fondo por todas partes.
7. **Meta en monoespaciada** para datos y especificaciones (`7 DÍAS GRATIS · 70 CRÉDITOS`), pequeña y apagada.
8. **Bento** en vez de filas de tarjetas iguales con ícono.

## Colors

Los tokens viven en `src/app/globals.css` (bloque «Kadesh brand v2») como variables `--k-*`, y Tailwind los expone con el prefijo `k-`: `bg-k-canvas`, `text-k-ink`, `border-k-line`, `bg-k-accent`, `text-k-accent-text`… Cambian solos con `.dark`; no hace falta repetir `dark:`.

**Núcleo**

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `canvas` | `#f6f5f3` | `#0e0e0e` | Fondo de página |
| `surface` | `#ffffff` | `#181818` | Tarjetas, bandas blancas |
| `tile` | `#efedea` | `#1f1f1f` | Grupo de chips, bloques secundarios |
| `ink` | `#141414` | `#f4f2ef` | Títulos, chip seleccionado, tarjeta de tinta |
| `ink-body` | `#3b3b3b` | `#cfccc8` | Texto |
| `ink-muted` | `#6b6b6b` | `#9a9793` | Notas, meta |
| `line` | `#e4e1dc` | `#2c2c2c` | Bordes |
| `stage` | `#161412` | `#1b1816` | Escenario del producto |

**Acento por producto.** Se elige con `data-product` en cualquier ancestro (`BrandScope` lo pone).

| Producto | `accent` (relleno) | `accent-strong` (texto chico, foco) | `accent-text` (palabra serif, cifras) | `accent-soft` |
|---|---|---|---|---|
| Negocios | `#f7945e` | `#a8561f` | `#b55e22` | `#fff1e6` |
| Pet | `#216bfa` | `#1550c4` | `#1a5ce0` | `#eaf1ff` |
| Food | `#5aa469` | `#2f7a43` | `#2f7a43` | `#ecf6ee` |
| POS | por definir (usa el naranja de Negocios mientras tanto) | | | |

En oscuro, `accent-strong` y `accent-text` se aclaran (Negocios `#ffa366`). `accent-deep` no cambia nunca: es para íconos sobre superficies que siempre son blancas (fichas de datos).

**Contraste.** El relleno de acento siempre lleva texto de tinta `#141414` (8:1 en Negocios); blanco sobre `#f7945e` no pasa AA. `accent-text` es solo para texto grande (≥ 24 px). Texto chico en acento: `accent-strong`.

**Kadesh AI** conserva su degradado violeta `#8b5cf6` → azul `#38bdf8` (`ai-urim-fill`, `ai-live-ring`). Es el único lugar donde el acento del producto se hace a un lado; no se usa en CTAs de registro, precios ni extracción.

## Typography

Se cargan con `next/font` en `src/app/layout.tsx`:

- **Inter Tight** (`font-k-display`): titulares, botones, cifras, títulos de tarjeta. Display 800, `-0.035em`, interlineado 0.98, `text-balance`. Títulos 700, `-0.03em`.
- **Instrument Serif itálica** (`font-k-accent`): una palabra por título, con el componente `Accent`.
- **Inter** (`font-k-body`, también `font-dash` en los paneles): cuerpo a 18 px, interlineado 1.6, medida 56–65ch.
- **JetBrains Mono** (`font-k-mono`): solo datos, medidas y especificaciones (`MonoMeta`), 0.72rem, mayúsculas, `0.06em`. Nunca como etiqueta encima de un título.

Poppins sigue cargada sin precarga para las páginas en v1; se quita cuando la última migre. La escala del usuario (`--kadesh-font-scale`) sigue funcionando.

**Preguntas para buscadores y motores de IA.** La pregunta de cada sección (`¿Cuánto cuesta…?`) abre el párrafo en negritas, seguida de la respuesta directa. Ya no va como texto pequeño encima del H2: eso era un kicker. `SectionHeading` lo hace con la prop `question`.

## Layout

- **Contenedor** `max-w-[77.5rem]` (1240 px), `px-4 sm:px-6` (`Container`).
- **Ritmo:** secciones `py-18 lg:py-30` (`Section`); bandas oscuras entre secciones `py-6 lg:py-10`. Más aire arriba del título que debajo.
- **Encabezado de sección** dividido en escritorio: título a la izquierda y párrafo a la derecha, alineados abajo (`SectionHeading align="split"`).
- **Alternancia:** secciones en `canvas` y bandas `surface` para separar sin líneas; bloques oscuros redondeados (costo, cierre) como pausas.
- **Mobile-first:** clases sin prefijo para el teléfono; botones a todo el ancho en teléfono (`fullWidthOnPhone`). En grids con chips que se desplazan, los hijos llevan `min-w-0`.

**Home de Negocios (11 bloques):** hero con cifras en vivo → problema + giros → cómo funciona + demo → costo por prospecto → plataforma → Kadesh AI → datos (bento) → para quién + crecimiento → prueba social → precios → cierre + demo agendada → FAQ → franja de referidos.

## Elevation & Depth

- Sombra única `shadow-k-soft`: `0 1px 2px` + `0 18px 40px -18px` en tinta al 4 % y 18 %. Con offset, nunca halos de color sin desplazamiento.
- Escenario y bandas oscuras: un resplandor radial del acento desde una esquina (34–40 %). Es el único degradado permitido.
- Dispositivo sobre escenario: sombra `0 30px 60px -20px` negra al 60 %.
- Fichas de datos: vidrio blanco al 85 % con `blur(12px)`; el desenfoque está para leerlas encima de la captura, no como decoración.

## Shapes

- Escenario y bandas: 32 px (`rounded-k-stage`). Tarjetas y bento: 24 px (`rounded-k-card`). Preguntas frecuentes y cifras del hero: 20 px. Controles, chips y botones: píldora.
- Iconos solo Hugeicons, en círculos (nunca cuadrados de color con ícono como estructura).
- Foco: contorno de 2 px en `accent-strong`, desplazado 3 px.

## Components

Viven en `src/components/brand/` (barril `kadesh/components/brand`, ver su README). Solo leen variables `--k-*`, así que Pet, Food y POS los reutilizan cambiando `data-product`.

- **BrandScope:** raíz de una página v2 (`brand-v2` + `data-product`).
- **PillButton:** variantes `accent` (una por vista), `ink`, `light` (sobre oscuro), `ghost` (secundaria, sin flecha), `ghost-on-dark`. Tamaños `md` (56 px) y `sm` (44 px).
- **Section / Container / SectionHeading:** ritmo, ancho y H2 con `Accent` y `question`.
- **Accent / MonoMeta** y las clases `DISPLAY_CLASS`, `TITLE_CLASS`, `TILE_TITLE_CLASS`, `LEAD_CLASS`.
- **MediaStage + DeviceFrame + DataChip:** producto en escena. `DeviceFrame` en `laptop`, `browser` o `phone`, siempre con capturas reales. Máximo tres fichas y cada una dice algo que la captura muestra.
- **BigStat:** una cifra grande por bloque; tonos `default`, `onDark` (banda siempre oscura) y `onInk` (tarjeta de tinta, que se invierte con el tema).
- **ChipGroup:** chips con el seleccionado en tinta. Modo `tabs` (con `chipPanelProps`) o `radio`; flechas, Inicio y Fin.
- **BentoGrid / BentoTile:** seis columnas desde `md`; tonos `surface`, `canvas`, `ink`, `tile`, `accent`.
- **FaqAccordion:** dos columnas, la primera abierta, respuestas en el HTML aunque estén cerradas (igual que el JSON-LD de FAQPage).
- **BrandNavigation** (`kadesh/components/layout`): menú flotante en píldora, enlaces en grupo `tile`, Kadesh AI en su degradado y `PillButton` de acento.

**Movimiento.** Un solo momento de autor por página. En la home: las fichas de datos se asientan sobre el escenario al cargar (`k-chip-in`: desenfoque a nítido, subida corta, salida exponencial, 700 ms). Nada de fundidos idénticos en cada sección. Con `prefers-reduced-motion` todo queda visible y quieto.

## Imágenes

- Solo capturas reales de Kadesh (`public/images/home/`, WebP), tomadas del panel con datos de prueba ficticios. Sin fotos de stock, sin personas inventadas y sin UI dibujada en código que finja ser el producto.
- Las imágenes viejas de `public/images/sections/*.png` (personas generadas con IA frente a pantallas con texto deformado) ya no se usan en la home.

## Do's and Don'ts

- Do: el acento solo en la acción principal, una palabra del título y un dato.
- Do: tinta para selección (chips, pestañas, menú).
- Do: responder la pregunta de la sección en las primeras 40–60 palabras del párrafo.
- Do: cifras en vivo solo cuando dicen algo (la home oculta la fila si el back devuelve conteos bajos o nada).
- Don't: kickers ni etiquetas encima de los títulos; numerar secciones (solo pasos en orden).
- Don't: texto con degradado, bordes de un solo lado, sombras duras desplazadas, filas de tarjetas iguales con ícono.
- Don't: más de una palabra serif por sección, ni serif en el cuerpo.
- Don't: blanco sobre el relleno de acento.
- Don't: emojis como íconos, testimonios inventados ni nombrar proveedores o modelos de IA al usuario.
- Don't: lucide, heroicons u otra librería de iconos; solo Hugeicons.

## Transición: páginas en v1

Las páginas públicas ya migraron, y el marco del panel también (menú lateral, barra superior, encabezado y tokens `--dash-*` con los neutros de `--k-*`; ver `app-shell/README.md`). Quedan en v1, hasta su paso: las secciones internas del panel y de Operaciones (Clientes, el detalle del cliente, Inicio, Extracción B2B, Cotizaciones, Proyectos, Mi Calendario, Espacios de trabajo, Vendedores, Usuarios, Kadesh AI y WhatsApp Business del panel ya migraron (Kadesh AI: ver `profile/ai/README.md` → «Rediseño v2 (2026-12-22)»; WhatsApp: `profile/whatsapp/README.md` → «Rediseño v2 (2026-12-22)», con su mapa de color), y en Operaciones Inicio, Analítica, Empresas y Personas con sus 360, Actividad, Errores, Seguridad, Planes, Contenido (Blog y Correos) y Novedades; ver `profile/sales/README.md`, `profile/sales/detail_lead/README.md`, `panel/dashboard/README.md`, `profile/sales/obtener-clientes/README.md`, `profile/sales/quotations/README.md`, `profile/sales/proyecto/README.md`, `profile/sales/google-calendar/README.md`, `profile/sales/workspaces/README.md`, `profile/sales/vendedores/README.md`, `profile/usuarios/README.md` y `admin/README.md` → «Rediseño v2: Inicio y Analítica», «Rediseño v2: Empresas y Personas» y «Rediseño v2: Actividad, Errores y Seguridad» y «Rediseño v2: Planes, Contenido y Novedades»; el resto de Operaciones queda a medio camino por el kit compartido `admin/ui.tsx` y migra por partes), las vistas que aún montan `Navigation`, `/auth/*`, `/cotizacion/[slug]`. No mezcles componentes de `brand/` dentro de una vista v1 sin migrarla completa.

También migraron en el panel **Archivos** (ámbar; tipo de archivo: PDF rojo, imagen violeta, hoja verde, documento azul, otro gris) y **Analítica** del cliente (verde azulado; etapas con los tonos de familia del pipeline): ver `profile/sales/archivos/README.md` y `analytics/README.md` → «Rediseño v2 (2026-12-22)».

También migraron **`/auth/*`** (login y registro, recuperar y restablecer: formulario sobre el lienzo y la captura de extracción en escena desde `lg`) y el regreso de Google Calendar (`/panel/google-calendar/callback`, ya sin `Navigation`): ver `auth/README.md` → «Rediseño v2 (2026-12-22)».

También migraron las piezas compartidas: **`ConfirmModal` / `useConfirm`** (hoja abajo en el teléfono, tarjeta de 24 px desde `sm`; cuadro de tono por intención: peligro rojo con confirmar rojo, advertencia ámbar y aviso gris con confirmar en tinta; nunca naranja), las **tarjetas de planes** (`PlansSection`, también en la home y `/precios`: plan resaltado con borde y chip de tinta, un solo naranja por conjunto) y el **aviso de cookies** (hoja abajo en el teléfono, tarjeta abajo a la izquierda desde `sm`, «Aceptar» en tinta): ver `shared/README.md`, `profile/sales/planes/README.md` y `consent/README.md` → «Rediseño v2 (2026-12-22)».

También migró la **cotización pública** `/cotizacion/[slug]` (documento de 24 px sobre el lienzo con el logo y nombre de la empresa al frente, estado con los tonos del panel, total grande en Inter Tight, sin naranja porque no hay acción principal, «Hecha con Kadesh» discreto e impresión siempre clara): ver `profile/sales/quotations/README.md` → «Cotización pública — Rediseño v2 (2026-12-22)».

También migraron las vistas de **Kadesh POS** en Operaciones (Resumen, Negocios, Planes, Actividad y el panel del negocio; sin acento de producto, con los tonos del menú). Estado: activo verde, en prueba azul, pago pendiente ámbar, solo lectura rojo, cancelado gris; familias de la bitácora: accesos verde azulado, efectivo ámbar, ventas verde, catálogo violeta, clientes azul, ajustes gris; guardar en tinta. Ver `admin/README.md` → «Kadesh POS — Rediseño v2 (2026-12-22)» y `admin/pos/posStyles.ts`.

### Paneles internos (Operaciones y, después, el panel de clientes)

Operaciones usa el shell `kadesh/components/app-shell`, que ya va en la dirección de v2 (lienzo cálido, chips de tinta):

- **Estructura:** menú lateral agrupado, barra superior flotante de vidrio y encabezado con título grande (`clamp(2rem…2.85rem)`, `-0.04em`).
- **Superficies:** fondo `#f6f5f3` / `#0b0b0b`, tarjetas `#fff` / `#171717` de 24 px con sombra suave.
- **Tokens:** `--dash-*` en `globals.css` (`text-dash-ink`, `bg-dash-surface`, `border-dash-line`…), sin `dark:` repetido.
- **Tipografía:** Inter variable (`font-dash`) con cifras tabulares.
- **Controles:** chips activos en tinta. Naranja solo en la acción principal y en la barra pico de las gráficas.
- **Pipeline:** colores por estado en `PIPELINE_STATUS_COLORS`.

Cuando el panel migre, `--dash-*` se mapea a `--k-*` y este bloque desaparece.

### Capa de color (2026-12-21)

El panel v2 quedaba «sin mucho color». Se aprobó la variante `.impeccable/mocks/panel-v2/color.html`: tintes suaves que **significan algo**, sin degradados (Kadesh AI conserva su violeta→azul). Tokens `--tint-*` (fondo) y `--tint-*-fg` (texto/ícono) en `globals.css`, claro y oscuro, como utilidades `bg-tint-blue`, `text-tint-blue-fg`, etc. Helpers en `kadesh/components/app-shell` (`TONE_TILE_CLASS`, `TONE_TEXT_CLASS`, `TONE_FILL_CLASS`, `ToneIcon`, `personTone`). Detalle de uso en `src/components/app-shell/README.md`.

| Tono | Significa | Dónde |
|---|---|---|
| gris | nuevo, sin avance, neutro | Detectado, Seleccionado, Descartado; borrador; proyecto pendiente; fuente manual; estado «Por hacer» de un espacio; Inicio, Espacios |
| azul | en curso | Contactado, Interesado, Creando propuesta, Propuesta enviada; cotización enviada; proyecto en proceso; Clientes, Vendedores; Google Maps |
| ámbar | esperando al cliente / pendiente | Sin respuesta, Seguimiento, En negociación; cotización vencida; proyecto en revisión; «Hoy»; Cotizaciones, Archivos |
| verde | ganado / hecho | Propuesta aceptada, Cerrado ganado; aceptada; Finalizado; WhatsApp |
| rojo | perdido / vencido | Propuesta rechazada, Cerrado perdido; rechazada; proyecto cancelado; seguimiento vencido; Calendario |
| violeta | pipeline y proyectos | Proyectos, Pipeline abierto, Novedades |
| verde azulado | origen y crecimiento | Analítica, Usuarios, INEGI, Google (tarjeta), altas por semana |
| naranja tenue | dinero propio y extracción | comisiones, créditos, Extracción B2B, Referidos |

Reglas: el tono de una sección es el de su ícono en el menú (en el menú lateral solo el ícono lleva el tono, sobre un cuadro blanco en claro y negro en oscuro; el tinte completo es para el cuadro del título de la vista); el naranja **fuerte** `#f7945e` sigue siendo solo la acción principal de la pantalla; el texto sobre un tinte pasa AA (≥ 4.5:1). Para cumplirlo, `--tint-green-fg` en claro pasó de `#15803d` (4.48:1) a `#157a3b` (4.84:1).

**Eventos y productos (Operaciones, 2026-12-22).** Cada familia de evento de la línea de tiempo lleva un cuadro de 32 px con su tinte, el mismo punto en su filtro: accesos verde azulado, extracción y créditos naranja tenue, CRM azul, IA y equipo violeta, pagos y WhatsApp verde, calendario ámbar, Kadesh Pet azul, seguridad ámbar, errores rojo, acciones de Kadesh y navegación gris; un evento que falló va en rojo con el ícono de alerta. Producto que hizo la petición: Negocios naranja tenue, Kadesh Pet (web y app) azul, Kadesh POS y lo desconocido gris. Errores agrupados: abierto rojo, reabierto ámbar, resuelto verde, ignorado gris. Fuente única: `admin/activity/activityStyles.ts`. Pilas de error y user agents van en mono sobre surface-2 con su propio scroll.

**Catálogo y contenido (Operaciones, 2026-12-22).** Producto de un artículo, categoría, novedad o audiencia de correo: Negocios/SaaS naranja tenue, Kadesh Pet azul, ambos gris (los mismos tonos de producto que Actividad). Publicación: publicado verde, programado (publicado con fecha futura) azul, borrador gris. Plan: visible verde, apagado gris, más vendido naranja tenue, sin precio de Stripe ámbar; módulos incluidos en tinta y en beta violeta. Revisión con Stripe: lo que coincide con palomita verde, lo que no en fila roja. Correo de una novedad: enviado verde, se mandará al publicar azul, sin correo gris. Selección (producto, etiquetas, marca del correo, módulos) en tinta, nunca en naranja; el guardar de los editores va en tinta (el «Nuevo» de la barra superior es el naranja de la pantalla). Lo que es contenido (la vista previa del correo con los colores de su marca, el cuerpo del artículo en el editor y el cuerpo de la novedad) no se toca: refleja lo que se publica. Fuente única: `admin/contentStyles.ts`.

**Kadesh Pet (Operaciones, 2026-12-22).** Acento del producto azul. Fichas: en revisión ámbar, verificada verde, rechazada rojo, contactada (invitación enviada) punto azul, sin reclamar gris. Animales: perdido rojo, encontrado verde, en adopción violeta, adoptado verde azulado, cerrado/en familia gris. Eventos: pendiente ámbar, próximo azul, en curso verde, pasado gris. Rescate: verificado verde, aliado violeta, pendiente ámbar. Aprobar en tinta, rechazar con borde rojo; miniaturas en marco de 14 px. Fuente única: `admin/pet/petStyles.ts`.

**Avisos, Tienda y Anuncios de Kadesh Pet (Operaciones, 2026-12-22).** Canal: campana gris, push azul, WhatsApp verde; entrega: entregado verde, fallido rojo, pendiente ámbar, leído verde azulado. Pedido: comprobante en revisión ámbar, pagado azul, por surtir violeta, enviado verde azulado, entregado verde. Stock: sin stock rojo, 5 o menos ámbar, con stock verde; origen en chip gris con punto (propio verde azulado, Dropi violeta, Mercado Libre ámbar); estrellas ámbar; precios y cifras en Inter Tight. Anuncio: activo verde, pausado ámbar, programado azul, borrador/terminado gris. Selección y guardar en tinta. Fuentes: `admin/pet-notifications/notificationStyles.ts`, `admin/store/storeStyles.ts`, `admin/ads/adsStyles.ts`.
