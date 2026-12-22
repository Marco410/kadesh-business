import Link from "next/link";
import type { ReactNode } from "react";
import {
  KADESH_LEGAL,
  formatKadeshLegalAddress,
} from "kadesh/constants/legal";
import { Routes } from "kadesh/core/routes";
import { SITE_URL } from "kadesh/core/site";

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

/**
 * Términos de Kadesh Negocios (prospección B2B + CRM). Hasta 2026-12 esta página tenía el texto
 * de Kadesh Pet; Pet tiene los suyos en kadesh-landing `/terminos`. Si cambias el texto, cambia
 * también la fecha de abajo.
 */
const UPDATED_AT = "14 de diciembre de 2026";

const pClass = "text-base text-[#5c4033] dark:text-[#d4c4b8]";
const linkClass = "text-orange-600 dark:text-orange-400 underline";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h2 className="text-2xl text-orange-500 mt-4 font-semibold">{title}</h2>
      {children}
    </>
  );
}

function List({ children }: { children: ReactNode }) {
  return (
    <ul className="list-disc pl-6 space-y-2 text-base text-[#5c4033] dark:text-[#d4c4b8]">
      {children}
    </ul>
  );
}

export default function TermsPage() {
  const mail = (
    <a href={`mailto:${KADESH_LEGAL.email}`} className={linkClass}>
      {KADESH_LEGAL.email}
    </a>
  );
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white dark:bg-[#1e1e1e] shadow-md rounded-3xl p-8 border border-[#e0e0e0] dark:border-[#3a3a3a]">
        <div className="flex flex-col gap-6">
          <h1 className="text-3xl font-extrabold text-orange-500 text-center">
            Términos y Condiciones
          </h1>
          <p className="text-lg text-[#5c4033] dark:text-[#d4c4b8] text-center">
            Kadesh — Plataforma de Prospección B2B
          </p>
          <p className="text-sm text-[#5c4033]/80 dark:text-[#d4c4b8]/80 text-center">
            Última actualización: {UPDATED_AT}
          </p>

          <Section title="1. Quién presta el servicio">
            <p className={pClass}>
              Kadesh (
              <a href={SITE_URL} className={linkClass}>
                {SITE_HOST}
              </a>
              ) es una plataforma operada por {KADESH_LEGAL.legalName}, con
              domicilio en {formatKadeshLegalAddress()}, teléfono{" "}
              <a href={KADESH_LEGAL.tel} className={linkClass}>
                {KADESH_LEGAL.phoneDisplay}
              </a>{" "}
              y correo {mail}. En estos términos la llamamos «Kadesh».
            </p>
            <p className={pClass}>
              Al crear una cuenta o usar Kadesh aceptas estos términos. Si los
              aceptas en nombre de una empresa, declaras que tienes facultades
              para obligarla. Si no estás de acuerdo, no uses el servicio.
            </p>
          </Section>

          <Section title="2. Qué es Kadesh">
            <p className={pClass}>
              Kadesh es un servicio de software para prospección comercial entre
              negocios (B2B). Permite extraer negocios de fuentes públicas como
              Google Maps e INEGI, guardarlos en un CRM y darles seguimiento con
              pipeline, calendario, cotizaciones, vendedores y comisiones,
              proyectos, espacios de trabajo, integraciones (como Google
              Calendar y WhatsApp Business) y el asistente Kadesh AI.
            </p>
          </Section>

          <Section title="3. Cuenta y equipo">
            <List>
              <li>
                Para crear una cuenta debes ser mayor de edad y dar datos
                verdaderos.
              </li>
              <li>
                Eres responsable de tu contraseña y de lo que se haga con tu
                cuenta. Avísanos de inmediato si sospechas de un acceso no
                autorizado.
              </li>
              <li>
                El administrador de la empresa decide qué usuarios invita y qué
                pueden hacer, y responde por el uso que hagan del servicio.
              </li>
            </List>
          </Section>

          <Section title="4. Prueba, planes, créditos y pagos">
            <List>
              <li>
                La prueba gratuita dura 7 días, incluye 70 créditos y no pide
                tarjeta.
              </li>
              <li>
                Los planes, sus precios en pesos mexicanos, lo que incluyen y la
                opción de pago mensual o anual se publican en{" "}
                <Link href={Routes.precios} className={linkClass}>
                  {SITE_HOST}
                  {Routes.precios}
                </Link>{" "}
                y se te muestran antes de pagar.
              </li>
              <li>
                Los créditos se usan para extraer prospectos y, en la modalidad
                administrada, para Kadesh AI. La cuota de cada plan se renueva
                con cada ciclo de facturación. También puedes comprar paquetes
                de créditos adicionales.
              </li>
              <li>
                Un negocio que ya está en tu cuenta no se vuelve a agregar ni
                consume créditos.
              </li>
              <li>
                Los pagos se procesan con tarjeta a través de Stripe; Kadesh no
                guarda los datos de tu tarjeta. Las suscripciones se renuevan
                automáticamente al final de cada periodo hasta que las canceles.
              </li>
              <li>
                Si conectas tu propia API key de un proveedor de inteligencia
                artificial, Kadesh AI no descuenta créditos y el costo de ese
                proveedor corre por tu cuenta.
              </li>
              <li>
                Si crees que hubo un cobro indebido, escríbenos a {mail} y lo
                revisaremos.
              </li>
            </List>
          </Section>

          <Section title="5. Uso de los datos de prospectos">
            <p className={pClass}>
              Los datos de los negocios provienen de información pública. Kadesh
              no garantiza que estén completos, vigentes o sean exactos. Al
              usarlos te comprometes a:
            </p>
            <List>
              <li>
                Usarlos solo para prospección comercial legítima entre negocios.
              </li>
              <li>
                Cumplir la ley al contactar, incluidas la Ley Federal de
                Protección de Datos Personales en Posesión de los Particulares,
                la Ley Federal de Protección al Consumidor y los registros de
                exclusión como el REPEP de la PROFECO.
              </li>
              <li>
                No enviar spam, no acosar y respetar a quien te pida no volver a
                contactarlo.
              </li>
              <li>
                Cumplir las políticas de Google, Meta y WhatsApp cuando uses sus
                integraciones.
              </li>
              <li>
                No revender ni publicar las listas extraídas como base de datos.
              </li>
            </List>
          </Section>

          <Section title="6. Uso no permitido">
            <List>
              <li>Usar Kadesh para actividades ilícitas o engañosas.</li>
              <li>
                Intentar acceder a cuentas o información de otros usuarios,
                vulnerar la seguridad o sobrecargar el sistema.
              </li>
              <li>
                Extraer de forma automatizada el contenido de Kadesh, o copiar,
                revender o explotar el servicio sin autorización por escrito.
              </li>
            </List>
            <p className={pClass}>
              Podemos suspender o cancelar una cuenta que incumpla estos
              términos, avisándote cuando sea posible.
            </p>
          </Section>

          <Section title="7. Tu información y la inteligencia artificial">
            <List>
              <li>
                La información que tú capturas o subes (notas, cotizaciones,
                archivos, conversaciones) sigue siendo tuya. Kadesh solo la usa
                para prestarte el servicio, conforme al{" "}
                <Link href={Routes.privacy} className={linkClass}>
                  Aviso de Privacidad
                </Link>
                .
              </li>
              <li>
                Las sugerencias de Kadesh AI son una ayuda: pueden equivocarse y
                tú decides qué hacer con ellas.
              </li>
              <li>
                Puedes pedir una copia o la eliminación de tu información
                escribiendo a {mail}.
              </li>
            </List>
          </Section>

          <Section title="8. Programa de referidos">
            <p className={pClass}>
              Las comisiones por recomendar Kadesh se rigen por las condiciones
              publicadas en{" "}
              <Link href={Routes.referidos} className={linkClass}>
                {SITE_HOST}
                {Routes.referidos}
              </Link>
              . No se pagan comisiones por cuentas propias, duplicadas o
              creadas de forma fraudulenta.
            </p>
          </Section>

          <Section title="9. Disponibilidad y cambios al servicio">
            <p className={pClass}>
              Procuramos que Kadesh esté disponible siempre, pero puede haber
              interrupciones por mantenimiento, fallas de terceros (como Google,
              Meta o el alojamiento) o causas fuera de nuestro control. Podemos
              mejorar, cambiar o retirar funciones; si un cambio te afecta de
              forma importante, te avisaremos con anticipación razonable.
            </p>
          </Section>

          <Section title="10. Limitación de responsabilidad">
            <p className={pClass}>
              El servicio se ofrece tal como está. En la medida que la ley lo
              permita, Kadesh no garantiza resultados comerciales ni responde
              por ventas no concretadas, por la exactitud de los datos públicos,
              por el uso que hagas de ellos ni por daños indirectos derivados
              del uso del servicio o de su interrupción. En todo caso, la
              responsabilidad de Kadesh se limita a lo que hayas pagado por el
              servicio en los tres meses anteriores al hecho que la origine.
            </p>
          </Section>

          <Section title="11. Propiedad intelectual">
            <p className={pClass}>
              El software, el diseño, la marca Kadesh y su logotipo son de
              Kadesh. Usar el servicio no te da derechos sobre ellos, salvo el
              de usarlo conforme a estos términos mientras tu cuenta esté
              vigente.
            </p>
          </Section>

          <Section title="12. Cancelación">
            <p className={pClass}>
              Puedes cancelar tu suscripción cuando quieras escribiendo a {mail}
              , sin penalizaciones. Al cancelar no se generan nuevos cobros y
              te confirmamos hasta qué fecha conservas el acceso. Puedes pedir una
              copia de tu información antes de que se elimine conforme al Aviso
              de Privacidad.
            </p>
          </Section>

          <Section title="13. Cambios a estos términos">
            <p className={pClass}>
              Podemos actualizar estos términos. Publicaremos la nueva versión en
              esta página con su fecha y, si el cambio es importante, te
              avisaremos por correo. Si sigues usando el servicio después del
              cambio, aceptas la nueva versión.
            </p>
          </Section>

          <Section title="14. Ley aplicable y contacto">
            <p className={pClass}>
              Estos términos se rigen por las leyes de los Estados Unidos
              Mexicanos. Para cualquier controversia, las partes se someten a
              los tribunales competentes de Morelia, Michoacán, salvo que la ley
              te otorgue otro fuero como consumidor. Para dudas o aclaraciones
              escríbenos a {mail}.
            </p>
          </Section>

          <p className="text-[15px] text-gray-500 dark:text-gray-400 mt-8 text-center">
            {formatKadeshLegalAddress()}
          </p>
        </div>
      </div>
    </div>
  );
}
