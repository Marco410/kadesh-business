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
