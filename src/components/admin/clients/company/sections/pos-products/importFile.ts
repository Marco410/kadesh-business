import { parseCents, parseMilli, UNIT_OPTIONS, VAT_OPTIONS } from "./format";

/** Reads a product file (.xlsx or CSV) in the browser. Same columns as the import of Kadesh POS. */

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 20_000;

/** `PosImportRowInput` of kadesh-back. */
export type ImportRow = {
  name: string;
  priceCents: number;
  sku?: string;
  barcode?: string;
  costCents?: number;
  category?: string;
  brand?: string;
  unit?: string;
  type?: string;
  taxBps?: number;
  vatExempt?: boolean;
  stockMilli?: number;
  minMilli?: number;
};

export type ParsedFile = { rows: ImportRow[]; problems: string[] };

type Column = "name" | "price" | "sku" | "barcode" | "cost" | "category" | "brand" | "unit" | "type" | "tax" | "stock" | "min";

/** Headers without accents, in lower case. */
const COLUMNS: Record<string, Column> = {
  nombre: "name",
  producto: "name",
  name: "name",
  precio: "price",
  price: "price",
  sku: "sku",
  clave: "sku",
  codigo: "barcode",
  "codigo de barras": "barcode",
  barcode: "barcode",
  costo: "cost",
  cost: "cost",
  categoria: "category",
  category: "category",
  marca: "brand",
  brand: "brand",
  unidad: "unit",
  unit: "unit",
  tipo: "type",
  type: "type",
  iva: "tax",
  "iva %": "tax",
  impuesto: "tax",
  existencia: "stock",
  stock: "stock",
  inventario: "stock",
  minimo: "min",
  min: "min",
};

const TYPES: Record<string, string> = { piece: "piece", pieza: "piece", bulk: "bulk", granel: "bulk", "a granel": "bulk", service: "service", servicio: "service" };

const UNITS: Record<string, string> = {
  ...Object.fromEntries(UNIT_OPTIONS.flatMap((u) => [[u.value, u.value], [plain(u.label), u.value]])),
  pza: "pz",
  pzas: "pz",
  piezas: "pz",
  kilo: "kg",
  kilos: "kg",
  lt: "l",
  litros: "l",
  metros: "m",
  serv: "serv",
  servicio: "serv",
};

const TEMPLATE =
  "nombre,precio,sku,código de barras,costo,categoría,marca,unidad,tipo,iva,existencia,mínimo\n" +
  "Refresco cola 600 ml,18.50,REF-600,7501055300075,12.40,Bebidas,,pz,piece,16,24,6\n" +
  "Croqueta a granel,65,CRO-KG,,48,Mascotas,,kg,bulk,16,10.5,3\n";

export function downloadTemplate() {
  // The BOM makes Excel read the accents right.
  const url = URL.createObjectURL(new Blob(["\ufeff" + TEMPLATE], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "plantilla-productos-kadesh-pos.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function plain(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

/** «12,50» is 12.50; «1,250» is still 1250. */
const decimalComma = (text: string) => (/^\$?\s*\d+,\d{1,2}$/.test(text) ? text.replace(",", ".") : text);

/** "16", "16 %", "exento" or 0.16 (a percent cell of Excel). */
function parseVat(text: string): { taxBps: number; vatExempt: boolean } | null {
  if (plain(text) === "exento") return { taxBps: 0, vatExempt: true };
  const value = Number(text.replace("%", "").replace(",", ".").trim() || "x");
  const bps = Math.round((value > 0 && value < 1 ? value * 100 : value) * 100);
  return VAT_OPTIONS.some((o) => o.value === String(bps)) ? { taxBps: bps, vatExempt: false } : null;
}

function toRow(cell: (column: Column) => string): ImportRow | string {
  const name = cell("name");
  if (!name) return "falta el nombre.";
  const priceCents = parseCents(decimalComma(cell("price")));
  if (priceCents == null) return "el precio no es válido.";
  const row: ImportRow = { name, priceCents };

  for (const column of ["sku", "barcode", "category", "brand"] as const) {
    if (cell(column)) row[column] = cell(column);
  }
  // Excel turns a long code into 7.50106E+12 when it saves a CSV: its last digits are lost.
  if ([row.barcode, row.sku].some((code) => code && /^\d(\.\d+)?e\+\d+$/i.test(code))) {
    return "Excel recortó el código. Dale formato de Número sin decimales a esa columna o sube el .xlsx.";
  }
  if (cell("cost")) {
    const cost = parseCents(decimalComma(cell("cost")));
    if (cost == null) return `el costo «${cell("cost")}» no es válido.`;
    row.costCents = cost;
  }
  if (cell("type")) {
    row.type = TYPES[plain(cell("type"))];
    if (!row.type) return `el tipo «${cell("type")}» no existe. Usa piece, bulk o service.`;
  }
  if (cell("unit")) {
    row.unit = UNITS[plain(cell("unit"))];
    if (!row.unit) return `la unidad «${cell("unit")}» no existe. Usa pz, kg, g, l, m, caja o paq.`;
  }
  if (cell("tax")) {
    const vat = parseVat(cell("tax"));
    if (!vat) return `el IVA «${cell("tax")}» no es válido. Usa 16, 8, 0 o exento.`;
    Object.assign(row, vat);
  }
  for (const [column, field, label] of [["stock", "stockMilli", "la existencia"], ["min", "minMilli", "el mínimo"]] as const) {
    if (!cell(column) || row.type === "service") continue;
    const milli = parseMilli(decimalComma(cell(column)), row.type ?? "piece");
    if (milli == null) return `${label} «${cell(column)}» no es una cantidad válida${row.type === "bulk" ? "" : ". Por pieza van números enteros; a granel usa el tipo bulk"}.`;
    row[field] = milli;
  }
  return row;
}

/** Rows ready to send, and why each of the others was left out, by its line in the file. */
function toRows(table: unknown[][]): ParsedFile {
  const text = (value: unknown) => (value == null ? "" : String(value).trim());
  const headers = (table[0] ?? []).map((h) => COLUMNS[plain(text(h))]);
  if (!headers.includes("name") || !headers.includes("price")) {
    throw new Error("La primera fila debe tener los encabezados, y al menos «nombre» y «precio». Descarga la plantilla como guía.");
  }
  const rows: ImportRow[] = [];
  const problems: string[] = [];
  const lines = table.map((cells, i) => ({ cells, line: i + 1 })).slice(1).filter(({ cells }) => cells.some((c) => text(c)));
  for (const { cells, line } of lines.slice(0, MAX_ROWS)) {
    const row = toRow((column) => text(cells[headers.indexOf(column)]));
    if (typeof row === "string") problems.push(`Fila ${line}: ${row}`);
    else rows.push(row);
  }
  if (lines.length > MAX_ROWS) problems.push(`Solo se toman las primeras ${MAX_ROWS.toLocaleString("es-MX")} filas.`);
  return { rows, problems };
}

/** Throws an `Error` whose message is for the user. Each parser is downloaded only when it is used. */
export async function readProductFile(file: File): Promise<ParsedFile> {
  if (file.size > MAX_FILE_BYTES) throw new Error("El archivo pesa más de 5 MB. Pártelo en varios.");
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import("read-excel-file/browser");
    const sheet = await readSheet(file).catch(() => {
      throw new Error("No pudimos leer ese Excel. Revisa que abra bien y guárdalo de nuevo como .xlsx.");
    });
    return toRows(sheet as unknown[][]);
  }
  if (!/\.csv$/i.test(file.name)) throw new Error("Sube un archivo .xlsx o .csv. Si es .xls, ábrelo en Excel y guárdalo como .xlsx.");
  const bytes = await file.arrayBuffer();
  let content: string;
  try {
    content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // Excel on Windows saves a plain CSV like this.
    content = new TextDecoder("windows-1252").decode(bytes);
  }
  const { default: Papa } = await import("papaparse");
  return toRows(Papa.parse<string[]>(content).data);
}

/** The same content gives the same key: a batch sent again is recognized instead of duplicated. */
export async function contentKey(rows: ImportRow[]): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(rows)));
  return Array.from(new Uint8Array(digest).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}
