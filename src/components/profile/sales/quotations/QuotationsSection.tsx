"use client";

import { motion, useReducedMotion } from "framer-motion";
import QuotationsListPanel from "./QuotationsListPanel";
import { quotationFadeUp, quotationMotionTransition } from "./motion";

export interface QuotationsSectionProps {
  userId: string;
}

/** The header (tone tile, title, meta and the one orange action) lives in the list panel. */
export default function QuotationsSection({ userId }: QuotationsSectionProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="w-full"
      data-user-id={userId}
      variants={quotationFadeUp(reduce)}
      transition={quotationMotionTransition(reduce)}
      initial="hidden"
      animate="show"
    >
      <QuotationsListPanel userId={userId} />
    </motion.div>
  );
}
