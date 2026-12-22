# Shared

## WhatsApp flotante

Mismo botón verde abajo a la derecha en la **home** y en el **panel** (`src/app/panel/layout.tsx`). Número en `KADESH_SUPPORT.phoneE164`.

- Home: hover “¿Dudas?”; un mensaje genérico.
- Panel (`showPrompts`): de vez en cuando un globo (soporte técnico, ayuda, mejoras, plan/AI). Clic abre WhatsApp con ese texto. Cerrar (X) pospone el siguiente ~1 min. Copy y textos prellenados: `PANEL_SUPPORT_PROMPTS` en `kadesh/constants/support`. No prometas tiempos de respuesta ni nombres de proveedores.

## Scroll con modal abierto

`BodyScrollLock` (montado en `ClientProviders`) corta el scroll del fondo mientras exista en el DOM un `[aria-modal="true"]` o un `[data-body-scroll-lock]`. Los backdrops de modal llevan `data-body-scroll-lock`. Un modal nuevo con overlay a pantalla completa debe poner ese atributo (o `aria-modal="true"` en el diálogo) para no dejar mover la página de atrás.

## Buscador de clientes (`ClientLeadAutocomplete`)

Lo usan los modales de proyecto, cotización, seguimiento, actividad, propuesta, tarea y la importación de chats de WhatsApp.

- La búsqueda la hace el servidor: nombre que **contenga** lo escrito, sin distinguir mayúsculas ni acentos ("cafe" encuentra "Café", "PEÑA" encuentra "Peña"), máximo 20 coincidencias. Sin texto muestra los 20 clientes más recientes.
- Espera 300 ms después de la última tecla antes de pedir. Mientras llega la respuesta el campo sigue editable y la lista dice "Buscando…".
- Solo pide `id` y `businessName`. Antes traía 500 clientes con estatus, vendedores y contacto cada vez que se abría un modal: era la consulta más pesada de esos flujos y, con más de 500 clientes, los más antiguos no se podían elegir.
- Si el cliente ya elegido no está entre las coincidencias (al abrir una cotización guardada), se pide aparte solo su nombre.
- Cómo ignora acentos: el back guarda `businessNameSearch` (nombre en minúsculas y sin acentos) y aquí se normaliza lo escrito con la misma función (`kadesh/utils/normalizeSearchText`, copia de la del back) antes de filtrar con `contains`. La "ñ" cuenta como "n". Depende de que el back tenga ese campo lleno: un cliente con `businessNameSearch` vacío no sale al buscar (sí en los recientes y al abrir algo guardado).

## Rediseño v2 (2026-12-22): `ConfirmModal` / `useConfirm`

El diálogo de confirmación (unos 27 archivos del panel, Operaciones y el blog) pasó a brand v2. Solo cambia la presentación: mismas props, mismo `useConfirm`, el foco sigue empezando en «Cancelar», Escape y el clic fuera siguen cancelando (salvo mientras `isLoading`), y `stackedOverModal` conserva sus z-index.

- **Forma:** en el teléfono es una hoja que sube desde abajo (esquinas de 24 px arriba, respeta el área segura); desde `sm` es una tarjeta centrada de 24 px, máximo `md` de ancho. Superficie y bordes con `--dash-*`, tipografía `font-dash` (va en un portal fuera del shell, por eso la lleva el propio diálogo).
- **Título** en Inter Tight; **mensaje** en texto apagado; cierre «×» como botón redondo con ícono.
- **Intención:** `confirmButtonColor` conserva sus valores de v1, pero ahora nombra una intención con un cuadro de tono a la izquierda del título:

| Valor (v1) | Intención | Cuadro | Botón de confirmar |
|---|---|---|---|
| `red` (por defecto; `useConfirm` con `tone: "danger"`) | peligro: borra o no se puede deshacer | rojo, ícono de alerta | rojo sólido (`#b91c1c`, oscuro `#dc2626`), texto blanco |
| `orange` (Enviar correo en Operaciones, «Únete» del blog) | advertencia: tiene consecuencias | ámbar | tinta |
| `blue` (`useConfirm` con `tone: "neutral"`) | información | gris | tinta |

- **Por qué nunca naranja:** el naranja fuerte es solo la acción principal de la pantalla de atrás; un diálogo encima no compite con ella. «Cancelar» es una píldora fantasma.
- **Orden:** en el teléfono el botón de confirmar va arriba y «Cancelar» abajo (ancho completo); desde `sm`, en fila a la derecha: «Cancelar» y luego confirmar.
- **Fondo:** `rgba(0,0,0,0.45)` escrito en rgba (no `bg-black/45`): el `color-mix` en oklab que genera Tailwind no se pintaba en el Chromium sin interfaz de las capturas.

## WhatsApp flotante y aviso de cookies (2026-12-22)

En el teléfono el aviso de cookies es una hoja a lo ancho, abajo. Mientras está abierto, el botón flotante de WhatsApp (y su globo) queda `invisible` en el teléfono para no asomarse por encima de la hoja; vuelve en cuanto la persona acepta o rechaza. Desde `sm` el aviso va abajo a la izquierda y el botón sigue visible a la derecha. Lo resuelve una regla CSS (`body:has([data-cookie-banner])`), sin estado compartido.
