import type { Metadata } from "next";
import { LegalDocument, type LegalTocItem } from "kadesh/components/legal";
import { SERVICES_CONTACT, ServicesFooter, ServicesHeader, TOP_ID } from "kadesh/components/services";
import { KADESH_LEGAL, formatKadeshLegalAddress } from "kadesh/constants/legal";
import { Routes } from "kadesh/core/routes";
import { SITE_URL } from "kadesh/core/site";

const TITLE = "Aviso de privacidad · Servicios de desarrollo | Kadesh";
const DESCRIPTION = "Qué datos se piden en la página de servicios de desarrollo de Kadesh, para qué se usan y cómo pedir que se borren.";
const URL = `${SITE_URL}${Routes.serviciosPrivacy}`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: null,
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Kadesh", locale: "es_MX", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
  alternates: { canonical: URL },
};

const TOC: readonly LegalTocItem[] = [
  { id: "responsable", label: "I. Responsable" },
  { id: "datos", label: "II. Datos que se recaban" },
  { id: "finalidades", label: "III. Para qué se usan" },
  { id: "transferencias", label: "IV. Con quién se comparten" },
  { id: "derechos-arco", label: "V. Derechos ARCO" },
  { id: "retencion", label: "VI. Conservación y eliminación" },
  { id: "cookies", label: "VII. Cookies y publicidad" },
  { id: "cambios", label: "VIII. Cambios y consentimiento" },
];

function EmailLink() {
  return <a href={`mailto:${SERVICES_CONTACT.email}`}>{SERVICES_CONTACT.email}</a>;
}

/**
 * Privacy notice of the custom development services. Separate from `/privacidad`, which describes
 * the Kadesh Negocios platform; deadlines and controller are the same: change them together.
 */
export default function ServicesPrivacyPage() {
  return (
    <LegalDocument
      title="Aviso de Privacidad"
      subtitle="Servicios de desarrollo: sistemas a la medida, apps y páginas web"
      updatedAt="23 de diciembre de 2026"
      toc={TOC}
      header={<ServicesHeader homeHref={`${Routes.servicios}#${TOP_ID}`} />}
      footer={<ServicesFooter />}
      footnote={<>{formatKadeshLegalAddress()} — Diciembre 2026</>}
    >
      <h2 id="responsable">I. Responsable</h2>
      <p>
        {KADESH_LEGAL.legalName}, en adelante &quot;el Responsable&quot;, con domicilio en{" "}
        {formatKadeshLegalAddress()}, es el responsable del tratamiento de los datos personales que usted
        comparte al pedir información sobre los servicios de desarrollo. Puede contactarlo en <EmailLink />.
      </p>

      <h2 id="datos">II. Datos que se recaban</h2>
      <ul>
        <li>Nombre, nombre de su negocio y número de WhatsApp</li>
        <li>Lo que nos cuenta sobre su proceso o proyecto</li>
        <li>Si decide darlos: correo electrónico, tipo de proyecto y presupuesto aproximado</li>
        <li>Lo que nos escriba por WhatsApp o nos comparta en la plática</li>
        <li>Datos técnicos de la visita, como dirección IP, navegador y errores que se presenten</li>
      </ul>
      <p>No pedimos datos personales sensibles. Le pedimos no incluirlos en sus mensajes.</p>

      <h2 id="finalidades">III. Para qué se usan</h2>
      <p>Finalidades necesarias para atenderle:</p>
      <ul>
        <li>Contactarle y acordar la plática sobre su proyecto</li>
        <li>Preparar el prototipo, la cotización y, en su caso, el contrato y la factura</li>
        <li>Dar seguimiento a su solicitud y al servicio contratado</li>
        <li>Proteger el sitio del spam y del mal uso, y corregir errores</li>
      </ul>
      <p>
        De manera secundaria, y con su consentimiento, medimos la eficacia de nuestros anuncios. Puede negarse
        rechazando las cookies en el aviso del sitio o escribiendo a <EmailLink />.
      </p>

      <h2 id="transferencias">IV. Con quién se comparten</h2>
      <p>
        El Responsable no vende sus datos personales ni los transfiere a terceros sin su consentimiento, salvo en
        los casos que prevé la ley. Para operar se apoya en proveedores tecnológicos (alojamiento, base de datos,
        envío de correos y mensajería de WhatsApp), que tratan los datos por su cuenta y bajo obligaciones de
        confidencialidad.
      </p>

      <h2 id="derechos-arco">V. Derechos ARCO</h2>
      <p>
        Usted puede acceder, rectificar, cancelar u oponerse al tratamiento de sus datos, y revocar su
        consentimiento. Envíe su solicitud a <EmailLink /> con su nombre completo, el WhatsApp o correo que nos
        dio, el derecho que desea ejercer y un documento que acredite su identidad. La respuesta se da en un plazo
        máximo de 20 días hábiles a partir de su recepción.
      </p>

      <h2 id="retencion">VI. Conservación y eliminación</h2>
      <p>
        Conservamos sus datos el tiempo necesario para atender su solicitud y, si contrata, para prestar el
        servicio y cumplir obligaciones legales o fiscales. Los registros técnicos y de seguridad se conservan
        hasta 13 meses. Si pide que eliminemos sus datos, lo hacemos en un plazo máximo de 30 días, excepto lo que
        debamos conservar por ley. La información viaja cifrada (HTTPS) y solo accede a ella personal autorizado.
      </p>

      <h2 id="cookies">VII. Cookies y publicidad</h2>
      <ul>
        <li>
          <strong>Meta Pixel.</strong> Mide visitas, solicitudes y clics de contacto para nuestros anuncios en
          Facebook e Instagram. Solo envía información a Meta si usted acepta las cookies.
        </li>
        <li>
          <strong>Origen de la visita.</strong> Guardamos en su navegador, hasta por 90 días, de dónde llegó. Si
          rechaza las cookies, no se guarda.
        </li>
        <li>
          <strong>Google AdSense.</strong> El sitio usa AdSense. Google y sus socios pueden usar cookies para
          mostrar anuncios basados en sus visitas. Puede desactivar la publicidad personalizada en la{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            Configuración de anuncios de Google
          </a>
          .
        </li>
        <li>
          <strong>Preferencias.</strong> El tema claro u oscuro y su decisión sobre las cookies se guardan en su
          navegador.
        </li>
      </ul>

      <h2 id="cambios">VIII. Cambios y consentimiento</h2>
      <p>
        Cualquier cambio a este aviso se publica en esta página, con su fecha de actualización. Al enviar el
        formulario o escribirnos, usted manifiesta haber leído este aviso y consiente el tratamiento de sus datos
        para las finalidades descritas.
      </p>
    </LegalDocument>
  );
}
