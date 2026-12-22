"use client";

import { useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import {
  CREATE_SAAS_QUOTATION_PRODUCT_MUTATION,
  UPDATE_SAAS_QUOTATION_PRODUCT_MUTATION,
  type CreateSaasQuotationProductResponse,
  type CreateSaasQuotationProductVariables,
  type SaasQuotationProductRow,
  type UpdateSaasQuotationProductResponse,
  type UpdateSaasQuotationProductVariables,
} from "./queries";
import {
  QUOTATION_DISCOUNT_TYPE,
  QUOTATION_DISCOUNT_TYPE_OPTIONS,
} from "kadesh/constants/constans";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { quotationModalTransition } from "./motion";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_BACKDROP_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  MODAL_TITLE_CLASS,
  REQUIRED_MARK_CLASS,
} from "../detail_lead/detailLeadStyles";

const inputClassName = `${INPUT_CLASS} min-h-10`;

function parseNum(raw: string): number | null {
  const t = raw.trim();
  if (!t) return null;
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export interface QuotationProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  mode: "create" | "edit";
  product: SaasQuotationProductRow | null;
  presetQuotationId?: string | null;
}

export default function QuotationProductFormModal({
  isOpen,
  onClose,
  onSuccess,
  mode,
  product,
  presetQuotationId = null,
}: QuotationProductFormModalProps) {
  const [quotationId, setQuotationId] = useState("");
  const [description, setDescription] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [taxRate, setTaxRate] = useState("");
  const [discountType, setDiscountType] = useState<string>(
    QUOTATION_DISCOUNT_TYPE.NONE,
  );
  const [discountValue, setDiscountValue] = useState("");
  const reduce = useReducedMotion();

  useApplyOnKeyChange(
    [
      isOpen,
      mode,
      presetQuotationId,
      product?.id,
      product?.quotation?.id,
      product?.description,
      product?.unitPrice,
      product?.quantity,
      product?.taxRate,
      product?.discountType,
      product?.discountValue,
    ].join("\0"),
    () => {
      if (!isOpen) return;
      if (mode === "edit" && product) {
        setQuotationId(product.quotation?.id ?? "");
        setDescription(product.description ?? "");
        setUnitPrice(product.unitPrice != null ? String(product.unitPrice) : "");
        setQuantity(product.quantity != null ? String(product.quantity) : "");
        setTaxRate(product.taxRate != null ? String(product.taxRate) : "");
        setDiscountType(
          product.discountType?.trim() || QUOTATION_DISCOUNT_TYPE.NONE,
        );
        setDiscountValue(
          product.discountValue != null ? String(product.discountValue) : "",
        );
        return;
      }
      setQuotationId(presetQuotationId?.trim() ?? "");
      setDescription("");
      setUnitPrice("");
      setQuantity("");
      setTaxRate("");
      setDiscountType(QUOTATION_DISCOUNT_TYPE.NONE);
      setDiscountValue("");
    },
  );

  const [createProduct, { loading: creating }] = useMutation<
    CreateSaasQuotationProductResponse,
    CreateSaasQuotationProductVariables
  >(CREATE_SAAS_QUOTATION_PRODUCT_MUTATION, {
    onCompleted: () => {
      sileo.success({ title: "Producto / servicio creado." });
      onSuccess?.();
      handleClose();
    },
    onError: (err) => {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo crear el ítem."),
      });
    },
  });

  const [updateProduct, { loading: updating }] = useMutation<
    UpdateSaasQuotationProductResponse,
    UpdateSaasQuotationProductVariables
  >(UPDATE_SAAS_QUOTATION_PRODUCT_MUTATION, {
    onCompleted: () => {
      sileo.success({ title: "Cambios guardados." });
      onSuccess?.();
      handleClose();
    },
    onError: (err) => {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo actualizar el ítem."),
      });
    },
  });

  function handleClose() {
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const up = parseNum(unitPrice);
    const qty = parseNum(quantity);
    const tax = parseNum(taxRate);
    const isNoDiscount = discountType === QUOTATION_DISCOUNT_TYPE.NONE;
    const discVal = isNoDiscount ? null : parseNum(discountValue);
    const discType = isNoDiscount ? null : discountType.trim() || null;

    if (mode === "create") {
      const qid = (presetQuotationId?.trim() || quotationId.trim());
      if (!qid) {
        sileo.error({ title: "Indica el ID de la cotización." });
        return;
      }
      if (up == null || qty == null) {
        sileo.error({ title: "Precio unitario y cantidad son obligatorios." });
        return;
      }
      createProduct({
        variables: {
          data: {
            quotation: { connect: { id: qid } },
            description: description.trim() || null,
            unitPrice: up,
            quantity: qty,
            taxRate: tax,
            discountType: discType,
            discountValue: discVal,
          },
        },
      });
      return;
    }

    if (!product?.id) return;
    if (up == null || qty == null) {
      sileo.error({ title: "Precio unitario y cantidad son obligatorios." });
      return;
    }
    updateProduct({
      variables: {
        where: { id: product.id },
        data: {
          description: description.trim() || null,
          unitPrice: up,
          quantity: qty,
          taxRate: tax,
          discountType: discType,
          discountValue: discVal,
        },
      },
    });
  }

  const saving = creating || updating;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="qp-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`fixed inset-0 z-[95] ${MODAL_BACKDROP_CLASS}`}
        onClick={handleClose}
      />
      <motion.div
        key="qp-content"
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
        transition={quotationModalTransition(reduce)}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 pointer-events-none"
      >
        <div
          className={`${MODAL_PANEL_CLASS} max-h-[85vh] max-w-lg`}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quotation-product-modal-title"
        >
          <div className={MODAL_HEADER_CLASS}>
            <h4
              id="quotation-product-modal-title"
              className={MODAL_TITLE_CLASS}
            >
              {mode === "create"
                ? "Agregar producto / servicio"
                : "Editar línea"}
            </h4>
            <button
              type="button"
              onClick={handleClose}
              className={`${MODAL_CLOSE_CLASS} -mr-1.5`}
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6"
          >
            <div>
              <label htmlFor="qp-description" className={FORM_LABEL_CLASS}>
                Descripción
              </label>
              <textarea
                id="qp-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Concepto o descripción del ítem"
                className={inputClassName}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="qp-unit-price" className={FORM_LABEL_CLASS}>
                  Precio unitario <span className={REQUIRED_MARK_CLASS}>*</span>
                </label>
                <input
                  id="qp-unit-price"
                  type="text"
                  inputMode="decimal"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  placeholder="0.00"
                  className={inputClassName}
                  required
                />
              </div>
              <div>
                <label htmlFor="qp-qty" className={FORM_LABEL_CLASS}>
                  Cantidad <span className={REQUIRED_MARK_CLASS}>*</span>
                </label>
                <input
                  id="qp-qty"
                  type="text"
                  inputMode="decimal"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="1"
                  className={inputClassName}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="qp-tax" className={FORM_LABEL_CLASS}>
                  Tasa de impuesto (%)
                </label>
                <input
                  id="qp-tax"
                  type="text"
                  inputMode="decimal"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  placeholder="16"
                  className={inputClassName}
                />
              </div>
              <div>
                <label htmlFor="qp-discount-type" className={FORM_LABEL_CLASS}>
                  Tipo de descuento
                </label>
                <select
                  id="qp-discount-type"
                  value={
                    QUOTATION_DISCOUNT_TYPE_OPTIONS.some(
                      (o) => o.value === discountType,
                    )
                      ? discountType
                      : discountType || QUOTATION_DISCOUNT_TYPE.NONE
                  }
                  onChange={(e) => setDiscountType(e.target.value)}
                  className={inputClassName}
                >
                  {discountType &&
                  !QUOTATION_DISCOUNT_TYPE_OPTIONS.some(
                    (o) => o.value === discountType,
                  ) ? (
                    <option value={discountType}>
                      {discountType} (valor en sistema)
                    </option>
                  ) : null}
                  {QUOTATION_DISCOUNT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="qp-discount-value" className={FORM_LABEL_CLASS}>
                Valor del descuento
              </label>
              <input
                id="qp-discount-value"
                type="text"
                inputMode="decimal"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className={inputClassName}
              />
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-dash-line pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                className={`${MODAL_SECONDARY_CLASS} min-h-11 sm:min-h-10`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className={`${MODAL_PRIMARY_CLASS} min-h-11 sm:min-h-10`}
              >
                {saving ? "Guardando…" : mode === "create" ? "Crear" : "Guardar"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
