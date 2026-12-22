# Layout (nav y footer)

## Identidad legal en el pie

El footer muestra el NAP (nombre legal, dirección y teléfono) desde `kadesh/constants/legal`. Es a propósito: Meta revisa que kadesh.com.mx coincida con la verificación de marca. Ese bloque debe quedar alineado con `/privacidad`, `/contacto`, `/terminos` y el JSON-LD de `Organization` en `layout.tsx`. El WhatsApp de soporte del panel sigue en `support.ts` (otro número).

## Tamaño de fuente

A la izquierda del toggle de tema hay un botón **Aa**. Abre un panel fijo (portal, medidas en **px**) con el slider. No va inline en el nav: si el slider estuviera en `rem`, al arrastrarlo el menú se reacomoda y el control se mueve bajo el cursor.

Escala el texto de la app vía `html { font-size }` y `--kadesh-font-scale` (85%–130%, default 100%). Se guarda en `localStorage` (`kadesh-font-scale`). Un script en el `<head>` lo aplica antes del primer paint para no parpadear.

No promete “accesibilidad certificada”: es un control de comodidad.

## Barra sobre un hero oscuro (2026-10-14)

La home renderiza `<Navigation overDarkHero />`. Con esa prop, la barra va en blanco desde el primer render: logo sin invertir y enlaces blancos. Antes se decidía con `usePathname() === "/"`, pero cuando Vercel regenera la home en segundo plano (ISR, desde que la home pide las cifras con `revalidate`) la ruta no llegaba como `/`. El servidor pintaba la barra como página clara y React no corrige clases distintas al hidratar, así que en modo oscuro el logo y los enlaces se perdían. Una página nueva con hero oscuro debe pasar la prop, no depender de la ruta.

## Tema y cierre de sesión compartidos (2026-11-03)

`ThemeToggle.tsx` (claro / oscuro) y `kadesh/utils/useLogout.ts` (registra la salida, borra el token y las cookies, limpia el usuario y manda a la home) salieron de `Navigation` para que también los use la barra de los paneles (`app-shell`). `Navigation` se ve y se comporta igual. `FontSizeSlider` acepta `tone="panel"` y `NotificationBell` acepta `variant="panel"`.


## Brand v2 (2026-12-21)

- **`BrandNavigation`**: menú de las páginas públicas en v2 (píldora flotante, enlaces en grupo `tile`, Kadesh AI en su degradado, `PillButton` «Probar gratis»). Mismos destinos que `Navigation`. `Navigation` queda para las vistas del panel que todavía lo montan (`/panel`, `/admin`, extracción) hasta que el panel migre.
- **`Footer`**: mismo contenido y enlaces; colores del sistema v2 (`#141414`, texto `#b5b2ad`, títulos en Inter Tight) y el ancho de 1240 px de las páginas v2. Se quitó el emoji del pie («Hecho para equipos de ventas B2B»): la marca no usa emojis como íconos.
- **Página actual en `BrandNavigation`** (2026-12-21): Marco pidió que el menú diga en qué página está la persona. El enlace de la sección actual va como píldora tinta (`bg-k-ink text-k-on-ink`, blanca en modo oscuro) con `aria-current="page"`. Sale de `usePathname()`: un enlace cuenta como actual en su ruta y en las que cuelgan de ella (`/blog/<post>` deja «Blog» activo). En las páginas `/clientes-para-*` se marca «Clientes para», la ciudad abierta se resalta en el desplegable y en el menú del teléfono ese grupo abre desplegado. Ojo con la nota de 2026-10-14: en páginas con `revalidate` la ruta del servidor puede no ser la real; aquí el peor caso es que el resaltado aparezca al hidratar, no un menú ilegible.
