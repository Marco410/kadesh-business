/** Money in cents and quantities in thousandths, as kadesh-back stores them (`models/Pos`). */

const QTY_SCALE = 1000;
const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const quantity = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 3 });

export const formatCents = (cents: number) => money.format(cents / 100);
export const centsToText = (cents: number | null) => (cents ? (cents / 100).toFixed(2) : "");
export const milliToText = (milli: number | null) => String((milli ?? 0) / QTY_SCALE);
export const formatStock = (milli: number | null, unit: string) => `${quantity.format((milli ?? 0) / QTY_SCALE)} ${unit}`;

function parseNumber(text: string): number | null {
  const clean = text.replace(/[$,\s]/g, "");
  if (!clean) return null;
  const value = Number(clean);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function parseCents(text: string): number | null {
  const value = parseNumber(text);
  return value == null ? null : Math.round(value * 100);
}

/** Null when it is not a quantity the product can have: pieces are whole, bulk has 3 decimals. */
export function parseMilli(text: string, type: string): number | null {
  const value = parseNumber(text);
  if (value == null) return null;
  const milli = Math.round(value * QTY_SCALE);
  if (Math.abs(value * QTY_SCALE - milli) > 0.001) return null;
  return type !== "bulk" && milli % QTY_SCALE !== 0 ? null : milli;
}

export const TYPE_OPTIONS = [
  { value: "piece", label: "Por pieza" },
  { value: "bulk", label: "A granel (kg, litro, metro)" },
  { value: "service", label: "Servicio (sin existencia)" },
];

export const UNIT_OPTIONS = [
  { value: "pz", label: "Pieza" },
  { value: "kg", label: "Kilogramo" },
  { value: "g", label: "Gramo" },
  { value: "l", label: "Litro" },
  { value: "m", label: "Metro" },
  { value: "caja", label: "Caja" },
  { value: "paq", label: "Paquete" },
];

export const VAT_OPTIONS = [
  { value: "1600", label: "IVA 16 %" },
  { value: "800", label: "IVA 8 % (frontera)" },
  { value: "0", label: "IVA 0 % (tasa cero)" },
  { value: "exempt", label: "Exento de IVA" },
];

const MAX_SIDE = 800;
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;

/** The photo at 800 px a side at most (~100–300 KB): the back refuses more than 2 MB. */
export async function shrinkPhoto(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("La foto debe ser JPG, PNG o WebP.");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("La foto pesa más de 20 MB.");
  const failed = new Error("Tu navegador no pudo preparar la foto.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw failed;
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  let blob = await encode("image/webp");
  if (blob?.type !== "image/webp") blob = await encode("image/jpeg");
  if (!blob) throw failed;
  return new File([blob], blob.type === "image/webp" ? "producto.webp" : "producto.jpg", { type: blob.type });
}
