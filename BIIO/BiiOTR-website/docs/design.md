---
version: beta
name: BiiO Training Room
description: Monochrome poster design system for the BiiO landing — black & white UI, chrome/metallic display type, halftone and grain texture, full-color neon room photography, and animated cool-blue ambient light. Condensed uppercase headlines inspired by "SE BUSCA" recruitment posters.
colors:
  black: "#000000"
  void: "#050505"
  coal: "#0c0c0c"
  panel: "#131313"
  panel-2: "#1b1b1b"
  edge: "#2a2a2a"
  edge-hi: "#3a3a3a"
  smoke: "#8c8c8c"
  silver: "#c2c2c2"
  white: "#ffffff"
  paper: "#f3f3f1"
  paper-raised: "#ffffff"
  ink: "#0a0a0a"
  ink-muted: "#6b6b6b"
  line: "#e2e2e0"
  schedule-core: "#5a5a5a"
typography:
  poster:
    fontFamily: Anton, Impact, "Arial Narrow", sans-serif
    fontSize: 220px
    fontWeight: 400
    lineHeight: 0.86
  h2:
    fontFamily: Anton, Impact, "Arial Narrow", sans-serif
    fontSize: 82px
    fontWeight: 400
    lineHeight: 0.92
  price:
    fontFamily: Anton, Impact, "Arial Narrow", sans-serif
    fontSize: 82px
    fontWeight: 400
    lineHeight: 0.88
  stat:
    fontFamily: Anton, Impact, "Arial Narrow", sans-serif
    fontSize: 66px
    fontWeight: 400
    lineHeight: 0.9
  h3:
    fontFamily: Oswald, Impact, "Arial Narrow", sans-serif
    fontSize: 26px
    fontWeight: 600
    lineHeight: 1.05
  nav:
    fontFamily: Oswald, Impact, "Arial Narrow", sans-serif
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.2
  eyebrow:
    fontFamily: Oswald, Impact, "Arial Narrow", sans-serif
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.2
  lead:
    fontFamily: Inter, Arial, sans-serif
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.65
  body:
    fontFamily: Inter, Arial, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.6
  caption:
    fontFamily: Oswald, Impact, "Arial Narrow", sans-serif
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
gradients:
  chrome: "linear-gradient(180deg, #ffffff 0%, #e6e6e6 14%, #8f8f8f 40%, #f6f6f6 52%, #7c7c7c 63%, #cfcfcf 82%, #ffffff 100%)"
light:
  glow-blue: "rgba(96, 156, 255, 0.16–0.26)"
  glow-white: "rgba(226, 238, 255, 0.09–0.14)"
  blend: screen
  blur: 90–100px
rounded:
  none: 0px
  sm: 3px
  md: 8px
  pill: 999px
spacing:
  2xs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 72px
  4xl: 128px
components:
  button-primary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    typography: "{typography.nav}"
    rounded: "{rounded.sm}"
    padding: 0 26px
    height: 50px
  button-ghost:
    backgroundColor: "rgba(255,255,255,0.04)"
    textColor: "{colors.white}"
    border: "2px solid rgba(255,255,255,0.6)"
    typography: "{typography.nav}"
    rounded: "{rounded.sm}"
    padding: 0 26px
    height: 50px
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    border: "2px solid {colors.ink}"
    typography: "{typography.nav}"
    rounded: "{rounded.sm}"
    padding: 0 26px
    height: 50px
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 0 14px
    height: 34px
  chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 0 14px
    height: 34px
  card-feature:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 38px 30px
  card-price:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 36px 34px
  card-price-featured:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 36px 34px
  card-flow:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.white}"
    border: "1px solid {colors.edge}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 34px
  gallery-figure:
    backgroundColor: "{colors.panel}"
    border: "1px solid {colors.edge}"
    rounded: "{rounded.none}"
    imageFilter: "contrast(1.04) saturate(1.08) brightness(0.92)"
  schedule-cell-prime:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 14px 12px
  schedule-cell-core:
    backgroundColor: "{colors.schedule-core}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 14px 12px
  schedule-cell-flow:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 14px 12px
  hours-card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.white}"
    border: "1px solid {colors.edge}"
    borderTop: "5px solid {colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 34px
  contact-panel:
    backgroundColor: "rgba(16,16,16,0.72)"
    textColor: "{colors.white}"
    border: "1px solid rgba(255,255,255,0.14)"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 36px
  map-frame:
    border: "1px solid {colors.edge-hi}"
    rounded: "{rounded.md}"
    aspectRatio: 4/3
    iframeFilter: "grayscale(1) invert(0.91) contrast(0.95) brightness(1.02)"
  location-note:
    backgroundColor: "rgba(255,255,255,0.05)"
    textColor: "{colors.white}"
    border: "1px solid {colors.edge-hi}"
    borderLeft: "3px solid {colors.white}"
    rounded: "{rounded.sm}"
    padding: 16px 18px
  wa-fab:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    rounded: "{rounded.pill}"
    size: 58px
  page-hero:
    backgroundColor: "{colors.black}"
    textColor: "{colors.white}"
    typography: "{typography.poster}"
    rounded: "{rounded.none}"
    padding: 160px 0 72px
  recruit-band:
    backgroundColor: "{colors.black}"
    textColor: "{colors.white}"
    typography: "{typography.poster}"
    rounded: "{rounded.none}"
    padding: 150px 0
  marquee:
    backgroundColor: "{colors.void}"
    textColor: "rgba(255,255,255,0.22)"
    border: "1px solid {colors.edge}"
    typography: "{typography.poster}"
---

# BiiO Training Room Design System

## Overview

BiiO rents equipped "training rooms" by the hour to independent trainers in Cúcuta, Colombia. The landing page is styled as a **monochrome recruitment poster** — the direct visual descendant of BiiO's "SE BUSCA / ENTRENADORES O PREPARADORES FÍSICOS" street posters: black-and-white UI, chrome/metallic display type, halftone dot fields, film grain, and heavy condensed uppercase headlines. The emotional targets are **bold, premium, futuristic, and sober** — big statements, high contrast, zero decoration that isn't structural. The audience is independent fitness trainers browsing mostly on phones, plus their prospective students. Two anti-patterns anchor everything: this must never look like a soft wellness/spa brand, and it must never look like a cluttered, rainbow-gradient "gym template." **The UI, type, and components stay strictly grayscale; color lives in exactly two controlled places** — the full-color neon room photography and a subtle animated cool-blue ambient light that echoes that neon. That discipline is what makes it read premium rather than busy.

## Colors

The **UI palette is pure grayscale.** Dark surfaces step through `black` (#000, hero/recruit/footer), `void` (#050505, standard dark sections), `coal` (#0c0c0c, the metric band), `panel` (#131313) and `panel-2` (#1b1b1b) for raised cards, with `edge` (#2a2a2a) and `edge-hi` (#3a3a3a) as the hairline borders that separate them. Light surfaces are `paper` (#f3f3f1) for light sections and `paper-raised` (#ffffff) for panels/pricing cards, with `line` (#e2e2e0) hairlines and `ink` (#0a0a0a) text. Secondary copy is `ink-muted` (#6b6b6b) on light and white at 60–78% opacity on dark; `smoke` (#8c8c8c) labels small meta text. The action "accent" is **contrast itself**: pure white is the action color (primary buttons, the WhatsApp FAB, active states, key hover states), and the chrome gradient carries emphasis on display type. The schedule's three rate tiers are encoded purely by value: prime = white on black, core = mid-gray (#5a5a5a) on white, flow = ink on white. **Color enters only through photography and ambient light** (see below) — never through UI chrome, text, buttons, or borders. The one sanctioned hue is a cool electric blue (`~rgba(96,156,255,·)`) used exclusively as low-opacity, screen-blended ambient glow that echoes the neon in the room photos; it is light, not a fill or a text color.

## Typography

Three faces, sharply divided by role. **Anton** (single 400 weight, always uppercase) is the **poster voice** — the giant chrome "SE BUSCA"-scale hero words, all h2 section headings, prices, and stat numbers. It is extremely condensed and heavy so stacked headlines read like printed posters; the hero line skews `-7deg` for the poster's italic thrust. **Oswald** (500–600, uppercase) is the **structural voice**: navigation, buttons, eyebrows, card h3s, chips, captions, and small labels. **Inter** (400–500) is the **body voice** and is never uppercased in paragraphs. All Anton display sizes fluid-scale with clamps in implementation (`poster line-1` = clamp(76px, 15vw, 220px), `h2` = clamp(38px, 6vw, 82px), `price` = clamp(52px, 7vw, 82px), `stat` = clamp(44px, 5.4vw, 66px)). Body copy stays 500 weight at 16–18px with `ink-muted`/white-opacity color. Uppercase is display-only; long paragraphs are always sentence-case Inter.

## Chrome & Texture

Three signature texture treatments replace color as the source of richness. **Chrome type** (`.chrome`): a vertical metallic gradient (`gradients.chrome`) clipped to text with a subtle `drop-shadow` bevel — used on the hero word, the recruit-band kicker, the marquee highlight, and a single emphasis word inside dark-section h2s. It only reads on dark surfaces; never place chrome text on light backgrounds (the light bands of the gradient vanish). **Halftone** (`.halftone`): a radial-gradient dot field (11px grid, ~50% opacity white) masked with a radial fade, placed in section corners (hero, recruit, page-hero) as a nod to the posters' Ben-Day dots. **Grain** (`.grain`): a fractal-noise SVG at ~50% opacity in `overlay` blend mode over black set-pieces for a printed, gritty feel. A fourth motif, the **slash** (`.slash`), is a small diagonal hatch (repeating-linear-gradient) that frames eyebrow and divider labels, echoing the posters' `/////` marks.

## Photography

All room photography is rendered **in full color** — the source photos are shot under blue-neon lighting, and that neon is the single strongest brand cue, so it is preserved (lightly tuned with `contrast(~1.05) saturate(~1.08)`, no desaturation). The vivid blue/violet interiors sitting inside an otherwise strictly grayscale UI are what make the page read futuristic and premium. Full-bleed backgrounds are dimmed for legibility: the hero at `brightness(0.62)` under dark radial gradients, the contact background at `brightness(0.42)`. Gallery images sit at `brightness(0.92)` and lift to `1.05` brightness + `saturate(1.18)` with a 1.07 scale on hover. Photos always carry a 1px `edge` border and are never tinted or duotoned — the color is theirs.

## Ambient Light

A signature **animated ambient-light layer** gives the dark surfaces a premium, futuristic depth without adding UI color. Large, heavily blurred (90–100px) radial glows — a cool electric blue (`rgba(96,156,255,·)`) paired with a soft white (`rgba(226,238,255,·)`) — are `mix-blend-mode: screen`-composited over the black surfaces and **drift slowly** (19–29s ease-in-out loops) while gently breathing in opacity. Each lit section uses `isolation: isolate` + `overflow: hidden` so its glow is self-contained ("well distributed" — every dark set-piece is lit, none bleeds into the next). The hero is the brightest moment (dual glow at 0.14–0.26 opacity plus a slow diagonal light-sweep every 11s); standard dark sections, the recruit band, and page heroes carry subtler versions (0.13–0.22). All of it is decorative and sits **behind** content (z-index 0, content lifted to z-index 1), and all of it is frozen to a static glow under `prefers-reduced-motion`. Light sections stay clean and unlit, creating a lit-dark / clean-light rhythm down the page.

## Layout

Content lives in a centered shell of `min(1200px, 100vw − 48px)` (dropping to `min(400px, 100vw − 32px)` under 680px). Sections breathe with vertical padding of clamp(72px, 9vw, 128px). The spacing scale is a 4-based ladder (4/8/12/16/24/32/48/72/128). Grids are strict and full-bleed-feeling: 4-column feature/metric rows that collapse to 2 then 1, 2-column split intros (0.95fr/1.15fr) that stack under 980px, and a **bento gallery** (4-col, 220px rows, with `span-2`/`row-2` figures) for room photography. Cards in a band touch via shared hairline borders rather than gaps, so each row reads as one continuous surface.

## Motion

Motion is a first-class part of the brand and is always **progressive-enhancement-safe**: the `.js` class (set by an inline head script) gates all hidden-until-revealed states, so with JS disabled every element is fully visible. Behaviors: **ambient light** — drifting cool-blue/white glows (CSS-only, see Ambient Light) plus a slow diagonal light-sweep across the hero; **scroll-reveal** — `[data-reveal]` elements fade + rise 28px via IntersectionObserver, with `data-delay="1..4"` staggering siblings; **count-up** — `[data-count]` stat numbers animate from 0 on entry; **marquee** — a seamless CSS ticker of poster words scrolls infinitely and pauses on hover; **header** — solidifies (blur + border + shrink) after 40px of scroll; **hero parallax** — the background image drifts on scroll; **buttons** — lift 2px and sweep a shine highlight on hover; **gallery** — images zoom and brighten on hover; **WhatsApp FAB** — a pulsing ring. All motion is slow, eased, and sober — no bounce or spin on structural elements — and everything is disabled (glows frozen static) under `prefers-reduced-motion`.

## Elevation & Depth

Depth comes primarily from **surface steps and hairline borders**, not shadows: black → void → coal → panel → panel-2 on dark; paper → white on light; 1px `edge`/`line` (or white-at-14% on glass) borders do the separating. Shadows appear only on floating set-pieces: a soft ambient `0 20px 60px rgba(0,0,0,0.08)` under the schedule panel, a hard `0 30px 80px rgba(0,0,0,0.55)` under stacked room photos, and a drop shadow under the WhatsApp FAB. The translucent contact panel uses `backdrop-filter: blur(14px)` over grayscale photography.

## Shapes

The shape language is near-sharp: `sm` (3px) on buttons and tags; `md` (8px) on floating panels (schedule panel, flow cards, contact panel); `pill` (999px) on filter chips and the WhatsApp FAB; perfect circles for legend dots and list bullets. Structural grid cells — feature cards, metric band, pricing cards, gallery figures, hours cards, schedule cells — have **no radius**: they are cut from the band, not placed on it. Nothing rounds past 8px except pills.

## Components

**Buttons** are 50px tall, Oswald uppercase, radius `sm`, and carry a diagonal shine sweep on hover plus a 2px lift: `button-primary` (black text on white — the one main action per view), `button-ghost` (white text, translucent white border/fill for dark imagery), `button-outline` (ink text and 2px ink border on light). **Chips** (`chip`/`chip-active`) are pill filters; active fills `ink`. **Cards**: `card-feature` cells share hairline borders in a 4-up grid and carry a numbered `card-num` label + icon + arrow that slides on hover; `card-price` is a bordered panel and `card-price-featured` inverts to `ink`, lifts −22px, and wears a 14px white top bar; `card-flow` is a translucent `panel` rounded card that lifts on hover. The **bento gallery** presents full-color room photos with an uppercase Oswald `figcaption` over a bottom gradient, in a mixed grid of `span-2`/`row-2` figures (a curated ~7-tile teaser on the landing, the full ~10-tile set on the Rooms page). **Schedule cells** encode the three rate tiers by value (prime white/black, core gray/white, flow ink/white); filtering dims non-selected cells to 18% and scales the selected ones with an inset ring. The fixed **header** is a transparent-to-black gradient bar that gains blur + a bottom hairline + shrinks once scrolled; nav links carry an animated underline that fills on hover and stays filled on the current page. **Page heroes** top every subpage: solid black with a corner halftone, an eyebrow with slash marks, and an Anton h1 at clamp(44px, 7vw, 96px). The **recruit band** reproduces the source poster exactly: a chrome "SE BUSCA" kicker, a white Anton subject line, a slash-framed "escríbenos" divider, an animated down arrow, and a single WhatsApp button. The **metric band** is a 4-up coal-colored row of count-up stats. The **marquee** ticker separates the hero from the metrics with scrolling poster words. The **contact panel** is a blurred translucent glass panel over a full-color sign photo. The **location section** (landing) pairs a copy column — eyebrow, chrome-accent h2, a bordered `location-note` disambiguation callout, an icon fact list, and a "Cómo llegar" button linking to Google Maps directions — with a `map-frame`: an embedded Google Map (`output=embed`, no API key) whose iframe is CSS-filtered (`grayscale(1) invert(0.91) …`) into a **dark monochrome map** that matches the UI and lightens toward color on hover, followed by a full-width `location-strip` photo captioning the real entrance. The **WhatsApp FAB** floats bottom-right on every page: a 58px white circle with a black glyph and a pulsing ring — the persistent conversion path and the one floating element allowed.

## Do's and Don'ts

**Do:**
- Keep UI, type, and components strictly grayscale — emphasis comes from white-on-black contrast and the chrome gradient, never from hue.
- Let color live only in the full-color room photography and the cool-blue ambient glow that echoes it.
- Set every headline, price, and stat in Anton 400 uppercase; nav/buttons/eyebrows/labels in Oswald 600 uppercase.
- Reserve chrome type for dark surfaces and for one emphasis word or the poster kicker — not whole paragraphs.
- Distribute ambient light across dark set-pieces (hero, dark sections, recruit, page heroes); keep light sections clean and unlit for rhythm.
- Separate grid cells with shared 1px hairlines (`line` on light, `edge` on dark) so rows read as one band.
- Gate every reveal/hidden state behind `.js` so no-JS visitors see all content; honor `prefers-reduced-motion`.

**Don't:**
- Don't put color into UI chrome — no colored text, buttons, borders, chips, or fills. The blue is light (low-opacity, screen-blended glow) only, and the chrome/black-fade are the only gradients.
- Don't desaturate or duotone the photos — the neon color is the brand cue; keep them full color.
- Don't crank the ambient glow — keep it low-opacity, heavily blurred, slow, and behind content; it must never wash out type.
- Don't put chrome text on white/light surfaces — the light bands of the gradient disappear.
- Don't round structural grid cells; keep radius to buttons (3px), floating panels (8px), and pills.
- Don't add drop shadows to grid cells or buttons at rest — depth comes from surface steps and hairlines.
- Don't set body paragraphs in Anton/Oswald or in uppercase — condensed uppercase is display-only.
- Don't let motion hide content permanently — reveal must be additive over a fully-visible baseline.
