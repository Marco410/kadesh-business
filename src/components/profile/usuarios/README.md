# Usuarios y permisos

## Promesa
El administrador de la empresa (y Gerencia) agregan personas, les dan rol y marcan a qué módulos y acciones pueden entrar. Esas personas quedan en la empresa y se pueden sumar a espacios de trabajo.

## Quién entra
- **Admin de empresa**: acceso total; no pasa por la lista de permisos. Ve y edita a todos los usuarios de la empresa.
- **Gerencia**: abre Usuarios, crea usuarios y asigna roles y permisos. No ve ni edita al admin de empresa ni al admin de plataforma. No puede asignar esos roles.
- **Resto**: no ven el ítem Usuarios del menú.

## Roles asignables
- **Gerencia**: administra usuarios y permisos.
- **Vendedor**: aparece en asignaciones de clientes.
- **Usuario de empresa**: acceso de empresa (p. ej. espacios).

En el formulario, cada tarjeta de rol tiene un **?** táctil. La explicación completa se abre **debajo de las tres tarjetas** (mismo alto siempre; no se estira una sola card). El ? no marca/desmarca el rol.

Siempre se conecta también el rol base `user`. Nunca se asignan desde aquí admin de plataforma ni admin de empresa.

## Permisos
Lista de llaves por usuario (`inicio.ver`, `clientes.editar`, …). El plan de la suscripción sigue siendo el techo: un permiso no abre un módulo que el plan no incluye.

- Usuario **sin** lista de permisos (equipo actual): sigue el comportamiento de rol de siempre.
- Usuario **con** lista (aunque esté vacía): solo lo que marque el catálogo, en módulos con `enforced: true`.
- **Activación**: todos los módulos del catálogo tienen `enforced: true`. Usuario sin lista → fallback de rol; con lista → solo las llaves marcadas.

## Copy
Español, tuteo. Nunca nombres internos de implementación, proveedores ni el nombre del campo `permissions` en la UI.

## Cómo se presenta
- **Lista**: tabla (desde `md`) o filas compactas (teléfono) con iniciales en el tono de la persona, nombre, correo, chips de rol y chip de acceso. Buscador y CTA “Nuevo usuario” arriba. Detalle en «Rediseño v2».
- **Alta/edición**: formulario acotado (`max-w-3xl`), tres bloques numerados (datos → roles → permisos), volver con flecha. Roles como tarjetas seleccionables. Permisos en chips compactos por módulo, con contador y “Marcar todos”; checkbox del módulo con estado indeterminado. Acciones sticky al pie.

## Dónde vive
- Sidebar: `?tab=usuarios` (distinto del admin de plataforma en `/panel/clientes/admin`).
- Alta/edición y catálogo: `src/components/profile/usuarios/`.
- Comprobación en pantallas: `can()` y `canAccessNavTab()`.

## Backend (`kadesh-back`)
- Rol `gerencia` en `models/Role/constants.ts` (seed lo crea).
- Campo `User.permissions` (JSON array) + sesión con `permissions`.
- Catálogo y `hasPermission`: `auth/permissionsCatalog.ts` / `auth/permissions.ts`.
- Gerencia no ve/edita admins; no puede asignar `admin` / `admin_company`.
- Access de leads, archivos, espacios, IA y WhatsApp config respetan las llaves.

Tras pull en back: migrate (`permissions`) + `pnpm db:seed` (o crear el Role a mano).

## Rediseño v2 (2026-12-22)

La sección pasó al sistema de marca v2 con la capa de color aprobada (`.impeccable/mocks/panel-v2/color.html`). Es **solo presentación**: no cambió ninguna consulta, variable, `take`, número de peticiones, mutación, validación, permiso, ruta, evento ni texto (salvo lo que se indica abajo). Verificado con GraphQL simulado: al abrir la lista salen las mismas 8 operaciones antes y después (una sola `CompanyUsersManage`), y abrir el alta o la edición sigue pidiendo solo `RolesByNames`. Las clases viven en `usuariosStyles.ts`, que reexporta las de `sales/clientesStyles.ts`, `sales/detail_lead/detailLeadStyles.ts`, `sales/workspaces/workspaceStyles.ts` y la tabla de Cotizaciones. Los anclajes del tour (`usuarios-section`, `usuarios-add`, `usuarios-form`, `usuarios-permissions`) siguen en los mismos elementos.

### Color: de dónde sale

- **Tono de la sección: verde azulado**, el de su ícono en el menú (`UserMultiple02Icon`).
- **Personas → `personTone(id)`**: las iniciales usan `DashAvatar tone="person"` con el id del usuario, el mismo color que esa persona tiene en Vendedores, Clientes, el calendario y Espacios de trabajo.
- **Rol → tinte por significado** (`roleTone`): quien administra (admin de plataforma, admin de empresa, Gerencia) **violeta**; Vendedor **azul** (el tono de la sección Vendedores); Usuario de empresa, el rol base «Usuario» y Autor **gris**.
- **Acceso → tinte por cómo se decide** (`accessChipClass`). `User` no tiene un campo de activo/suspendido, así que no se inventó un estado: el chip muestra el texto de siempre sobre los permisos. Con lista y al menos una llave **verde** («N permisos asignados»); con lista vacía **ámbar** («0 permisos asignados»: la persona no entra a ningún módulo, conviene revisarlo); sin lista **gris** («Acceso por rol (sin lista)»).
- **Naranja fuerte `#f7945e`** solo para la acción principal de cada pantalla, como píldora partida (texto en tinta, círculo en tinta): «Nuevo usuario» en la lista y «Crear usuario» / «Guardar cambios» en el formulario. «Crear usuario» del estado vacío pasó a píldora secundaria para no tener dos naranjas.

### Qué cambió

- **Encabezado.** Cuadro verde azulado de 48 px con el ícono del menú, «Usuarios» en Inter Tight 800 y línea mono con datos ya cargados: «N usuarios · N gerencia · N vendedores» (con búsqueda, «N de M usuarios»). Reemplaza el «(N)» que iba junto al título. Debajo, la descripción a la izquierda; buscador en píldora de 44 px y «Nuevo usuario» a la derecha. En teléfono, el botón va arriba a todo el ancho y el buscador debajo.
- **Lista.** Antes, rejilla de tarjetas; ahora una tabla como la de Cotizaciones (desde `md`): Usuario (iniciales, nombre en Inter Tight, «(tú)» y correo en mono), Roles, Acceso y la acción. En teléfono, una fila compacta por persona con los chips debajo. Es más fácil de recorrer con muchas personas. Editar es un botón redondo con borde; quien no se puede editar muestra el chip «Protegido» con candado. No hay acción destructiva en esta sección.
- **Rol en la lista.** Un chip teñido por rol (antes, uno solo con los nombres unidos por coma cuando la persona no tenía roles asignables, como el admin de empresa). El texto de cada rol es el mismo.
- **Estados.** Carga: spinner en tinta y filas con brillo. Vacío: tarjeta punteada con el cuadro verde azulado. Sin resultados y sin empresa: tarjeta normal.
- **Formulario.** Sigue siendo una vista dentro de la sección (no un modal), así que no hay hoja inferior. Volver es un botón redondo; título en Inter Tight con «Usuarios» en mono arriba; al editar, las iniciales de la persona en su tono (desde `sm`). Cada bloque es una tarjeta de 20 px con título en Inter Tight; campos de 44 px con borde fuerte. Roles: tarjetas con checkbox en tinta y un punto del tono del rol; la elegida lleva borde en tinta. El ? se pone en tinta al abrirse y la explicación va en una tarjeta gris con el nombre en mono. Permisos: tarjetas por módulo (dos columnas desde `lg`) con el nombre del módulo en mono, checkbox en tinta y contador mono «2/5»; cada permiso es una píldora que queda en tinta con palomita al marcarse. Barra de acciones fija al pie: «Cancelar» secundaria y la píldora naranja.

### Lo que no cambió

`CompanyUsersManage` (`take: 300`, sigue en la lista de puntos calientes de usuarios de empresa), `RolesByNames`, las dos mutaciones con su refetch, `can.ts`, `permissions.ts`, `queries.ts`, las validaciones y sus avisos. No se tocó ningún componente compartido.
