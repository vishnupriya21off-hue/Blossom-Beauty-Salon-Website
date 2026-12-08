# Blossom Beauty Salon — Design & Architecture Specification
*(Blueprint derived from inspecting `https://premium-barbershop.ca/` and adapted to Blossom Beauty Salon)*

## 1. Layout & Section Architecture
- **Container & Spacing Scale**:
  - `.wrap`: `max-width: calc(1100px + gutters)` (`24px` mobile, `48px` at `900px+`, `80px` at `1100px+`).
  - `.wide`: `max-width: 1600px + gutters` for wide gallery / location bands.
  - Section rhythm: `96px 0` desktop (`104px–112px` for feature bands), `64px 0` mobile (`<700px`).
- **Header & Navigation**:
  - Single-row sticky header (`position: sticky; top: 0; z-index: 50; height: ~68px`), transparent over the hero on initial load (`border-bottom: 1px solid transparent`), transitioning on scroll (`> 24px`) to frosted oxblood glass (`backdrop-filter: blur(14px)` + `1px` champagne-gold hairline border) with compact padding.
  - Three zones: Left brand lockup (custom SVG blossom monogram + `Blossom` wordmark), centered uppercase navigation links (`About`, `Services`, `Products`, `Gallery`, `Contact`), right action buttons (`Call` ghost + `Book WhatsApp` solid + mobile 2-line hamburger toggle below `1000px`).
- **Home Section Sequence**:
  1. `Intro Curtain`: Two-part vertical split curtain with centered salon monogram parting smoothly (`1.35s`, `cubic-bezier(0.76, 0, 0.18, 1)`).
  2. `Hero (#top, 100svh)`: Full-bleed crossfading salon makeover photography, directional oxblood-charcoal contrast scrim, eyebrow, metallic-sheen display `h1`, lead copy, primary WhatsApp booking + Call CTAs, and glass rating badge (`5.0 ★ · Verified Google Reviews · Est. 2012`).
  3. `Sticky Walkthrough (#about, 360vh)`: Pinned `100svh` storytelling stage cycling through 3 chapters (Quality & Affordability Since 2012, Personalised Care for Every Woman, Studio & Home Bridal Services in Kottayam) with warm flash and crossfade transitions.
  4. `Services & Confirmed Pricing (#pricing, ivory canvas)`: 4 interactive category tabs (`Hair Services`, `Face & Skincare`, `Body & Grooming`, `Makeovers & Bridal`), tabular-numeral `₹` pricing rows with hairline dividers, plus hair-length pricing note.
  5. `Products Used (#products, warm cream canvas)`: Horizontal scroll rail (`scroll-snap-type: x mandatory`) with category filter pills, `01 / 10` counter, progress bar, Prev/Next `.round` buttons, and lightbox inspection for all 10 authentic salon product photographs.
  6. `Photo Gallery (#gallery, deep oxblood canvas)`: Dual opposing continuous marquee rows (`3:2`, `4:5`, `1:1` tiles) showcasing the 6 real salon-work photographs with drag-to-scrub, Pause/Play control, hover caption reveal, and full-screen `PhotoViewer` lightbox.
  7. `Customer Reviews (#reviews, oxblood radial canvas)`: `Client Testimonials` header paired with verified `5.0 ★★★★★` Google rating box linking to `https://share.google/kM2kJB0SDdmmjf4Fn` and interactive horizontal highlight cards (strictly without fabricating customer names or quotes).
  8. `Location & FAQ (#location, #faq)`: Single-location showcase card (Palamootil Building, Plamoodu Junction, Poovanthuruthu, Kottayam) with live IST opening-status indicator and Google Maps link (`https://share.google/GKZyjvA1QifLwe9CG`), followed by smooth CSS-grid `0fr -> 1fr` FAQ accordion.
  9. `Closing CTA & 3-Column Bento Footer`: Full-bleed closing banner + animated outline-sweep `h2` footer header + 3-column bento tiles (`Pages`, `Salon Address & Hours`, `Follow & Book`) + mobile sticky Call/WhatsApp bar.

## 2. Typography
- **Display**: `'Cormorant Garamond'` (600, 700, 400 italic) — refined, classic, editorial luxury serif.
- **UI & Body**: `'Plus Jakarta Sans'` (400, 500, 600, 700) — crisp, warm geometric sans-serif with `tabular-nums` for prices and counters.
- **Scale**: Hero `clamp(2.6rem, 6.2vw, 5.4rem)`, Section `h2` `clamp(2.1rem, 4.8vw, 4rem)`, Eyebrows `0.75rem` (`letter-spacing: 0.2em`), Body `1rem–1.0625rem` (`line-height: 1.65`).

## 3. Color Palette
- **Primary Dark Oxblood / Burgundy**: `#1E060B` (deep canvas), `#2B0810` (elevated panel), `#3B0A14` (brand burgundy), `#4D101D` (raised surface)
- **Contrasting Warm Ivory / Soft Cream**: `#FAF6EF` (primary light reading canvas), `#F2EAE0` (soft cream structural surface), `#FFFDF9` (elevated cream card)
- **Typography Colors**: `#FAF6EF` / `#EADFD2` on dark oxblood; `#23070D` (primary) / `#63484C` (secondary) on ivory
- **Muted Champagne Gold Accents**: `#C5A267` (on dark), `#8F6B32` (on light ivory for >= 4.5:1 AA contrast), `#E5CE9E` (highlight sheen)

## 4. Animations & Interactions
- CSS compositor-only transforms (`transform`, `opacity`) with `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Staggered hero entrance (`90ms` steps), metallic champagne-gold shimmer sweep (`9s`), outline stroke sweep (`7s`), dual-row marquee (`rAF` smooth loop + drag inertia), sticky walkthrough scroll progress, smooth FAQ accordion (`grid-template-rows`), and full `@media (prefers-reduced-motion: reduce)` fallbacks.

## 5. Multi-Page Structure
- `/index.html` — Full flagship landing page
- `/pages/about.html` — Salon Heritage, Philosophy & Home Services
- `/pages/services.html` — Complete Services & Confirmed Pricing Directory
- `/pages/products.html` — Authentic Salon Products Showcase
- `/pages/gallery.html` — Full Salon Work Photo Gallery + Lightbox
- `/pages/contact.html` — Location, Hours, WhatsApp Booking Composer & FAQ
