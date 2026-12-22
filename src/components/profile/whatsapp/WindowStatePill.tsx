import { WINDOW_TONE, toneChipClass, type WindowState } from "./whatsappStyles";

/** 24 h window pill copy (the state comes from the chat panel's own status query). */
const WINDOW_LABEL: Record<WindowState, { text: string; title: string }> = {
  open: { text: "Ventana abierta", title: "Puedes escribirle libre: te escribió en las últimas 24 h" },
  closing: { text: "Ventana por cerrar", title: "Su último mensaje tiene más de 20 h: la ventana de 24 h cierra pronto" },
  closed: { text: "Ventana cerrada", title: "Pasaron más de 24 h sin que te escriba: solo puedes mandar una plantilla aprobada" },
};

/** Tinted pill with the 24 h window state; nothing while the state is unknown. */
export default function WindowStatePill({ state }: { state: WindowState | null }) {
  if (!state) return null;
  const label = WINDOW_LABEL[state];
  return (
    <span className={toneChipClass(WINDOW_TONE[state])} title={label.title}>
      <span aria-hidden="true" className="size-[6px] shrink-0 rounded-full bg-current" />
      {label.text}
    </span>
  );
}
