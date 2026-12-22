"use client";

import { useEffect, useState } from "react";
import { PillButton } from "kadesh/components/brand";
import { TRIAL_CTA_HREF, TRIAL_CTA_LABEL } from "kadesh/components/home/landing-cta";

/**
 * Phone-only bar with the one action always at hand. Hidden while the hero (which has its own
 * button) is on screen, so the phone never shows two trial buttons at once. Ink, not accent:
 * it is page chrome, like the navigation; the accent stays for the buttons inside the page.
 */
export default function StickyTrialBar({ heroId }: { heroId: string }) {
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), {
      rootMargin: "0px 0px -35% 0px",
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [heroId]);

  return (
    <div
      inert={heroVisible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-k-line bg-[color-mix(in_srgb,var(--k-surface)_92%,transparent)] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-[14px] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:hidden ${
        heroVisible ? "translate-y-full" : "translate-y-0"
      }`}
    >
      <PillButton href={TRIAL_CTA_HREF} variant="ink" fullWidthOnPhone>
        {TRIAL_CTA_LABEL}
      </PillButton>
    </div>
  );
}
