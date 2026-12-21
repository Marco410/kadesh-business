---
version: 1
slug: "src-components-services-servicespage-tsx"
primary_target: "src/components/services/ServicesPage.tsx"
related_targets: ["src/app/servicios/page.tsx"]
---

# Surface brief: /servicios

Scope: public page kadesh.com.mx/servicios (src/components/services/, src/app/servicios/).
Mode: Persuade.
Audience: small and mid-sized business owners in Mexico, mostly on a phone from Facebook, TikTok or WhatsApp.
Job: believe a real engineer can turn their notebook/Excel/WhatsApp process into a system they own, then request the free diagnosis or write on WhatsApp.
Proof: Marco's own running products (Kadesh Negocios, Kadesh Pet, Kadesh Food) with real screenshots; written process and terms. No photo of Marco, no testimonials.
Constraints: keep the ten sections in the brief's order, all copy, the form behaviour, Meta pixel events and every [PENDIENTE] marker. DESIGN.md tokens; CTAs from home/landing-cta.ts (AA contrast).

## Direction contract

THESIS: The page is a signed letter from the engineer to the business owner, written on white sheets laid over the Kadesh orange field. It refuses the agency landing: dark hero, glowing orbs, eyebrow pill and rows of equal icon cards.

OWN-WORLD: Home's orange brand field (orange-700 to orange-900) as the desk; white letter sheets with 16px radius and orange-tinted soft shadow carry every message; ink #212121 on paper, Poppins bold for headlines, a round ink "MC" monogram as the signature seal, ruled lines like a notebook for lists, real product screenshots pinned beside the letter as the only imagery.

STORY: The visitor reads "Hola, soy Marco" and the promise, sees the products he built, recognises their own problem on a ruled list, understands the five steps and the terms, then requests the diagnosis on a reply sheet or opens WhatsApp.

FIRST VIEWPORT: Phone: orange field, nav, one white sheet holding greeting, H1 (about 28px), one-sentence offer, signature row with monogram, primary "Quiero un diagnóstico gratis" and secondary WhatsApp, both inside the sheet; real product thumbnails peek under the sheet. Desktop: the sheet at left (about 640px), the three real screenshots fanned and pinned at right, both buttons inside the sheet above the fold.

FORM: Carta de Marco, position 3 of the grounded list, seed:f1ebfcc9a94c23dd.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Signature interaction: on load the hero sheet settles onto the field (short rise with a 0.6deg rotation easing to flat, transform only, visible by default, off under prefers-reduced-motion).

Open decisions: prices, years, times, payment terms, Kadesh Food screenshot, extra project (all [PENDIENTE]).
