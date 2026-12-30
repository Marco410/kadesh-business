"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { Delete02Icon, MapsLocation01Icon, Money03Icon, PercentIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { normalizeSearchText } from "kadesh/utils/normalizeSearchText";
import { adminErrorText } from "../errors";
import { AdminButton, AdminErrorState, AdminLoadingRows, AdminSectionCard, adminInputClass, adminLabelClass } from "../ui";
import {
  ADMIN_INSTALLATION_PRICING_QUERY,
  ADMIN_SAVE_INSTALLATION_PRICING_MUTATION,
  centsToText,
  textToCents,
  type InstallationPricing,
} from "./installations";
import { LABEL_CLASS, MONO_META_CLASS } from "./posStyles";

/** One row: what the customer pays (`price`) and what it costs Kadesh (`cost`). Keys as in kadesh-back. */
const ROWS: Array<{ label: string; price?: string; cost?: string }> = [
  { label: "Instalación por videollamada", price: "videoCents", cost: "videoCents" },
  { label: "Tablet nueva", price: "tabletCents", cost: "tabletCents" },
  { label: "Computadora de escritorio reacondicionada", price: "computerCents", cost: "computerCents" },
  { label: "Impresora de tickets Bluetooth 58 mm", price: "printerCents", cost: "printerCents" },
  { label: "Lector de códigos", price: "readerCents", cost: "readerCents" },
  { label: "Base metálica", price: "standCents", cost: "standCents" },
  { label: "Envío (impresora, lector, tablet o base)", price: "shippingCents", cost: "shippingCents" },
  { label: "Compra y prueba de equipo, por solicitud con equipo", cost: "equipmentHandlingCents" },
  { label: "Lista en Excel", price: "excelCents", cost: "excelCents" },
  { label: "Captura: de 1 a 100 productos", price: "captureBaseCents" },
  { label: "Captura: cada producto del 101 al 300", price: "captureMidPerProductCents" },
  { label: "Captura: base desde 301 productos", price: "captureHighBaseCents" },
  { label: "Captura: cada producto del 301 al 1,000", price: "captureHighPerProductCents" },
  { label: "Captura: costo de cada producto", cost: "capturePerProductCents" },
  { label: "Hora extra de capacitación", price: "extraHourCents", cost: "extraHourCents" },
  { label: "Caja adicional configurada", price: "extraRegisterCents", cost: "extraRegisterCents" },
];
const DISCOUNTS = [
  { label: "Paquete completo con tablet", price: "tabletKitDiscountCents" },
  { label: "Paquete completo con computadora", price: "computerKitDiscountCents" },
];

type ZoneDraft = { key: string; id: string | null; name: string; places: string; price: string; cost: string };

/** Instalaciones → Precios y costos. Each save is a new version; saved requests keep their own copy. */
export default function AdminPosInstallationPricing() {
  const { data, error } = useQuery<{ adminPosInstallationPricing: InstallationPricing }>(ADMIN_INSTALLATION_PRICING_QUERY, { fetchPolicy: "network-only" });
  if (error && !data) return <AdminErrorState message="No se pudieron cargar los precios de instalación." />;
  if (!data) return <AdminLoadingRows rows={8} />;
  const pricing = data.adminPosInstallationPricing;
  return <PricingForm key={pricing.version} pricing={pricing} />;
}

function PricingForm({ pricing }: { pricing: InstallationPricing }) {
  const [prices, setPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries([...ROWS, ...DISCOUNTS].flatMap((row) => (row.price ? [[row.price, centsToText(pricing.prices[row.price])]] : []))),
  );
  const [costs, setCosts] = useState<Record<string, string>>(() =>
    Object.fromEntries(ROWS.flatMap((row) => (row.cost ? [[row.cost, centsToText(pricing.costs[row.cost])]] : []))),
  );
  const [zones, setZones] = useState<ZoneDraft[]>(() =>
    pricing.prices.zones.map((z) => ({ key: z.id, id: z.id, name: z.name, places: z.places.join(", "), price: centsToText(z.priceCents), cost: centsToText(pricing.costs.zones[z.id]) })),
  );
  const [save, { loading: saving }] = useMutation(ADMIN_SAVE_INSTALLATION_PRICING_MUTATION, {
    update: (cache, result) => {
      const saved = result.data?.adminSavePosInstallationPricing;
      if (saved) cache.writeQuery({ query: ADMIN_INSTALLATION_PRICING_QUERY, data: { adminPosInstallationPricing: saved } });
    },
  });

  const amounts = [...Object.values(prices), ...Object.values(costs), ...zones.flatMap((z) => [z.price, z.cost])];
  const problem = amounts.some((text) => textToCents(text) === null)
    ? "Hay un monto vacío o que no es válido."
    : !zones.length
      ? "Deja al menos una zona a domicilio."
      : zones.some((z) => !z.name.trim() || !z.places.split(",").some((p) => p.trim()))
        ? "Cada zona necesita nombre y al menos una localidad."
        : null;

  const editZone = (key: string, patch: Partial<ZoneDraft>) => setZones((list) => list.map((z) => (z.key === key ? { ...z, ...patch } : z)));

  const submit = async () => {
    const cents = (source: Record<string, string>) => Object.fromEntries(Object.entries(source).map(([key, text]) => [key, textToCents(text)]));
    // A zone keeps its id when it is renamed; a new one takes it from its name.
    const withIds = zones.map((z) => ({ ...z, id: z.id ?? normalizeSearchText(z.name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") }));
    try {
      await save({
        variables: {
          expectedVersion: pricing.version,
          prices: {
            ...cents(prices),
            zones: withIds.map((z) => ({ id: z.id, name: z.name.trim(), places: z.places.split(",").map((p) => p.trim()).filter(Boolean), priceCents: textToCents(z.price) })),
          },
          costs: { ...cents(costs), zones: Object.fromEntries(withIds.map((z) => [z.id, textToCents(z.cost)])) },
        },
      });
      sileo.success({ title: "Precios guardados", description: "La página de precios los muestra en un par de minutos." });
    } catch (err) {
      sileo.error({ title: "No se pudo guardar", description: adminErrorText(err, "Intenta de nuevo.") });
    }
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!problem) void submit();
      }}
    >
      <AdminSectionCard title="Precios y costos" icon={Money03Icon} tone="green" description="En pesos. El costo es interno: nunca sale en la página ni en la API pública.">
        <div className={cn(LABEL_CLASS, "hidden grid-cols-[minmax(0,1fr)_9rem_9rem] gap-3 pb-2 sm:grid")} aria-hidden>
          <span />
          <span>Precio</span>
          <span>Costo</span>
        </div>
        <ul className="divide-y divide-dash-line">
          {ROWS.map((row) => (
            <li key={row.label} className="grid grid-cols-2 items-center gap-x-3 gap-y-1.5 py-2.5 sm:grid-cols-[minmax(0,1fr)_9rem_9rem]">
              <span className="col-span-2 text-sm text-dash-soft sm:col-span-1">{row.label}</span>
              {row.price ? <Amount label={`Precio: ${row.label}`} column="Precio" value={prices[row.price]} onChange={(v) => setPrices((p) => ({ ...p, [row.price!]: v }))} /> : <span className="hidden sm:block" />}
              {row.cost ? <Amount label={`Costo: ${row.label}`} column="Costo" value={costs[row.cost]} onChange={(v) => setCosts((c) => ({ ...c, [row.cost!]: v }))} /> : <span className="hidden sm:block" />}
            </li>
          ))}
        </ul>
      </AdminSectionCard>

      <AdminSectionCard
        title="Zonas a domicilio"
        icon={MapsLocation01Icon}
        tone="blue"
        description="El nombre se lee después de «A domicilio en». Quien pide elige una de las localidades."
        action={
          <AdminButton
            variant="outline"
            size="sm"
            icon={PlusSignIcon}
            onClick={() => setZones((list) => [...list, { key: `new-${Date.now()}`, id: null, name: "", places: "", price: "", cost: "" }])}
          >
            Agregar zona
          </AdminButton>
        }
      >
        <ul className="flex flex-col gap-3">
          {zones.map((zone) => (
            <li key={zone.key} className="grid grid-cols-2 items-end gap-3 rounded-[14px] border border-dash-line p-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_7rem_7rem_auto]">
              <ZoneField className="col-span-2 sm:col-span-1" id={`${zone.key}-name`} label="Nombre" value={zone.name} onChange={(name) => editZone(zone.key, { name })} />
              <ZoneField className="col-span-2 sm:col-span-1" id={`${zone.key}-places`} label="Localidades, con comas" value={zone.places} onChange={(places) => editZone(zone.key, { places })} />
              <ZoneField id={`${zone.key}-price`} label="Precio" value={zone.price} numeric onChange={(price) => editZone(zone.key, { price })} />
              <ZoneField id={`${zone.key}-cost`} label="Costo" value={zone.cost} numeric onChange={(cost) => editZone(zone.key, { cost })} />
              <AdminButton
                variant="danger-ghost"
                size="icon"
                icon={Delete02Icon}
                aria-label={`Quitar la zona ${zone.name}`}
                disabled={zones.length === 1}
                onClick={() => setZones((list) => list.filter((z) => z.key !== zone.key))}
              />
            </li>
          ))}
        </ul>
      </AdminSectionCard>

      <AdminSectionCard title="Descuentos" icon={PercentIcon} tone="amber" description="Se aplican solos en todas las zonas a domicilio cuando el paquete está completo. 0 = sin descuento.">
        <div className="grid gap-3 sm:grid-cols-2">
          {DISCOUNTS.map((row) => (
            <ZoneField key={row.price} id={row.price} label={row.label} value={prices[row.price]} numeric onChange={(v) => setPrices((p) => ({ ...p, [row.price]: v }))} />
          ))}
        </div>
      </AdminSectionCard>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-dash-line bg-dash-surface p-3.5">
        <span className={problem ? "text-sm font-medium text-tint-red-fg" : MONO_META_CLASS} role={problem ? "alert" : undefined}>
          {problem ?? `Versión ${pricing.version}${pricing.updatedAt ? ` · ${formatDateShort(pricing.updatedAt)}` : ""}`}
        </span>
        <AdminButton type="submit" variant="dark" disabled={saving || Boolean(problem)}>
          {saving ? "Guardando..." : "Guardar precios"}
        </AdminButton>
      </div>
    </form>
  );
}

function Amount({ label, column, value, onChange }: { label: string; column: string; value: string; onChange: (value: string) => void }) {
  return (
    <span className="min-w-0">
      {/* From `sm` up the column headings say it. */}
      <span className="mb-1 block text-[12px] text-dash-muted sm:hidden" aria-hidden>
        {column}
      </span>
      <input aria-label={label} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className={cn(adminInputClass, "tabular-nums")} />
    </span>
  );
}

function ZoneField({ id, label, value, onChange, numeric = false, className }: { id: string; label: string; value: string; onChange: (value: string) => void; numeric?: boolean; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className={adminLabelClass}>
        {label}
      </label>
      <input id={id} inputMode={numeric ? "decimal" : undefined} value={value} onChange={(e) => onChange(e.target.value)} className={cn(adminInputClass, numeric && "tabular-nums")} />
    </div>
  );
}
