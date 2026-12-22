import type { ReactNode } from "react";
import { LEAD_CLASS, TITLE_CLASS } from "./Typography";

/** Page width and side padding shared by every brand v2 block. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[77.5rem] px-4 sm:px-6 ${className}`}>{children}</div>;
}

type SectionProps = {
  id?: string;
  children: ReactNode;
  /** `canvas` inherits the page canvas; `surface` is a white band for contrast between blocks. */
  tone?: "canvas" | "surface";
  /** `tight` for bands between sections (cost band, referral strip). */
  spacing?: "default" | "tight";
  ariaLabel?: string;
  ariaLabelledby?: string;
  className?: string;
};

const TONE = { canvas: "", surface: "bg-k-surface" } as const;
const SPACING = { default: "py-18 lg:py-30", tight: "py-8 lg:py-12" } as const;

/** A landing block: vertical rhythm from DESIGN.md and the shared container. */
export function Section({
  id,
  children,
  tone = "canvas",
  spacing = "default",
  ariaLabel,
  ariaLabelledby,
  className = "",
}: SectionProps) {
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      className={`scroll-mt-24 ${TONE[tone]} ${SPACING[spacing]} ${className}`}
    >
      <Container>{children}</Container>
    </section>
  );
}

type SectionHeadingProps = {
  title: ReactNode;
  id?: string;
  /**
   * The question a search or answer engine would ask (`¿Cuánto cuesta…?`). It opens the lead in
   * bold, followed by the direct answer, instead of sitting as a label above the title.
   */
  question?: string;
  lead?: ReactNode;
  /** `split`: title left, lead right (desktop). `center` for short closing blocks. */
  align?: "split" | "left" | "center";
  className?: string;
};

/** H2 with an optional serif `Accent` word inside `title`, plus the lead. */
export function SectionHeading({ title, id, question, lead, align = "split", className = "" }: SectionHeadingProps) {
  const layout =
    align === "split"
      ? "grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-12"
      : align === "center"
        ? "mx-auto grid max-w-3xl justify-items-center gap-4 text-center"
        : "grid max-w-3xl gap-4";

  return (
    <div className={`mb-9 lg:mb-12 ${layout} ${className}`}>
      <h2 id={id} className={`${TITLE_CLASS} text-k-ink`}>
        {title}
      </h2>
      {question || lead ? (
        <p className={`${LEAD_CLASS} ${align === "center" ? "mx-auto" : ""}`}>
          {question ? <strong className="font-semibold text-k-ink">{question} </strong> : null}
          {lead}
        </p>
      ) : null}
    </div>
  );
}
