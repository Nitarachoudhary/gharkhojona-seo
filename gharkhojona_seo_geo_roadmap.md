# GharKhojoNa — Final SEO, GEO & Luxe Deployment Roadmap

**Status:** ALL PHASES (1–4 + LUXE) COMPLETE — Ready for One-Shot Netlify Deployment

## 1. Files Included in `gharkhojona_final_bundle.zip`
Replace / add these exact files in your repository root (keep your existing `assets/` folder and `netlify/edge-functions/og-property` untouched):

| File Path in Repo | What Changed |
| :--- | :--- |
| `index.html` | GA4 (`G-ZNLVM14CLK`) + society-level attribution, 7-day GBP hours sync, fixed JSON-LD logo & YouTube `sameAs`, favicon, local fallbacks (removed `pravatar.cc` / `placehold.co` / `via.placeholder.com`), 12s SEO-safe popup delay, 76 synced societies, restored Mobile Sticky Bottom CTA bar, EMI & UP Stamp Duty Calculator, working footer alert form, and the new **Black & Gold `✦ Luxe` (Villas & Luxury Floors)** navbar/hero/section + Admin Panel support. |
| `team-panel.html` | Synced with all 76 societies/commercial hubs + new `✦ Luxe (Villa / Luxury Floor)` property type and Black & Gold badge option. |
| `build-seo.js` | Fixed `#resGrid`, `#commGrid`, and `#luxeGrid` static pre-rendering into `dist/index.html`; generates dedicated Black & Gold `/luxe/` page; 5 E-E-A-T trust pages (`/about-us/`, `/verification-process/`, `/contact-us/`, `/privacy-policy/`, `/terms/`); 76 society & commercial project pages (`/societies/<slug>/`, `/commercial/<slug>/`); 14 keyword & Ghaziabad locality hubs; individual `/property/<slug>/` pages; branded `404.html`; AI-friendly `llms.txt`; `sitemap.xml` & `robots.txt`. |
| `data/societies.json` | Master catalog of 76 residential societies, commercial malls, and new launches (40 existing + 36 new add-ons) with GEO overviews, connectivity notes, UP-RERA fields, and FAQs. |
| `netlify.toml` | Preserves `node build-seo.js`, `publish = "dist"`, Node 20, and `og-property` edge function; adds long-term `/assets/*` caching and security headers. |

## 2. Optional Assets to Drop Into `assets/` (No Broken Links While You Upload)
Every new page safely falls back to `assets/Rajnagar_extension.jpeg` until you upload the matching file:
- `assets/favicon.png` (512×512 PNG square brand mark for Google Search & browser tabs)
- `assets/Elevation.jpg` and `assets/Floor-plan.jpg` (featured on the Black & Gold `/luxe/` page)
- New society & commercial `.webp` images listed in Phase 3 (`TT_Atlas.webp`, `SG_Orchard.webp`, `SG_Vista.webp`, `SCC_Blossom.webp`, etc.)

## 3. Post-Deployment Verification Checklist (10 Minutes)
1. **Deploy to Netlify:** Commit/push the 5 files (or drag-and-drop via Git) and confirm the Netlify build log prints: `SEO & GEO build complete: ... crawlable URLs + /luxe/ + 404.html + llms.txt generated in /dist.`
2. **Spot-Check Live URLs:**
   - `https://www.gharkhojona.com/` (check Residential, Commercial, and Black & Gold Luxe section)
   - `https://www.gharkhojona.com/luxe/`
   - `https://www.gharkhojona.com/about-us/` and `/verification-process/`
   - `https://www.gharkhojona.com/societies/kw-srishti/` and `/commercial/kw-delhi-6-mall/`
   - `https://www.gharkhojona.com/sitemap.xml` and `https://www.gharkhojona.com/llms.txt`
3. **Google Search Console:** Submit `https://www.gharkhojona.com/sitemap.xml` under **Sitemaps** and run **URL Inspection → Request Indexing** on `/`, `/luxe/`, and `/about-us/`.
4. **Google Analytics 4:** Open **Realtime** in GA4 property `567441220` (`G-ZNLVM14CLK`) and click a WhatsApp button to confirm `whatsapp_click` fires with `society_name` and `page_path`.
5. **UP-RERA Agent ID (When Ready):** Paste your UP-RERA Agent Registration ID into `UP_RERA_AGENT_ID` in `build-seo.js` and uncomment the footer line in `index.html`.
