import { HugeiconsIcon } from "@hugeicons/react";
import { Database01Icon, GoogleIcon, Location01Icon, StarIcon } from "@hugeicons/core-free-icons";
import type { TechBusinessLeadResponse } from "kadesh/components/profile/sales/queries";
import { Field, SectionCard } from "./LeadDetailCard";
import { ACCENT_LINK_CLASS } from "./detailLeadStyles";

type Lead = NonNullable<TechBusinessLeadResponse["techBusinessLead"]>;

function mapsHref(
  lat: number | null | undefined,
  lng: number | null | undefined,
  googleMapsUrl?: string | null
): string | null {
  if (googleMapsUrl) return googleMapsUrl;
  if (lat != null && lng != null) return `https://www.google.com/maps?q=${lat},${lng}`;
  return null;
}

function joinAddressParts(
  street: string | null,
  exterior: string | null,
  interior: string | null
): string | null {
  const line = [street, exterior, interior ? `int. ${interior}` : null]
    .filter(Boolean)
    .join(" ")
    .trim();
  return line || null;
}

function MapLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 font-medium ${ACCENT_LINK_CLASS}`}
    >
      <HugeiconsIcon icon={Location01Icon} size={14} aria-hidden="true" />
      Ver en el mapa
    </a>
  );
}

export function LeadGoogleInfoCard({
  lead,
  className,
}: {
  lead: Lead;
  className?: string;
}) {
  const topReviews = [
    lead.topReview1,
    lead.topReview2,
    lead.topReview3,
    lead.topReview4,
    lead.topReview5,
  ].filter(Boolean) as string[];
  const mapUrl = mapsHref(lead.lat, lead.lng, lead.googleMapsUrl);

  return (
    <SectionCard title="Info de Google" icon={GoogleIcon} tone="teal" className={className}>
      <dl>
        {mapUrl ? (
          <Field label="Mapa">
            <MapLink href={mapUrl} />
          </Field>
        ) : null}
        <Field label="Rating">
          {lead.rating != null ? (
            <span className="inline-flex items-center gap-1.5 font-k-mono tabular-nums">
              <HugeiconsIcon
                icon={StarIcon}
                size={14}
                className="text-dash-muted"
                aria-hidden="true"
              />
              {Number(lead.rating).toFixed(1)}
            </span>
          ) : (
            "—"
          )}
        </Field>
        <Field label="Nº reseñas">
          <span className="font-k-mono tabular-nums">
            {lead.reviewCount != null ? lead.reviewCount : "—"}
          </span>
        </Field>
      </dl>
      {topReviews.length > 0 ? (
        <div className="border-t border-dash-line pt-3 pb-2">
          <p className="mb-2 text-sm text-dash-muted">Reseñas destacadas</p>
          <ul className="space-y-2 text-sm text-dash-ink">
            {topReviews.map((review, i) => (
              <li
                key={i}
                className="line-clamp-4 rounded-xl bg-dash-surface-2 px-3 py-2.5 leading-relaxed"
              >
                {review}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </SectionCard>
  );
}

export function LeadInegiInfoCard({
  lead,
  className,
}: {
  lead: Lead;
  className?: string;
}) {
  const est = lead.sourceEstablishment;
  const streetLine = est
    ? joinAddressParts(est.street, est.exteriorNumber, est.interiorNumber)
    : null;
  const lat = est?.lat ?? lead.lat;
  const lng = est?.lng ?? lead.lng;
  const mapUrl = mapsHref(lat, lng, lead.googleMapsUrl);
  const activityName = est?.economicActivity?.name ?? null;

  return (
    <SectionCard title="Registro INEGI" icon={Database01Icon} tone="teal" className={className}>
      <dl>
        {est?.legalName ? <Field label="Razón social" value={est.legalName} /> : null}
        {activityName ? <Field label="Actividad" value={activityName} /> : null}
        {est?.employeeStratum ? (
          <Field label="Empleados" value={est.employeeStratum} />
        ) : null}
        {streetLine ? <Field label="Calle" value={streetLine} /> : null}
        {est?.neighborhood ? <Field label="Colonia" value={est.neighborhood} /> : null}
        {est?.postalCode ? <Field label="C.P." value={est.postalCode} /> : null}
        {est?.locality ? <Field label="Localidad" value={est.locality} /> : null}
        {est?.municipality && est.municipality !== lead.city ? (
          <Field label="Municipio" value={est.municipality} />
        ) : null}
        {est?.state && est.state !== lead.state ? (
          <Field label="Entidad" value={est.state} />
        ) : null}
        <Field label="Mapa">
          {mapUrl ? (
            <MapLink href={mapUrl} />
          ) : lat != null && lng != null ? (
            <span className="font-k-mono text-xs tabular-nums">
              {lat.toFixed(5)}, {lng.toFixed(5)}
            </span>
          ) : (
            "—"
          )}
        </Field>
      </dl>
    </SectionCard>
  );
}
