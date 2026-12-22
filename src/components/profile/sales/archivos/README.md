# Archivos

Sección **Archivos** del panel (`?tab=archivos`). Módulo de pago `upload_files`; ver: permiso de menú, subir: `archivos.subir`, eliminar: `archivos.eliminar` (sin lista de permisos, solo el admin de la empresa). Lista los `TechFile` de la empresa (`TechFiles`) y sube con `CreateTechFile` (archivo + título + descripción + categoría).

## Rediseño v2 (2026-12-22)

Solo presentación: mismas consultas y mutaciones, mismas validaciones y `accept` del archivo, mismos permisos y textos. Clases y mapa de color en `archivosStyles.ts`.

- **Encabezado**: cuadro de 48 px ámbar (el tono de Archivos en el menú), título en Inter Tight 800 y línea mono con el conteo por tipo («10 archivos · 2 PDF · 2 documentos…»), calculada de la lista ya cargada.
- **Subir archivo**: tarjeta v2 sin la franja naranja. En escritorio los datos van a la izquierda y la zona para soltar el archivo a la derecha; en teléfono todo en una columna. Campos con el estilo de los formularios v2. La zona es punteada v2 (borde en tinta al elegir archivo, con el cuadro del tipo de archivo). El botón «Subir archivo» es la única acción principal de la pantalla: píldora naranja fuerte `#f7945e` con texto en tinta y círculo negro con `+` (o el spinner mientras sube).
- **Lista**: tabla v2 en escritorio (Archivo, Categoría, Subido, acciones) y filas compactas en teléfono (el nombre puede ocupar dos líneas para no cortarse junto a los botones). Nombre en Inter Tight; tipo y fecha en mono; categoría en chip neutro.
- **Color por tipo de archivo** (cuadro de 32 px): PDF rojo, imagen violeta, hoja de cálculo (xls, xlsx, csv, ods) verde, documento de texto (doc, docx, odt, rtf, txt) azul, cualquier otro gris. El back no manda tipo MIME ni tamaño, así que el tipo sale de la extensión de la URL guardada (sin la query de la firma).
- **Acciones de fila**: botones redondos con borde (44 px en teléfono, 36 px desde `md`): ver (flecha, abre en otra pestaña) y eliminar en rojo.
- **Estados**: carga con shimmer por fila, lista vacía en tarjeta punteada con el cuadro ámbar, sin empresa en tarjeta con el cuadro ámbar.
- **No se muestra** quién subió el archivo, su tamaño ni una cuota de almacenamiento: `TechFile` no los tiene y agregarlos cambiaría la consulta.
