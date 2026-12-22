import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";

export type PillButtonVariant = "accent" | "ink" | "light" | "ghost" | "ghost-on-dark";
export type PillButtonSize = "md" | "sm";

type CommonProps = {
  children: ReactNode;
  variant?: PillButtonVariant;
  size?: PillButtonSize;
  /** The ink circle with the arrow on the right. Off for secondary actions. */
  arrow?: boolean;
  /** Full width on phones (label left, arrow right); natural width from `sm` up. */
  fullWidthOnPhone?: boolean;
  className?: string;
};

type LinkProps = CommonProps & {
  href: string;
  /** Opens in a new tab with `rel="noopener noreferrer"`. */
  external?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

type ButtonProps = CommonProps & {
  href?: undefined;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
};

export type PillButtonProps = LinkProps | ButtonProps;

const BASE =
  "group inline-flex shrink-0 items-center gap-3.5 rounded-full font-k-display font-semibold tracking-[-0.01em] whitespace-nowrap transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-k-accent-strong disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none";

const VARIANT: Record<PillButtonVariant, { pill: string; dot: string }> = {
  accent: {
    pill: "bg-k-accent text-[#141414] hover:bg-[color-mix(in_srgb,var(--k-accent)_88%,#fff)]",
    dot: "bg-[#141414] text-white",
  },
  ink: {
    pill: "bg-k-ink text-k-on-ink",
    dot: "bg-k-accent text-[#141414]",
  },
  light: {
    pill: "bg-white text-[#141414] hover:bg-[#f6f5f3]",
    dot: "bg-k-accent text-[#141414]",
  },
  ghost: {
    pill: "border-[1.5px] border-k-line bg-transparent text-k-ink hover:border-k-ink",
    dot: "bg-k-ink text-k-on-ink",
  },
  "ghost-on-dark": {
    pill: "border-[1.5px] border-white/30 bg-transparent text-white hover:border-white",
    dot: "bg-white text-[#141414]",
  },
};

const SIZE: Record<PillButtonSize, { withArrow: string; plain: string; dot: string; icon: number }> = {
  md: { withArrow: "h-14 pl-6.5 pr-1.5 text-[1.02rem]", plain: "h-14 px-6.5 text-[1.02rem]", dot: "size-11", icon: 18 },
  sm: { withArrow: "h-11 pl-4.5 pr-1 text-[0.92rem]", plain: "h-11 px-4.5 text-[0.92rem]", dot: "size-9", icon: 16 },
};

/**
 * Split pill CTA (DESIGN.md → PillButton): label on the left, a circle with an arrow on the right
 * that turns on hover. One `accent` per view; secondary actions use `ghost` without arrow.
 * Renders a Next `Link`, an external `<a>` or a `<button>`.
 */
export default function PillButton(props: PillButtonProps) {
  const { children, variant = "accent", size = "md", arrow = true, fullWidthOnPhone = false, className = "" } = props;
  const tone = VARIANT[variant];
  const dims = SIZE[size];
  const width = fullWidthOnPhone ? (arrow ? "w-full justify-between sm:w-auto" : "w-full justify-center sm:w-auto") : "justify-center";
  const classes = `${BASE} ${tone.pill} ${arrow ? dims.withArrow : dims.plain} ${width} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {arrow ? (
        <span
          aria-hidden
          className={`grid ${dims.dot} shrink-0 place-items-center rounded-full ${tone.dot} transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[3px] group-hover:-rotate-45 motion-reduce:transition-none`}
        >
          <HugeiconsIcon icon={ArrowRight02Icon} size={dims.icon} strokeWidth={2} />
        </span>
      ) : null}
    </>
  );

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a href={props.href} target="_blank" rel="noopener noreferrer" onClick={props.onClick} className={classes}>
          {content}
        </a>
      );
    }
    return (
      <Link href={props.href} onClick={props.onClick} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type={props.type ?? "button"} disabled={props.disabled} onClick={props.onClick} className={classes}>
      {content}
    </button>
  );
}
