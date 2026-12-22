"use client";

import { useState } from "react";
import { AdminButton, AdminModal } from "../ui";
import PosFeatureListEditor from "./PosFeatureListEditor";
import { cleanFeatures, ownFeatures, sameFeatures, type AdminPosPlan, type PosPlanFeature, type PosPlanUpdate } from "./plans";

/** Lo que incluyen todos los planes: se edita una vez y se guarda en cada uno. */
export default function AdminPosSharedFeaturesModal({
  open,
  ...props
}: {
  open: boolean;
  plans: AdminPosPlan[];
  shared: PosPlanFeature[];
  saving: boolean;
  onClose: () => void;
  onSave: (updates: PosPlanUpdate[]) => void;
}) {
  return open ? <SharedFeaturesForm {...props} /> : null;
}

function SharedFeaturesForm({
  plans,
  shared,
  saving,
  onClose,
  onSave,
}: {
  plans: AdminPosPlan[];
  shared: PosPlanFeature[];
  saving: boolean;
  onClose: () => void;
  onSave: (updates: PosPlanUpdate[]) => void;
}) {
  const [items, setItems] = useState(shared);
  const next = cleanFeatures(items);

  return (
    <AdminModal
      open
      onClose={() => !saving && onClose()}
      ariaLabel="Lo que incluyen todos los planes"
      title="Lo que incluyen todos"
      subtitle={`Se guarda en los ${plans.length} planes, visibles y apagados.`}
      size="lg"
      footer={
        <>
          <AdminButton variant="outline" disabled={saving} onClick={onClose}>
            Cancelar
          </AdminButton>
          <AdminButton
            disabled={saving || sameFeatures(next, shared)}
            onClick={() =>
              onSave(
                plans.map((plan) => ({
                  where: { id: plan.id },
                  data: { planFeatures: [...ownFeatures(plan, shared), ...next] },
                })),
              )
            }
          >
            {saving ? "Guardando..." : "Guardar en todos"}
          </AdminButton>
        </>
      }
    >
      <PosFeatureListEditor items={items} onChange={setItems} disabled={saving} />
    </AdminModal>
  );
}
