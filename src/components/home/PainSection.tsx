import { GOOGLE_PLACE_CATEGORIES } from "kadesh/constants/constans";
import { INEGI_DENUE_CATEGORIES } from "kadesh/constants/inegiDenueCategories";
import { Accent, PillButton, Section, TITLE_CLASS } from "kadesh/components/brand";
import { TRIAL_CTA_HREF, TRIAL_CTA_LABEL } from "kadesh/components/home/landing-cta";

const CATCH_ALL_LABELS = new Set(["otra", "negocios locales"]);

/** Google Maps and INEGI categories, without duplicates or catch-all labels. */
function landingCategoryChips(): { id: string; label: string }[] {
  const seen = new Set<string>();
  const chips: { id: string; label: string }[] = [];
  const add = (id: string, label: string) => {
    const key = label.trim().toLowerCase();
    if (!key || CATCH_ALL_LABELS.has(key) || seen.has(key)) return;
    seen.add(key);
    chips.push({ id, label });
  };
  for (const cat of GOOGLE_PLACE_CATEGORIES) add(cat.value, cat.label);
  for (const cat of INEGI_DENUE_CATEGORIES) add(cat.id, cat.label);
  return chips;
}

const categories = landingCategoryChips();
/** Doubled so the loop is seamless: the animation moves half the row. */
const categoriesRow = [...categories, ...categories];
/** Average chip width plus gap, and a speed slow enough to read each category as it passes. */
const ROW_SLOT_PX = 143;
const ROW_PX_PER_SEC = 32;
const marqueeDuration = `${Math.round((categoriesRow.length * ROW_SLOT_PX) / 2 / ROW_PX_PER_SEC)}s`;

/**
 * The problem before the product: names what the seller already lives (lists by hand, bought
 * databases that do not answer), then the answer on an ink card, then the categories ticker
 * (merged here from the old `CategoriesMarqueeSection`).
 */
export default function PainSection() {
  return (
    <Section id="el-problema" ariaLabelledby="el-problema-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <h2 id="el-problema-title" className={`${TITLE_CLASS} text-k-ink`}>
            Tu equipo no necesita más ganas. Necesita a quién <Accent>llamar.</Accent>
          </h2>
          <div className="mt-6 max-w-[58ch] space-y-5 text-lg leading-[1.6] text-k-ink-body">
            <p>
              La mayoría de los vendedores pierde la mañana armando listas: copiando teléfonos de
              Google, buscando en Facebook o llamando a una base de Excel que alguien compró hace dos
              años.
            </p>
            <p>
              La mitad de esos números ya no existen. Los que sí contestan ya escucharon a otros diez
              vendedores ese mes. Y mientras tanto pagas un CRM por cada usuario que, al final del día,
              tiene pocas llamadas registradas y nada que cotizar.
            </p>
          </div>
        </div>

        <div className="self-end rounded-k-card bg-k-ink p-7 text-k-on-ink sm:p-9">
          <p className="font-k-display text-[1.45rem] font-semibold leading-[1.3] tracking-[-0.02em] text-balance">
            Con Kadesh eliges la ciudad, el giro y el radio. En menos de un minuto tienes negocios
            activos, con teléfono, en un CRM que todo tu equipo comparte.
          </p>
          <p className="mt-4 leading-relaxed opacity-75">Y cada mañana Kadesh AI te dice a quién llamar primero.</p>
          <PillButton href={TRIAL_CTA_HREF} fullWidthOnPhone className="mt-8">
            {TRIAL_CTA_LABEL}
          </PillButton>
        </div>
      </div>

      <div className="mt-14 border-t border-k-line pt-8 lg:mt-20">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-center lg:gap-10">
          <div>
            <h3 className="font-k-display text-[1.35rem] font-bold leading-tight tracking-[-0.025em] text-k-ink">
              Más de 150 giros, en cualquier ciudad
            </h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-k-ink-body">
              <strong className="font-semibold text-k-ink">¿Qué giros puedo prospectar?</strong> De
              dentistas a talleres: salud, legal, restaurantes, comercios y oficios, en Google Maps y en
              INEGI.
            </p>
          </div>
          <div className="categories-marquee-fade relative w-full overflow-hidden" aria-hidden>
            <div
              className="flex w-max gap-2 whitespace-nowrap animate-marquee-slow motion-reduce:animate-none"
              style={{ animationDuration: marqueeDuration }}
            >
              {categoriesRow.map((cat, index) => (
                <span
                  key={`${cat.id}-${index}`}
                  className="inline-flex items-center rounded-full border border-k-line bg-k-surface px-3.5 py-2 text-sm text-k-ink-body"
                >
                  {cat.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
