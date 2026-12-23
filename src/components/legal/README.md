# Páginas legales (`kadesh/components/legal`)

`LegalDocument` es el marco de lectura, en marca v2 (`DESIGN.md`), de las páginas de texto largo: `/privacidad`, `/terminos` y `/eliminacion-de-datos`.

## Qué hace

- Pone `BrandScope`, `BrandNavigation` y `Footer`. Antes `/privacidad` y `/terminos` no tenían menú ni pie: quien llegaba desde el registro o desde un anuncio quedaba sin salida.
- Encabezado sobrio: el H1 (único de la página), el subtítulo y la fecha de actualización en monoespaciada (`MonoMeta`, es un dato). Sin palabra serif ni decoración: es una página para leer.
- **Índice** (`toc`): en celular, un desplegable «Contenido» (`<details>`, sin JS); desde `lg`, una columna fija al lado del texto. Cada `id` del índice debe existir en un `h2` del texto.
- **Tipografía del texto:** se aplica a los `h2`, `p`, `ul`, `ol`, `a` y `strong` hijos con selectores de Tailwind (`[&_p]:…`), así las páginas conservan su marcado tal cual y no llevan clases por párrafo. Medida de ~68 caracteres, cuerpo de 17 px con interlineado 1.7, enlaces subrayados en `accent-strong` (pasa AA en claro y en oscuro).
- `header` y `footer` (opcionales) cambian el menú y el pie del sitio; los usa `/servicios/privacidad`, que no debe mostrar Kadesh Negocios.
- `footnote`: la línea final (domicilio, fecha) separada por una línea.

## Reglas

- **No cambies el texto legal al tocar el diseño.** La migración a v2 solo quitó clases y agregó `id` a los `h2`; el texto quedó igual palabra por palabra.
- Si cambias el texto, cambia también la fecha de actualización de esa página.
- Una sección nueva necesita su `id` en el `h2` y su entrada en el `TOC` de la página.
