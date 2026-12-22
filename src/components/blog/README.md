# Blog

Listado de artículos publicados y detalle de cada post de **Kadesh Negocios**. La promesa es la misma en el índice y en cada URL: guías y consejos de prospección B2B, leads, CRM y ventas en México, sin prometer resultados ni cifras que no podamos respaldar.

## Contenido compartido con Kadesh Pet

El backend es el mismo que usa el blog de Pet (`pet.kadesh.com.mx/blog`). `Post`, `Category` y `BlogSubscription` tienen `product` (`pet | saas | all`). Este blog **solo muestra `saas` y `all`** (`BLOG_PRODUCT_FILTER` en `constants.ts`), y el filtro va en **toda** lectura: índice, detalle, sitemap, relacionados y categorías. Una consulta nueva de posts sin ese filtro deja colar artículos de Pet. Un post de otro producto en `/blog/<url>` es 404.

El módulo se portó de Pet: los cambios de estructura conviene hacerlos en los dos repos (`kadesh-landing/src/components/blog`).

## Cómo se presenta

- **Índice (`/blog`)**: grid de artículos publicados; filtro opcional `?category=<url-de-categoría>`. Vacío: `EmptyBlogState`. Encabezado tranquilo sobre el lienzo (marca v2, ver abajo); sin foto: la imagen `public/images/sections/blog.jpg` es de Pet y no aplica.
- **Detalle (`/blog/<url>`)**: artículo completo, autor, fechas, etiquetas, likes, favoritos, comentarios y relacionados. Si el post no existe, no está publicado o es de Pet, es **404** con `noindex`.
- **Autor**: se pide como `author: authorProfile { … }`, no como `author { … }`. `Post.author` apunta a `User` y un visitante no puede leer `User`, así que `author` siempre le llegaba `null` y el blog nunca mostraba quién escribió el artículo (ni en la ficha, ni en tarjetas, ni en el JSON-LD para Google). `authorProfile` (kadesh-back, `models/Blog/Post/Post.authorProfile.ts`) da solo nombre, apellido, usuario, verificado, foto y fecha de alta, sin `id` ni correo. Requiere ese back desplegado.
- La paginación es de cliente (`take`/`skip`). Solo la **página 1** se hidrata con el HTML del servidor, y **el navegador no la vuelve a pedir** (`useBlogPosts` salta la consulta mientras tenga los artículos del servidor). Cambiar `?category=` vuelve a la página 1.
- **Peticiones por visita (cuidar: es la parte pública con más tráfico)**. Una visita anónima a `/blog` no consulta el API desde el navegador; antes hacía unas 14 (una por tarjeta para favoritos, más artículos y categorías repetidos).
  - **Favoritos**: sin sesión no se piden. Con sesión, el grid pide los de todas las tarjetas en una sola consulta (`PostFavoritesBatchProvider`, `post: { id: { in: [...] } }`). Una tarjeta fuera de ese proveedor pide los suyos.
  - **Categorías del carrusel**: las trae el servidor (`fetchBlogCategoryCards`). `CategorySection` solo las consulta desde el navegador si el servidor no pudo.
  - **Likes**: `postLikesCount` más el like de quien está en sesión. No se traen todas las filas para contarlas.
- Likes, favoritos, comentarios y vistas requieren sesión para escribir (misma cuenta `User` que el panel); anónimos solo leen.
- **Newsletter**: `NewsletterSubscription` guarda `product: 'saas'`. El mismo correo puede estar suscrito a Pet y al SaaS; repetir el mismo producto muestra "ya está suscrito".

## Caché de las consultas del servidor

- Las consultas del blog que hace el servidor (`server.ts`) se guardan **10 minutos** (`CACHE_WINDOW_SECONDS`). Dentro de una ventana todas las visitas reutilizan la misma respuesta y solo la primera llega al backend. Antes cada consulta llevaba la hora exacta, ninguna se repetía y cada visita costaba de 4 a 6 peticiones.
- La fecha con la que se filtra lo ya publicado es el **inicio de la ventana**, no la hora exacta. Consecuencia: un artículo nuevo, editado o programado puede tardar **hasta 10 minutos** en verse. Likes y vistas de las tarjetas también van con ese retraso.
- La ventana no debe acercarse a 1 hora: portadas y avatares son URLs firmadas que caducan a los 60 minutos (`signed.expiry` en kadesh-back). Con 10 minutos, quien abre la página tiene al menos 50 de vigencia.
- La ventana viaja en la cabecera `x-kadesh-cache-window`, que forma parte de la llave del caché: al cambiar de ventana nunca se reutiliza una respuesta anterior (ni "vencida mientras se revalida"), que es lo que dejaría imágenes rotas.
- `/blog/[url]` **no** se pregenera (sin `generateStaticParams`), a propósito: una página estática se sirve vencida a la primera visita después de un rato sin tráfico, con las URLs firmadas ya caducadas. La página se arma en cada visita, pero con los datos del caché, así que no toca el backend. Para pregenerarla primero hay que servir las imágenes por una URL estable.

## Cuerpo del artículo

El cuerpo lo pinta `src/utils/renderes.tsx` (renderer del campo de contenido del CMS) y **ahí** vive el espaciado: margen y color por bloque (párrafo, lista, título, divisor). No está instalado `@tailwindcss/typography`, así que las clases `prose` **no hacen nada**: no las reintroduzcas esperando que separen los párrafos (eso fue lo que dejó el texto "amontonado" aunque el editor sí tenía los espacios). El contenedor fija la tipografía de lectura (ver abajo).

`kadesh-landing/src/utils/renderes.tsx` debe quedar igual.

La miga de pan lleva `pt-24` (`lg:pt-28`) porque `BrandNavigation` es `fixed`; sin ese margen se encima con el menú.

**Tipografía de lectura (marca v2).** Como el renderer no se toca (se comparte con kadesh-landing), la tipografía del cuerpo se aplica desde el contenedor con `ARTICLE_BODY_CLASS` (`post/article-body.ts`): selectores descendientes (`[&_p]`, `[&_h2]`, `[&_a]`…) con Inter 18 px / 1.7, títulos en Inter Tight, enlaces en `accent-strong` subrayados, citas en un bloque `tile` (no una franja de un solo lado), código en mono y las imágenes redondeadas. El renderer pone colores con `dark:`, que compila a `.dark .clase` y le gana a un selector descendiente; por eso los colores que el renderer también fija llevan `!`. Si cambias el renderer, revisa que esta capa siga ganando.

## Marca v2 (2026-12-21)

`/blog`, `/blog/<url>`, el 404 del artículo y `/blog/desuscribirse` usan la marca v2 (`DESIGN.md`, `kadesh/components/brand`), igual que la home: `BrandScope` + `BrandNavigation`, tokens `k-*` (sin `dark:` repetido), Inter Tight en títulos y mono solo para datos (fechas, vistas, conteos, etiquetas). Qué cambió y por qué:

- **Índice:** se quitó el hero con degradado naranja y las animaciones de entrada (framer-motion) en tarjetas, títulos y carrusel: en una pantalla de lectura distraían y el texto blanco sobre naranja no pasaba contraste. El título va sobre el lienzo con el párrafo a la derecha (como `SectionHeading` dividido).
- **Artículo destacado:** el primer artículo de la página 1 ocupa todo el ancho de la cuadrícula (`BlogSection featuredFirst`, `BlogCard featured`): portada a la izquierda y título grande desde `md`. Así la página no es una fila de tarjetas iguales. Mismos datos y enlaces que una tarjeta normal.
- **Tarjetas:** `rounded-k-card`, borde `k-line`, `shadow-k-soft`. La categoría va como ficha de vidrio clara sobre la portada; los colores por categoría (`CATEGORY_COLORS`) ya no se usan en el blog público (siguen en `constants.ts` para Operaciones). El botón de guardar salió del enlace (antes era un `<button>` dentro de un `<a>`, HTML inválido); hace lo mismo.
- **Selección en tinta:** categoría activa de la columna, página actual de la paginación, like y guardado activos van en tinta, no en naranja. El acento queda para la acción principal de cada vista: suscribirse al blog en el índice, iniciar sesión o publicar comentario en el artículo, volver al blog en el 404 y cancelar la suscripción en `/desuscribirse`.
- **Artículo:** sin foto a sangre con degradado oscuro encima. Título y fechas (en mono) sobre el lienzo, la categoría como ficha de tinta junto a las fechas (no como etiqueta encima del título) y la portada debajo en un marco redondeado. Si no hay portada, no se pinta un bloque vacío. Columna de lectura de 44rem (~68 caracteres a 18 px).
- **Estados:** esqueletos, vacío y error con los mismos tokens. El error usa `BlogErrorState` (propio del blog) porque `shared/ErrorState` sigue en v1 y lo usa el panel.
- **Newsletter:** `kadesh/components/newsletter/NewsletterSubscription` (solo lo usa el blog) pasó a una tarjeta v2 con el botón de acento; la lógica de la suscripción no cambió.
- **Sin cambios** en consultas, caché, `revalidate`, metadata, JSON-LD, favoritos en lote, likes, comentarios, vistas ni compartir.

Pendiente fuera de este módulo: el bloque de publicidad (`shared/AdSlot`) y los modales (`shared/ConfirmModal`) siguen con sus colores v1.

## Categorías

Los nombres históricos (`prospecting`, `crm_sales`, `care_health`, …) siguen en `POST_CATEGORIES_MAP` y `CATEGORY_COLORS`. Operaciones puede crear categorías con el nombre que se lee en el blog; si ese texto no está en el mapa, se muestra tal cual. El mapa y los colores deben seguir cubriendo los valores viejos.

## SEO y descubrimiento

- El sitemap (`src/app/sitemap.ts`) incluye `/blog` y cada post **publicado**, con `lastmod` de `updatedAt` o `publishedAt`. No se listan borradores.
- El HTML del post (título, fechas, cuerpo) sale del servidor. Likes, comentarios y vistas son islas de cliente.
- Schema: `Blog` + `ItemList` en el índice; `BlogPosting` + `BreadcrumbList` en el detalle. El publisher apunta a la Organization de `src/app/layout.tsx` (`/#organization`).
- Canonical del índice: `/blog` (también con `?category=`). Canonical del post: `/blog/<url>` en `kadesh.com.mx` (`core/site.ts`). **Nunca** `www.kadesh.com.mx`.
- Open Graph tipo `article`. La portada del CMS es una URL firmada que caduca: el share usa `/blog/<url>/og`, que entrega la portada vigente, y cae a `/og-image.png` si no hay.
- `public/llms.txt` enlaza el índice del blog en apex (descubrimiento LLM/GEO; Google Search no lo usa para ranking).

### Host canónico (bloqueante para indexación / GEO)

Google indexa y luego puede citar en AI Overviews. Si el host del HTML no coincide con el del sitemap/canonical, los posts no entran al índice.

1. En **Vercel → Project → Settings → Domains**: primario = `kadesh.com.mx`. `www.kadesh.com.mx` debe redirigir **301** al apex (no al revés).
2. Tras el cambio: `pnpm check:canonical-host` debe salir OK (`www` → apex, apex sin redirigir a www).
3. En **Google Search Console** (propiedad de dominio `kadesh.com.mx` o URL-prefix apex): `pnpm check:gsc-checklist` lista las URLs; enviar `https://kadesh.com.mx/sitemap.xml`, inspeccionar 2–3 posts y solicitar indexación.

No pongas middleware www→apex en la app mientras Vercel siga haciendo apex→www: crea un bucle. El primary de Vercel es el único remate del conflicto.

## Copy

- Hablamos de **artículos**, **blog**, **prospección B2B**, **leads**, **CRM** y **ventas**. Nunca nombramos el CMS, GraphQL ni el almacenamiento de imágenes.
- No inventamos métricas ("el más leído", cifras de alcance) en metadata ni en schema.

## Archivos que deben quedar alineados

- Metadata y JSON-LD: `blog-seo.ts`.
- Fetch de publicados (sitemap, índice, detalle, og): `server.ts`.
- Layout compartido de `/blog`: keywords y OG genérico, **sin** canonical propio (si no, los posts heredarían `/blog`).
- Copy de `newsletter/NewsletterSubscription.tsx` (título/descripción por defecto), que también usa el índice.
