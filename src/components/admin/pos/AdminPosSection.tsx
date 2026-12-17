"use client";

import { POS_VISTAS, type PosVista } from "./constants";
import AdminPosActivityPanel from "./AdminPosActivityPanel";
import AdminPosBusinessesPanel from "./AdminPosBusinessesPanel";
import AdminPosOverview from "./AdminPosOverview";
import AdminPosPlansPanel from "./AdminPosPlansPanel";

/** Operaciones → Kadesh POS. Solo se monta la vista abierta, así cada una pide solo sus datos. */
export default function AdminPosSection({ vista }: { vista: PosVista }) {
  if (vista === POS_VISTAS.BUSINESSES) return <AdminPosBusinessesPanel />;
  if (vista === POS_VISTAS.PLANS) return <AdminPosPlansPanel />;
  if (vista === POS_VISTAS.ACTIVITY) return <AdminPosActivityPanel />;
  return <AdminPosOverview />;
}
