import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { BrandScope, Container, MonoMeta } from "kadesh/components/brand";
import { BrandNavigation, Footer } from "kadesh/components/layout";

export type LegalTocItem = { id: string; label: string };

/**
 * Long-form typography for the legal text, applied to plain `h2`/`p`/`ul`/`a` children so the
 * pages keep their markup (and wording) as is. Measure ~68ch; no accent word, no decoration.
 */
const PROSE_CLASS = [
  "max-w-[68ch] text-[1.0625rem] leading-[1.7] text-k-ink-body",
  "[&_h2]:mt-14 [&_h2]:scroll-mt-28 [&_h2]:font-k-display [&_h2]:text-[1.5rem] [&_h2]:font-bold [&_h2]:leading-[1.2] [&_h2]:tracking-[-0.02em] [&_h2]:text-k-ink [&_h2]:text-balance",
  "[&_h2:first-child]:mt-0",
  "[&_p]:mt-4 [&_p]:text-pretty",
  "[&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2.5 [&_ul]:pl-6 [&_li]:pl-1 [&_li]:marker:text-k-ink-muted",
  "[&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:space-y-2.5 [&_ol]:pl-6",
  "[&_strong]:font-semibold [&_strong]:text-k-ink",
  "[&_a]:font-medium [&_a]:text-k-accent-strong [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[3px] [&_a]:break-words",
].join(" ");

type LegalDocumentProps = {
  /** The page's one H1. */
  title: string;
  subtitle?: string;
  /** Shown as a mono data line: «Última actualización: …». */
  updatedAt?: string;
  /** Section anchors; each `id` must exist on an `h2` of `children`. */
  toc?: readonly LegalTocItem[];
  /** Closing line under the text (address, date). */
  footnote?: ReactNode;
  /** Replace the site navigation and footer on pages that must stay apart from Kadesh Negocios. */
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Read-mode shell for legal pages on brand v2 (privacy, terms): site navigation, a quiet header,
 * a table of contents (collapsible on phones, sticky beside the text from `lg`) and the text in
 * one readable column. Server Component.
 */
export default function LegalDocument({
  title,
  subtitle,
  updatedAt,
  toc,
  footnote,
  header = <BrandNavigation />,
  footer = <Footer />,
  children,
}: LegalDocumentProps) {
  const hasToc = Boolean(toc && toc.length > 0);

  return (
    <BrandScope product="negocios">
      {header}
      <main className="min-h-[72vh] pb-18 pt-28 lg:pb-28 lg:pt-36">
        <Container>
          <header className="max-w-[52rem] border-b border-k-line pb-8 lg:pb-10">
            <h1 className="font-k-display text-[clamp(2.25rem,4.6vw,3.6rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-k-ink text-balance">
              {title}
            </h1>
            {subtitle ? <p className="mt-4 text-lg leading-[1.6] text-k-ink-body">{subtitle}</p> : null}
            {updatedAt ? <MonoMeta className="mt-4">Última actualización: {updatedAt}</MonoMeta> : null}
          </header>

          <div className={`mt-8 lg:mt-12 ${hasToc ? "lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16" : ""}`}>
            {hasToc && toc ? (
              <>
                <details className="group mb-10 rounded-[1.25rem] border border-k-line bg-k-surface lg:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-k-display font-semibold text-k-ink [&::-webkit-details-marker]:hidden">
                    Contenido
                    <HugeiconsIcon
                      icon={ArrowDown01Icon}
                      size={18}
                      aria-hidden
                      className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    />
                  </summary>
                  <TocList items={toc} className="border-t border-k-line px-3 py-3" />
                </details>

                <nav aria-label="Contenido" className="hidden lg:block">
                  <div className="sticky top-28">
                    <p className="px-3 font-k-display text-sm font-semibold text-k-ink">Contenido</p>
                    <TocList items={toc} className="mt-2" />
                  </div>
                </nav>
              </>
            ) : null}

            <article className={PROSE_CLASS}>{children}</article>
          </div>

          {footnote ? (
            <p className={`mt-14 border-t border-k-line pt-6 text-[0.95rem] leading-relaxed text-k-ink-muted ${hasToc ? "lg:ml-[19rem]" : ""}`}>
              {footnote}
            </p>
          ) : null}
        </Container>
      </main>
      {footer}
    </BrandScope>
  );
}

function TocList({ items, className = "" }: { items: readonly LegalTocItem[]; className?: string }) {
  return (
    <ol className={`space-y-0.5 ${className}`}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className="block rounded-xl px-3 py-2 text-[0.9rem] leading-snug text-k-ink-body transition-colors hover:bg-k-tile hover:text-k-ink"
          >
            {item.label}
          </a>
        </li>
      ))}
    </ol>
  );
}
