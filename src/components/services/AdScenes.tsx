import { Caveat } from "next/font/google";

/**
 * The two scenes of the Facebook ad (2026-12-23), so whoever taps it recognizes the page:
 * the notebook, the spreadsheet and the chat of today, and everything in one system. They are
 * illustrations, not product screenshots; the dashboard says «Ejemplo». Colors are fixed in
 * both themes because they are paper and screens.
 */
const handwriting = Caveat({ subsets: ["latin"], weight: "700", display: "swap" });

const NOTES = [
  { text: "Técnico con Lety 10" },
  { text: "son 5", struck: "3 comidas" },
  { text: "Entrega al Centro" },
  { text: "Cita 4 o 5 pm?" },
  { text: "quién pidió esto?", alert: true },
  { text: "Cobrar a Don Beto" },
] as const;

const SHEET = [
  { product: "Cable", stock: "12", cost: "$48" },
  { product: "Módem", stock: "#¡REF!", cost: "$750", broken: true },
  { product: "Vasos", stock: "-3", cost: "$90", broken: true },
  { product: "Filtro", stock: "8", cost: "$120" },
] as const;

const CHAT = [
  { text: "¿Ya viene el técnico?", time: "9:12" },
  { text: "¿Con quién lo vio?", time: "11:40", mine: true },
  { text: "Por aquí mismo", time: "11:41" },
  { text: "Deja lo busco", time: "14:05", mine: true },
] as const;

/** Today: notebook, Excel and WhatsApp. */
export function TodayScene() {
  return (
    <div
      role="img"
      aria-label="Una libreta con pendientes tachados, un Excel de inventario con errores y un chat de WhatsApp donde nadie encuentra el dato"
      className="relative mx-auto h-[28rem] w-full max-w-[33rem] text-[#141414] sm:h-[29rem]"
    >
      <div className="absolute right-0 top-0 w-[60%] rotate-3 overflow-hidden rounded-sm bg-white text-[0.8rem] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] sm:text-[0.95rem]">
        <p className="truncate bg-[#1f7145] px-3 py-2.5 font-semibold text-white">inventario_final_v7 (2).xlsx</p>
        <div className="grid grid-cols-[1.6fr_1fr_1fr] [&>span]:border-b [&>span]:border-r [&>span]:border-[#d5d5d5] [&>span]:px-2.5 [&>span]:py-2">
          {["Producto", "Hay", "Costo"].map((heading) => (
            <span key={heading} className={`bg-[#eceeec] font-semibold ${heading === "Producto" ? "pl-9!" : ""}`}>
              {heading}
            </span>
          ))}
          {SHEET.flatMap((row) => [
            <span key={`${row.product}-name`} className="pl-9!">{row.product}</span>,
            <span key={`${row.product}-stock`} className={"broken" in row ? "font-bold text-[#b42318]" : ""}>
              {row.stock}
            </span>,
            <span key={`${row.product}-cost`}>{row.cost}</span>,
          ])}
        </div>
      </div>

      <div
        className={`${handwriting.className} absolute left-1 top-[27%] w-[50%] -rotate-6 border-[#e9a58c] bg-[#fdfaf3] bg-[repeating-linear-gradient(transparent_0_calc(2.3rem-1px),#b9c8e6_calc(2.3rem-1px)_2.3rem)] py-2 pl-9 pr-2 text-[1.3rem] leading-[2.3rem] text-[#1f3563] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] before:absolute before:inset-y-0 before:left-6 before:w-px before:bg-[#e9a58c] sm:text-[1.6rem]`}
      >
        {NOTES.map((note) => (
          <p key={note.text} className={`whitespace-nowrap ${"alert" in note ? "text-[#b42318]" : ""}`}>
            {"struck" in note ? <s>{note.struck}</s> : null} {note.text}
          </p>
        ))}
      </div>

      <div className="absolute bottom-0 right-1 flex w-[58%] rotate-[5deg] flex-col gap-2 rounded-2xl bg-[#e6ddd3] p-3 text-[0.82rem] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] sm:p-4 sm:text-[0.95rem]">
        {CHAT.map((message) => (
          <p
            key={message.text}
            className={`rounded-xl px-3 py-1.5 ${"mine" in message ? "self-end bg-[#d5f5c8]" : "self-start bg-white"}`}
          >
            {message.text} <span className="ml-1 whitespace-nowrap text-[0.7rem] text-[#5f5f5f]">{message.time}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

const TOTALS = [
  { label: "Pendientes", value: "6" },
  { label: "Terminados", value: "14" },
  { label: "Por cobrar", value: "2" },
] as const;

const ROWS = [
  { area: "Soporte", name: "Lety Ramos", detail: "10:00", status: "En camino", tone: "bg-[#fbd3b8] text-[#6b2f0a]" },
  { area: "Comida", name: "Mesa 4", detail: "5 platillos", status: "En cocina", tone: "bg-[#fbe29a] text-[#5c4300]" },
  { area: "Entrega", name: "Zona Centro", detail: "", status: "Entregado", tone: "bg-[#c5e8cd] text-[#14532d]" },
  { area: "Cita", name: "Consultorio", detail: "16:00", status: "Confirmada", tone: "bg-[#c5e8cd] text-[#14532d]" },
] as const;

/** After: the same errands of the notebook, in one place. */
export function OneSystemScene() {
  return (
    <div
      role="img"
      aria-label="Ejemplo de sistema: pendientes, terminados y por cobrar del día, con una visita de soporte, un pedido de comida, una entrega y una cita, cada una con su estado"
      className="rounded-[18px] bg-[#2a2725] p-2.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"
    >
      <div className="rounded-xl bg-[#f6f5f3] p-4 text-[#141414] sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-k-display text-[1.2rem] font-bold tracking-[-0.02em] sm:text-[1.4rem]">Hoy en tu negocio</p>
          <p className="text-sm text-[#6b6b6b]">Ejemplo</p>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {TOTALS.map((total) => (
            <div key={total.label} className="rounded-xl bg-white p-3">
              <p className="text-[0.72rem] text-[#5f5f5f] sm:text-sm">{total.label}</p>
              <p className="font-k-display text-[1.5rem] font-extrabold leading-tight tabular-nums">{total.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 divide-y divide-[#e4e1dc]">
          {ROWS.map((row) => (
            <div key={row.area} className="flex items-center gap-3 py-3 text-[0.88rem] sm:text-base">
              <span className="w-15 shrink-0 text-[0.8rem] font-semibold text-[#a8561f] sm:w-20 sm:text-sm">{row.area}</span>
              <span className="min-w-0 flex-1 leading-tight">
                <b className="font-semibold">{row.name}</b> <span className="text-[#5f5f5f]">{row.detail}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[0.75rem] font-semibold sm:text-sm ${row.tone}`}>
                {row.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
