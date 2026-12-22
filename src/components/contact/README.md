# Contacto (`kadesh/components/contact`)

`ContactForm` es el formulario de `/contacto` (único lugar donde se usa). Crea un `ContactForm` en el back con `createContactForms` (`status: 'new'`); valida nombre, correo, asunto y mensaje (mínimo 10 caracteres) en el navegador.

## Diseño (brand v2, 2026-12-21)

- Tarjeta `surface` con sombra suave; campos con borde `k-line` sobre `canvas`, foco con el contorno `accent-strong` del sistema.
- El botón es `PillButton` de acento (`type="submit"`); mientras envía dice «Enviando...» y queda deshabilitado. Se quitó el spinner SVG propio.
- Se quitó el fundido de framer-motion.
- Errores en rojo 700 (claro) / 400 (oscuro) para pasar contraste; los mensajes de éxito y error llevan `role="status"` / `role="alert"`.

La página (`src/app/contacto/page.tsx`) ya es Server Component: H1 «Contáctanos», los datos de contacto en un bloque `tile` (fijo al hacer scroll en escritorio) y el formulario al lado. El JSON-LD `ContactPage` no cambió.
