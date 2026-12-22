import Link from "next/link";
import { Routes } from "kadesh/core/routes";
import {
  DATA_DELETION_CONTACT_EMAIL,
  type DataDeletionLookup,
  type DataDeletionStatus,
} from "./fetch-status";
import { formatMexicoCityDate, statusLabel } from "./format-status";

const STATUS_CLASS: Record<DataDeletionStatus, string> = {
  pending:
    "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  completed:
    "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  failed: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
};

function contactHref(code?: string): string {
  const subject = "Eliminación de datos";
  const params = new URLSearchParams({ subject });
  if (code) {
    params.set("body", `Código de confirmación: ${code}`);
  }
  return `mailto:${DATA_DELETION_CONTACT_EMAIL}?${params.toString()}`;
}

function HowToRequest() {
  return (
    <div>
      <p>Puedes pedir la eliminación de tus datos de dos formas:</p>
      <ol>
        <li>
          Desde Facebook: entra a{" "}
          <strong>Configuración</strong>, luego a{" "}
          <strong>Apps y sitios web</strong>, elige{" "}
          <strong>Kadesh</strong> y pulsa{" "}
          <strong>Eliminar</strong>.
        </li>
        <li>
          Por correo: escribe a{" "}
          <a href={contactHref()}>
            {DATA_DELETION_CONTACT_EMAIL}
          </a>{" "}
          con el asunto &quot;Eliminación de datos&quot;.
        </li>
      </ol>
      <p>
        El detalle de qué datos conservamos y por cuánto tiempo está en el{" "}
        <Link href={Routes.privacy}>
          aviso de privacidad
        </Link>
        .
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: DataDeletionStatus }) {
  return (
    <span
      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${STATUS_CLASS[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}

function StatusDetails({
  lookup,
}: {
  lookup: Extract<DataDeletionLookup, { kind: "ok" }>;
}) {
  const { record } = lookup;
  const requestedAt = formatMexicoCityDate(record.requestedAt);
  const completedAt = formatMexicoCityDate(record.completedAt);

  return (
    <div>
      <dl className="divide-y divide-k-line overflow-hidden rounded-k-card border border-k-line bg-k-surface">
        <div className="flex flex-col gap-1 px-5 py-4">
          <dt className="text-sm text-k-ink-muted">
            Código de confirmación
          </dt>
          <dd className="break-all font-k-mono text-[1.05rem] text-k-ink">
            {record.code}
          </dd>
        </div>
        <div className="flex flex-col gap-2 px-5 py-4">
          <dt className="text-sm text-k-ink-muted">
            Estado
          </dt>
          <dd>
            <StatusBadge status={record.status} />
          </dd>
        </div>
        {requestedAt ? (
          <div className="flex flex-col gap-1 px-5 py-4">
            <dt className="text-sm text-k-ink-muted">
              Fecha de solicitud
            </dt>
            <dd className="text-k-ink">{requestedAt}</dd>
          </div>
        ) : null}
        {completedAt ? (
          <div className="flex flex-col gap-1 px-5 py-4">
            <dt className="text-sm text-k-ink-muted">
              Fecha de conclusión
            </dt>
            <dd className="text-k-ink">{completedAt}</dd>
          </div>
        ) : null}
      </dl>
      {record.status === "failed" ? (
        <p>
          La eliminación no se completó. Escribe a{" "}
          <a href={contactHref(record.code)}>
            {DATA_DELETION_CONTACT_EMAIL}
          </a>{" "}
          y menciona el código de confirmación.
        </p>
      ) : null}
    </div>
  );
}

type DataDeletionSectionProps = {
  lookup: DataDeletionLookup | null;
};

/**
 * Body of /eliminacion-de-datos. The page renders it inside `LegalDocument` (brand v2), which
 * owns the H1 and styles plain `p`, `ol`, `a` and `strong` children, so they carry no classes.
 */
export default function DataDeletionSection({ lookup }: DataDeletionSectionProps) {
  return (
    <>
      {lookup === null ? <HowToRequest /> : null}

      {lookup?.kind === "ok" ? <StatusDetails lookup={lookup} /> : null}

      {lookup?.kind === "not_found" ? (
        <div>
          <p>
            <strong>No encontramos una solicitud con ese código.</strong>
          </p>
          <HowToRequest />
        </div>
      ) : null}

      {lookup?.kind === "error" ? (
        <p>
          No pudimos consultar el estado de la solicitud. Intenta de nuevo
          más tarde o escribe a{" "}
          <a href={contactHref()}>{DATA_DELETION_CONTACT_EMAIL}</a>.
        </p>
      ) : null}
    </>
  );
}
