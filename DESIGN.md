---
version: "1.0.0"
name: HandInHandAI Site
analyzedBy: this repo's own Claude Design system
description: "A warm off-white Hebrew (RTL) marketing site for a solo AI/automation consultant — brand green on ivory paper by day, deep navy-black at night on two sections, Heebo for every word and JetBrains Mono for labels/stats, one deep-orange disc behind a background-free portrait cutout, soft dark-navy shadows under every lifted card."
---

<!-- Derived from this repo's own token/CSS files, never copied from another
     brand. Format: Google Stitch DESIGN.md
     (https://stitch.withgoogle.com/docs/design-md/specification/) plus this
     repo's extended Markdown sections. See CLAUDE.md "Homepage (v3)" and the
     `design-md` skill for how this file is kept current. -->

## Overview

Hebrew, right-to-left (`lang="he" dir="rtl"` on `<html>`, set in
`src/components/home/HomeDocumentShell.astro`). Layout uses logical
properties (`margin-inline`, `padding-inline`, `border-inline-start`) — never
`left`/`right` physical properties — so the mirror holds without per-value
overrides. Font stack: Heebo for every word (UI, headings, body), JetBrains
Mono for timestamps, labels and numeric stats, both loaded from Google Fonts
in `HomeDocumentShell.astro`. The site is warm off-white by default; two
sections (the WhatsApp band and the footer) deliberately stay dark — that is
`.theme-dark`, not the system dark-mode toggle.

```yaml
colors:
  background: "hsl(40 33% 97%)"        # warm off-white page ground
  background-deep: "hsl(40 24% 93%)"   # recessed panel ground
  foreground: "hsl(231 22% 28%)"       # #383d58 — body text, navy not black
  muted-foreground: "hsl(231 12% 44%)" # secondary text, captions
  card: "hsl(0 0% 100%)"                # card/panel fill
  border: "hsl(231 16% 87%)"            # hairline borders
  primary: "hsl(134 56% 33%)"          # #25823a brand green — buttons, links, badges
  primary-text: "hsl(134 58% 29%)"     # darker green for small text on light ground
  primary-foreground: "hsl(0 0% 100%)" # text/icon color on a primary-filled surface
  accent: "hsl(26 85% 48%)"            # warm accent, secondary highlights
  cyan: "hsl(172 55% 30%)"             # tertiary accent (case-study tags)
  destructive: "hsl(355 68% 50%)"      # form error state
  shadow: "hsl(231 30% 25%)"           # shadow tint, paired with shadow-a below
  shadow-a: 0.22                        # shadow alpha, light mode
  orb: "hsl(24 88% 42%)"               # deep-orange disc behind portrait cutouts
```
<!-- src/styles/home/theme.css, :root block -->

```yaml
colors-dark: # .theme-dark — the WhatsApp band + footer, not a global toggle
  background: "hsl(235 32% 7%)"
  background-deep: "hsl(235 35% 5%)"
  foreground: "hsl(220 25% 96%)"
  muted-foreground: "hsl(225 15% 68%)"
  card: "hsl(235 28% 12%)"
  border: "hsl(230 25% 22%)"
  primary: "hsl(134 56% 33%)"          # same green — brand constant across both themes
  primary-text: "hsl(134 42% 52%)"     # lightened for contrast on dark ground
  accent: "hsl(26 78% 54%)"
  cyan: "hsl(170 42% 48%)"
  destructive: "hsl(355 70% 60%)"
  shadow: "hsl(0 0% 0%)"
  shadow-a: 0.9
```
<!-- src/styles/home/theme.css, .theme-dark block -->

Every color above is consumed as `hsl(var(--token) / <alpha>)` — never a raw
hex in component CSS. `--primary` is the only brand color used for action;
`--orb` exists solely for the hero/About portrait disc and must not be reused
as a general accent.

## Typography

```yaml
typography:
  font-sans: "Heebo, \"Noto Sans Hebrew\", \"Arial Hebrew\", system-ui, sans-serif"
  font-mono: "\"JetBrains Mono\", ui-monospace, monospace"
  hero-display:
    fontSize: "clamp(2.1rem, 5vw, 4.2rem)"
    fontWeight: 900
  section-heading:
    fontSize: "clamp(22px, 3vw, 34px)"
    fontWeight: 800
  card-heading:
    fontSize: "clamp(18px, 2.2vw, 24px)"
    fontWeight: 700
  lead:
    fontSize: "clamp(1rem, 1.3vw, 1.15rem)"
    lineHeight: 1.5
  body:
    fontSize: "15.5px"
    lineHeight: 1.6
  button-label:
    fontSize: "16px"
    fontWeight: 700
  eyebrow-label:
    fontSize: "clamp(11px, 1.2vw, 14px)"
    letterSpacing: "0.02em"
  article-h1:
    fontSize: "clamp(1.9rem, 4.4vw, 3.1rem)"
  article-h2:
    fontSize: "clamp(1.7rem, 3.2vw, 2.4rem)"
  mono-label:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "12px"
```
<!-- Google Fonts request in src/components/home/HomeDocumentShell.astro
     (Heebo 400/500/700/800/900, JetBrains Mono 500/700); sizes from
     src/styles/home/app.css (hero/section/card/body/button scale) and
     src/styles/home/article.css (article-h1/h2). -->

One decorative exception: `.cs-quote-mark` (the oversized quotation glyph on
a case-study quote) sets `font-family: Georgia, serif` — a one-off accent
glyph, not a second body font. Every other character on the site is Heebo or
JetBrains Mono. (`src/styles/home/app.css`)

**Phone-width rule:** every `<input>`, `<select>`, `<textarea>` is at least
`16px` (`.ct-input`, `src/styles/home/app.css`) — below that, iOS Safari
zooms the viewport on focus and does not zoom back out.

## Layout

RTL logical properties throughout — `margin-inline`, `padding-inline`,
`border-inline-start` — never `margin-left`/`right`. Section vertical rhythm
uses `clamp(64px, 10vh, 120px) 0` as the standard section padding
(`src/styles/home/app.css`). Common gap/spacing steps seen across sections:
`8px, 10px, 12px, 16px, 18px, 20px, 24px, 28px, 32px, 40px, 48px` — most
responsive gaps are `clamp()` pairs (e.g. `clamp(16px, 2.4vw, 28px)`,
`clamp(24px, 3.5vw, 48px)`) rather than fixed values, so spacing scales with
viewport instead of breakpointing. Max content width on the sticky
case-study stack: `min(1240px, calc(100% - 32px))`
(`src/styles/home/tailwind.css`, compiled `.w-[min(1240px,calc(100%-32px))]`).

## Elevation & Depth

All shadows are built from the `--shadow` / `--shadow-a` pair above, never a
literal black. The recurring formula is
`0 <blur> <spread>px -<inset> hsl(var(--shadow) / var(--shadow-a))`:

| Name | Value | Used on |
|---|---|---|
| card-lift | `0 20px 40px -20px hsl(var(--shadow) / var(--shadow-a))` | standard raised card |
| card-soft | `0 6px 18px -12px hsl(var(--shadow, 0 0% 0%) / var(--shadow-a, 0.9))` | lighter card lift |
| badge-float | `0 14px 30px -14px hsl(var(--shadow) / var(--shadow-a))` | floating stat badges (About years card) |
| form-shell | `0 30px 60px -40px hsl(var(--shadow, 0 0% 0%) / var(--shadow-a, 0.9))` | contact form outer shell |
| sticky-card | `0 -20px 60px -30px hsl(var(--shadow)/var(--shadow-a)), 0 40px 80px -50px hsl(var(--tc)/0.35)` | case-study sticky stack card (second layer tints by the card's own `--tc` accent) |
| primary-glow | `0 0 0 1px hsl(var(--primary)/0.4), 0 10px 40px -10px hsl(var(--primary)/0.8)` | primary button |
<!-- src/styles/home/app.css (ah-btn-primary, cs-card), src/styles/home/overrides.css (ab-card, ct-form-wrap) -->

## Shapes

```yaml
rounded:
  xs: 2px      # nav active-link underline
  sm: 9px      # small icon chips (ai-note icon tile)
  md: 12px     # form inputs
  lg: 14px     # buttons, disclosure panels, chip cards
  xl: 16px     # the default card radius — badges, methods, article cards, chips
  2xl: 18px    # contact note strip
  3xl: 24px    # contact form outer shell
  4xl: 28px    # sticky case-study cards
  full: 9999px # pills, circular avatars/icons
```
<!-- src/styles/home/app.css, src/styles/home/overrides.css, src/styles/home/article.css -->

`xl` (16px) is the house default — reach for it first on any new card,
badge, or panel before picking a different radius.

## Components

**Button (`.ah-btn`, `src/styles/home/app.css`)** — radius `lg` (14px),
padding `14px 24px`, font-size 16px, weight 700. `.ah-btn-primary`: `primary`
fill, `primary-foreground` text, `primary-glow` shadow, animated shine sweep,
lifts `translateY(-2px)` on hover. `.ah-btn-ghost`: 1px `border`, `card/0.4`
fill with `backdrop-filter: blur(8px)`. Focus-visible on either: `outline: 2px
solid hsl(var(--primary))`, `outline-offset: 3px`.

**Input (`.ct-input`, `src/styles/home/app.css`)** — radius `md` (12px),
padding `12px 14px`, font-size 16px (the phone-zoom floor), 1px `border`;
focus state adds a `0 0 0 4px hsl(var(--primary)/0.14)` ring plus
`border-color: hsl(var(--primary)/0.7)`. `aria-invalid="true"` switches the
border to `destructive`.

**Card (`.cs-card`, the case-study sticky stack, `src/styles/home/app.css`)**
— radius `4xl` (28px), 1px `border`, `sticky-card` shadow, a per-card accent
(`--tc`) tinting a diagonal gradient wash and the shadow's second layer.

**WhatsApp CTA** — `src/components/home/WhatsAppIcon.astro` (inline SVG,
`fill="currentColor"`, no external asset) inside an `.ah-btn-primary`,
`.ct-method.wa`, or `.fw-btn` (floating button, `src/components/home/
FloatingWhatsApp.astro`, appears after 80% of the first viewport scrolls
past, hides over `#contact`). Every WhatsApp CTA is paired with
`WhoAnswersNote.astro` — never shipped alone.

**WhoAnswersNote (`.ai-note` / `.ai-note--panel`, `src/styles/home/
overrides.css`)** — the "Alex answers himself" disclosure. `line` variant:
13px muted inline text with a 15px icon. `panel` variant: dashed
`primary/0.45` border, radius `lg` (14px), `primary/0.06` fill, a 28px icon
tile at radius `sm` (9px).

## Do's and Don'ts

- **Do** resolve every new colour, font-size, radius, or shadow to a token
  named above. **Don't** write a raw hex, px shadow, or literal radius that
  isn't one of the named steps — if nothing fits, say so instead of
  inventing a close value.
- **Do** write RTL layout with logical properties
  (`margin-inline`/`padding-inline`/`border-inline-start`). **Don't** use
  `left`/`right` physical properties for anything that should mirror.
- **Do** keep every `<input>`/`<select>`/`<textarea>` at 16px or larger at
  phone width, and give interactive elements `touch-action: manipulation`.
  **Don't** fix phone-zoom with `user-scalable=no` or `maximum-scale=1` —
  that removes pinch-zoom from people who need it.
- **Do** pair every WhatsApp CTA with `WhoAnswersNote`. **Don't** ship a
  WhatsApp button without the "Alex answers himself, not a bot" disclosure
  next to it.
- **Do** keep any `<video>` on the site `muted`, `playsinline`, with
  `controls`. **Don't** autoplay sound or hide the controls.
- **Don't** put a client's real name, a price, a `!`, or a `%` figure in
  site copy — the anonymity and no-hype rules are content rules, not visual
  ones, but they bind anything placed inside these components (card
  headings, badges, CTAs).
- **Do** use `--orb` only behind portrait cutouts. **Don't** reuse it as a
  general accent color — that is `--accent`'s job.

## Agent Prompt Guide

Read this file before writing any CSS, class, or inline style for a screen
on this site. Every colour, font-size, radius, or shadow value in new code
must resolve to a token named in this file — use the CSS custom property
(`hsl(var(--primary))`, a radius step above) rather than its expanded
literal. If a specimen from Claude Design needs a value this file has no
token for, stop and name the gap in the PR/report instead of picking a
plausible number — that gap is a design-system decision, not a build-time
judgment call. This file changes in the same PR as any design-system change
that makes it stale (a new token, a retired component, a new radius); a
work order touching a screen lists this file in its file map even when the
order itself doesn't edit it.
