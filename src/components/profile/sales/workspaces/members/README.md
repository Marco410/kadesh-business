# Miembros del espacio

Modal desde **Espacios → Gestionar miembros**. Sirve para decidir quién ve y trabaja en ese espacio, no para administrar toda la empresa.

## Cómo se presenta

Dos pestañas, no un formulario y tres listas a la vez:

1. **Miembros** — quién está en el espacio (quitar / editar) y un directorio buscable de la empresa con **Agregar** / **En el espacio**. Crear usuario y la página completa son acciones secundarias.
2. **Crear usuario** (o **Editar usuario**) — alta de `user_company`. Al crear, queda marcado para el espacio; hay que confirmar con **Guardar miembros**.

En móvil es hoja inferior; en `sm+`, modal centrado. Pie fijo con conteo y guardar.

## Copy

- No mezclar “nuevo usuario de empresa” con “agregar alguien que ya existe” en la misma columna.
- No decir roles técnicos en el título; el formulario aclara `user_company` en la ayuda.

## Rediseño v2 (2026-12-21)

Solo presentación, junto con el tablero (ver `../README.md` → «Rediseño v2»). Mismas consultas, mutaciones y textos.

- **Modal.** Título en Inter Tight y el nombre del espacio en mono debajo; cierre redondo. Las pestañas Miembros / Crear usuario son un control segmentado: la elegida en tinta (antes naranja). Hoja inferior de 92 % del alto en teléfono, tarjeta de 24 px desde `sm`.
- **Personas.** Iniciales con el tono estable de cada persona (`personTone` con el id del usuario), el mismo que tienen en el tablero, Clientes y el calendario. Antes, naranja en «En este espacio» y gris en el directorio.
- **Acciones de fila.** «Editar» píldora secundaria en tinta; «Quitar» píldora secundaria que se tiñe de rojo al pasar el cursor. En el directorio, «En el espacio» es una píldora de tinta con ✓ y «Agregar» una píldora con borde; la fila marcada lleva borde de tinta y fondo `surface-2` (antes todo naranja).
- **Pie.** Conteo en mono; Cancelar secundaria y «Guardar miembros» naranja (la acción principal del modal).
- **Formulario de usuario** (`AddCompanyUserForm`, aquí y en `/panel/espacios/agregar-usuario`). Tarjeta de superficie de 20 px sin el degradado naranja/verde; «Nueva alta» / «Editando» y los subtítulos de sección en mono; campos de `detailLeadStyles`; asterisco con `REQUIRED_MARK_CLASS`; aviso de contraseña en tinte ámbar; botón principal naranja.
- **Página de usuarios.** Lista con iniciales por persona, teléfono en mono, chip «Tú» gris (antes naranja), editar como botón redondo; la fila en edición se marca con borde de tinta. «Volver a Espacios» en gris que pasa a tinta.
