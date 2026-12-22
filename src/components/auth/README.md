# Auth

## Registro

Tras un alta correcta, Kadesh inicia sesión con las mismas credenciales y lleva al usuario al panel (o a `?redirect=` si venía de otra pantalla). No pedimos que vuelva a escribir correo y contraseña.

Si el auto-login falla, el tab de iniciar sesión muestra: “Registro exitoso, ya puedes iniciar sesión con tus credenciales”.

## Continuar con Google

Botón GSI en los dos tabs (login y registro): el mismo botón sirve para entrar y para darse de alta, porque el backend crea la cuenta si el correo no existe.

Un alta nueva por Google queda con los mismos roles que el registro normal (`vendedor` + `admin_company`) y con su empresa ya creada, **usando el nombre de la cuenta de Google como nombre de negocio**. El usuario lo renombra después en su perfil; no le pedimos el dato en el alta.

## Sesión

`persistSessionToken` (`hooks/session.ts`) es el único lugar que guarda el token. Los tres flujos —contraseña, registro y Google— reciben de Keystone el mismo token sellado y lo guardan igual.

Lo que autentica de verdad es `localStorage`: el apollo-client lo manda como `Authorization: Bearer` y la cookie `httpOnly` que emite el backend no viaja cross-site hacia el API.

### Cuando la sesión termina

Si el back ya no acepta el token (Kadesh cerró las sesiones del equipo, la cuenta se suspendió, venció), su respuesta trae `extensions.session: { status, message }`. El apollo-client y el latido del registro de uso lo detectan (`kadesh/utils/session-ended`) y `SessionEndedListener` (montado en `ClientProviders`):

- borra el token y la cookie de sesión;
- lleva al login con `?sesion=<motivo>` y `?redirect=` para volver a la misma sección. El login muestra "Tu sesión expiró. Vuelve a iniciar sesión." o el aviso de suspensión (`sessionEndedMessage`);
- si es un admin viendo el panel "como" alguien, en vez de eso termina ese modo y vuelve a Operaciones con su sesión.

Antes la persona se quedaba en un panel vacío: `UserContext` no borra al usuario cuando hay token y el back no lo reconoce (para no sacar a alguien recién entrado con Google), y nada más se daba cuenta. En `/auth` el aviso se ignora: ahí un token viejo no importa.

## Registro de accesos

El backend registra cada intento en `UserAuthLog` y marca `lastLoginAt`: con contraseña (envuelve `authenticateUserWithPassword`), con Google y en el registro. El navegador no escribe estos registros ni el último acceso: antes los mandaba el front con un `createUserAuthLog` abierto y cualquiera podía inventar accesos. Operaciones los muestra en el historial de accesos de cada persona.

## Olvidé mi contraseña

Desde el 2026-12-02. «¿Olvidaste tu contraseña?» está junto a la etiqueta de la contraseña en `/auth/login` y pasa el correo ya escrito.
- `/auth/recuperar` (`ForgotPasswordForm`) llama `requestPasswordReset(email, product: "saas")`. El back responde lo mismo exista o no la cuenta, así que el texto dice «Si … tiene una cuenta, te llegará un enlace». «Mandar otra vez» se habilita a los 60 s (el back además topa 3 correos por hora por cuenta).
- Con `product: "saas"` el correo sale con la marca de Kadesh Negocios y el enlace lleva a **este** sitio (`SAAS_FRONTEND_URL` + `/auth/restablecer?token=…`), nunca a Kadesh Pet. Kadesh Pet usa las mismas rutas en su dominio con `product: "pet"`.
- `/auth/restablecer` (`ResetPasswordForm`) revisa el enlace una vez (`passwordResetTokenStatus`): si venció o ya se usó lo dice antes de que la persona escriba. Con la contraseña nueva (mínimo 8, dos veces) llama `resetPassword` y entra con `useLogin` al panel.
- Al guardarla, el back cierra todas las sesiones de la cuenta y manda el aviso «Tu contraseña cambió» con la marca de Negocios. El enlace vale 1 hora y una sola vez. Detalle en kadesh-back `models/User/README.md`.
- Las dos páginas llevan `noindex`; la del token además `referrer: no-referrer`.
- `AuthShell` es el marco de las dos páginas (mismo visual y tarjeta que el login) y exporta las clases de los campos.
- Son copia de las de kadesh-landing (`src/components/auth/`); si cambias una, cambia la otra.

## Cambiar contraseña (Panel → Perfil)

`src/components/profile/PasswordSection.tsx`, tarjeta «Contraseña» debajo de los datos personales. Se ve aunque la persona no tenga el permiso «ver perfil»: es su propia cuenta. Al abrir la pestaña pregunta una vez `myAccountHasPassword` (`network-only`):
- **Con contraseña:** «Cambiar contraseña» abre el formulario (actual, nueva y repetir; mínimo 8; la nueva distinta de la actual). `changeMyPassword(…, product: "saas")` responde un token nuevo y se guarda con `persistSessionToken`. «No la recuerdo» manda el enlace de «¿Olvidaste tu contraseña?» a su correo.
- **Sin contraseña** (se registró con Google): «Mandarme el enlace» para crearla.

El cambio cierra **todas** las sesiones de la cuenta, también la de esta pestaña, y el panel consulta seguido (WhatsApp cada 10–15 s). Una consulta que salió con el token viejo justo antes del cambio vuelve con `extensions.session: revoked`. Para que eso no saque a la persona, `notifySessionEnded(notice, sentToken)` (`kadesh/utils/session-ended`) ignora el aviso si el token que llevó la petición ya no es el guardado. El enlace de Apollo y el latido de actividad le pasan su token.

Es copia de kadesh-landing `src/components/profile/PasswordSection.tsx` con los estilos del panel.

## Rediseño v2 (2026-12-22)

`/auth/login` (con su pestaña de registro), `/auth/recuperar`, `/auth/restablecer` y la página de regreso de Google Calendar pasaron al sistema de marca v2 (`DESIGN.md`). Solo cambió la presentación: lógica, mutaciones, Google, `attribution`, validaciones, redirecciones y eventos quedan igual, y las páginas hacen las mismas peticiones al cargar (ninguna en login y recuperar; `PasswordResetTokenStatus` en restablecer).

- **Un solo marco.** `AuthShell` ahora es la raíz de las cuatro vistas (el login antes armaba su propio marco con una copia del de `AuthShell`). En escritorio: columna del formulario sobre el lienzo, con la marca Kadesh arriba (enlace a la home), y a la derecha el producto en escena (`AuthPageVisual`). En teléfono solo el formulario: la escena se oculta y su imagen no se descarga (carga diferida dentro de un bloque oculto).
- **Producto en escena, no una maqueta.** `AuthPageVisual` usa la captura real de extracción en `DeviceFrame` con las mismas dos fichas que el hero de la home («18 leads nuevos», «Radio de 2 km»), que son ciertas para esa captura. Se quitaron el degradado naranja, las manchas difuminadas, la cuadrícula, la animación de framer-motion y la tarjeta dibujada en código (`ProductDemoCard`, que sigue en `shared` por si otro la usa). El texto «Leads B2B desde Google Maps» se conservó, ahora en blanco sobre la escena.
- **Título.** El login no tenía título (solo las pestañas); ahora lleva un H1 que cambia con la pestaña: «Bienvenido de *vuelta*.» y «Crea tu cuenta *gratis*.» (lo mismo que dice el botón), con la única palabra serif del acento. Recuperar y restablecer conservan su texto exacto, ahora en Inter Tight pesada y sin palabra serif.
- **Pestañas en tinta.** Las de HeroUI se quedan (misma lógica de `?tab=`), con la seleccionada en tinta sobre un grupo `tile`, como el resto de v2; el naranja queda solo para la acción principal.
- **Campos.** 52 px, radio de 16 px, borde `line` de 1.5 px, foco con borde de tinta y un halo tenue de tinta; etiquetas pequeñas en Inter (el patrón de `/contacto`). Se conserva el botón de mostrar contraseña (ahora un círculo de 40 px dentro del campo).
- **Botones.** Enviar es el `PillButton` de acento a todo el ancho con la flecha a la derecha; también los enlaces que hacían de botón («Volver a iniciar sesión», «Pedir otro enlace», «Intentar de nuevo»). El de Google es el botón oficial de Google Identity Services, que ya era píldora blanca con borde (`shape: "pill"`, `theme: "outline"`): no se tocó. Los enlaces secundarios van en tinta subrayada.
- **Avisos.** Error en tinte rojo, éxito en verde y el motivo de cierre de sesión (`?sesion=`) en ámbar, todos con radio de 16 px y su variante oscura.
- **Lo incluido al registrarte** pasó de palomitas naranjas a una línea en monoespaciada (`SIN TARJETA DE CRÉDITO  70 CRÉDITOS GRATIS  CANCELA CUANDO QUIERAS`), con el mismo texto y su etiqueta.
- **Clases compartidas** en `AuthShell.tsx`: `AUTH_TITLE_CLASS`, `AUTH_TEXT_CLASS`, `AUTH_INPUT_CLASS`, `AUTH_LABEL_CLASS`, `AUTH_REQUIRED_CLASS`, `AUTH_SUBMIT_CLASS`, `AUTH_ERROR_CLASS`, `AUTH_SUCCESS_CLASS`, `AUTH_NOTICE_CLASS`, `AUTH_LINK_CLASS`, `AUTH_EYE_BUTTON_CLASS`, `AUTH_SPINNER_CLASS`. `AUTH_BUTTON_CLASS` desapareció: el botón principal es `PillButton`.
- **Regreso de Google Calendar** (`/panel/google-calendar/callback`): ya no monta el menú y el pie de página v1 del sitio; queda la marca Kadesh, la tarjeta de estado (sin cambios) y «Volver al panel» en tinta subrayada, sobre el lienzo. Su lógica (un solo intercambio del `code`) no cambió.
- kadesh-landing tiene una copia de recuperar/restablecer con su propio estilo; este rediseño no se llevó allá.
