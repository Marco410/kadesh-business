# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Kadesh Negocios (app and marketing site):** sales teams and business owners in Mexico who prospect B2B clients. They extract businesses from Google Maps and INEGI with phone numbers and work them in the built-in CRM (pipeline, quotations, WhatsApp, workspaces).
- **Kadesh development services (`/servicios`):** business owners in Mexico, small (1 to 20 people: workshops, restaurants, shops, practices) and mid-sized (20 to 200 people with an area already living in Excel or several platforms), served equally. Most arrive from Facebook, TikTok or WhatsApp, usually on a phone. Their job: stop losing orders, stock and money in notebooks, Excel and WhatsApp groups by getting a system of their own.

## Product Purpose

kadesh.com.mx is both the public site and the authenticated app of Kadesh Negocios, a lead-extraction tool with an integrated CRM billed by subscription and credits. `/servicios` sells a different thing: custom software built by Marco Castañeda (software development engineer, not a systems engineer; director of Kadesh). Success on `/servicios` is a qualified diagnosis request or a WhatsApp conversation.

## Positioning

- Negocios: leads with phone numbers from Google Maps and INEGI, saved directly in a CRM, priced in MXN.
- Services: a real engineer who builds and operates his own products (Kadesh Negocios, Kadesh Pet, Kadesh Food) and turns a messy real process into a system the client owns, with invoice (CFDI), written contract and staged payments. Not "AI automation for everything".

## Operating Context

Services visitors read on a phone after a social post or a shared link, decide fast, and prefer WhatsApp over forms. Marco answers personally; in-person in Morelia, by video call elsewhere in Mexico and abroad.

## Capabilities and Constraints

- Frontend: Next.js on Cloudflare Workers; GraphQL API in kadesh-back (Keystone).
- Services form: name, business, WhatsApp, optional email, project type, goal, budget. Saved as a lead in Kadesh's own CRM (workspace "Servicios de desarrollo"); Marco is notified by email.
- Services pricing ("desde", MXN plus IVA): website $9,900, custom system $35,000, mobile app $60,000, monthly support $1,500. Payments 50/30/20. Marco has 7+ years of experience. Prices are set to signal "not the cheapest", never lowered to compete with Facebook freelancers.
- Delivery: 1 to 4 weeks depending on complexity. Code is handed over on GitHub; the client pays the server, or hosts on Marco's server for an extra monthly rent.
- Open facts: other projects (Kadesh POS) are left out until Marco confirms them. Any missing fact is marked `[PENDIENTE]` on the page.

## Brand Commitments

- Name: Kadesh. Services copy speaks in first person as Marco, backed by the Kadesh brand (a real person plus a company with working products).
- Voice: Mexican Spanish, direct and simple, understandable by a 12-year-old, no unnecessary jargon.
- No photo of Marco on `/servicios` (his decision, 2026-12-21).
- Visual system: `DESIGN.md`.

## Evidence on Hand

- Real products: Kadesh Negocios (kadesh.com.mx), Kadesh Pet (pet.kadesh.com.mx, Android app on Google Play), Kadesh Food (food.kadesh.com.mx).
- Real screenshots: `public/images/demo/` (Negocios panel), `public/images/ss/` (Kadesh Pet app), derived WebP in `public/images/servicios/`.
- No client testimonials, client logos, case studies or numbers for services. Do not invent them. Projects under NDA must never be named.

## Product Principles

1. Show, don't claim: working products and a clear process are the proof.
2. Real processes over buzzwords: talk about notebooks, Excel and WhatsApp, not "digital transformation".
3. The client owns the system and the data.
4. WhatsApp is a first-class path, as valid as the form.
5. Never fake trust: no invented testimonials, figures or clients.
