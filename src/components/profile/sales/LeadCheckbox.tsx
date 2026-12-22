"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";

type LeadCheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** Classes for the 18px box wrapper (e.g. to place it on dark surfaces). */
  wrapperClassName?: string;
};

/**
 * Native checkbox with the brand v2 look: 18px, 6px radius, ink fill when checked.
 * The input stays real (keyboard, screen readers, indeterminate) and only its look is custom.
 */
const LeadCheckbox = forwardRef<HTMLInputElement, LeadCheckboxProps>(
  function LeadCheckbox({ className, wrapperClassName, ...props }, ref) {
    return (
      <span className={cn("relative inline-grid size-[18px] shrink-0 place-items-center", wrapperClassName)}>
        <input
          ref={ref}
          type="checkbox"
          className={cn(
            "peer size-[18px] cursor-pointer appearance-none rounded-[6px] border-[1.5px] border-dash-line-strong bg-dash-surface transition-colors checked:border-dash-ink checked:bg-dash-ink indeterminate:border-dash-ink indeterminate:bg-dash-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:outline-[#ffa366]",
            className,
          )}
          {...props}
        />
        <HugeiconsIcon
          icon={Tick02Icon}
          size={12}
          strokeWidth={2.6}
          aria-hidden="true"
          className="pointer-events-none absolute text-dash-on-ink opacity-0 peer-checked:opacity-100"
        />
        <HugeiconsIcon
          icon={MinusSignIcon}
          size={12}
          strokeWidth={2.6}
          aria-hidden="true"
          className="pointer-events-none absolute text-dash-on-ink opacity-0 peer-indeterminate:opacity-100"
        />
      </span>
    );
  },
);

export default LeadCheckbox;
