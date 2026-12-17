---
version: alpha
name: "SportHub Design System"
description: "Turf & Floodlight visual identity contract for SportHub consumer pitch booking and operational workbenches."
colors:
  primary: "#295A50"
  forest: "#18382D"
  dark-emerald: "#0E241F"
  muted-emerald: "#406A5C"
  soft-green: "#8FB9A8"
  light-green: "#CFE5DA"
  mint: "#CBE3D5"
  pale-green: "#EAF4EE"
  page: "#F6FAF7"
  surface: "#FFFFFF"
  surface-elevated: "#FFFFFF"
  surface-muted: "#EAF4EE"
  border-subtle: "#CFE5DA"
  heading: "#18382D"
  accent: "#295A50"
  eyebrow: "#406A5C"
  gold: "#C9A227"
  champagne: "#D8B866"
  ink: "#252C29"
  ink-muted: "#52645B"
  danger: "#DC2626"
  warning: "#D97706"
  success: "#059669"
typography:
  logo:
    fontFamily: "Permanent Marker"
    fontSize: 1.75rem
    fontWeight: 400
    lineHeight: 1.1
  display-xl:
    fontFamily: "Barlow Condensed"
    fontSize: 3rem
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.02em
  heading-lg:
    fontFamily: "Barlow Condensed"
    fontSize: 1.875rem
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: 0.02em
  heading-md:
    fontFamily: "Barlow Condensed"
    fontSize: 1.5rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.02em
  button-label:
    fontFamily: "Barlow Condensed"
    fontSize: 1rem
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.025em
  body-md:
    fontFamily: "Manrope"
    fontSize: 1rem
    fontWeight: 500
    lineHeight: 1.5
  body-sm:
    fontFamily: "Manrope"
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.5
  caption-xs:
    fontFamily: "Manrope"
    fontSize: 0.75rem
    fontWeight: 600
    lineHeight: 1.4
  mono-code:
    fontFamily: "JetBrains Mono"
    fontSize: 0.75rem
    fontWeight: 700
    lineHeight: 1.4
rounded:
  xs: 6px
  sm: 8px
  md: 12px
  lg: 16px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  2xl: 64px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    height: 40px
    padding: 20px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.forest}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 20px
  button-gold:
    backgroundColor: "{colors.champagne}"
    textColor: "{colors.forest}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 20px
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    height: 40px
    padding: 20px
  field-card:
    backgroundColor: "{colors.page}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 20px
  workspace-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
  workspace-sidebar:
    backgroundColor: "{colors.dark-emerald}"
    textColor: "#FFFFFF"
    padding: 16px
---

## Overview

SportHub uses a **Turf & Floodlight** visual identity shared across two complementary surface modes:
- **Consumer Discovery & Booking (`MainLayout`):** Generous spacing, uppercase `Barlow Condensed` sports headlines, and warm `champagne`/`gold` floodlight accents over a clean `#F6FAF7` (`page`) canvas.
- **Operational Workbenches (`WorkspaceLayout`):** High-clarity tables, KPI summaries, and 1-click payment/approval controls anchored by a `dark-emerald` sidebar and `#FFFFFF` (`surface`) panels.

## Colors

- **Primary (`#295A50` / `emerald`):** Main interactive brand hue for primary buttons, active prices, and key links.
- **Forest (`#18382D`):** Deep turf headings (`h1`–`h6`), primary button hover state, and high-contrast label ink on light surfaces.
- **Dark Emerald (`#0E241F`):** Footer backdrop, operational sidebar (`WorkspaceLayout`), and high-contrast floating rating badges.
- **Light Green (`#CFE5DA`) & Pale Green (`#EAF4EE`):** Structural 1px hairline borders and soft tinted tag containers without heavy drop shadows.
- **Page (`#F6FAF7`), Surface (`#FFFFFF`), & Dark Semantic Overrides:** In Light mode, `page` (`#F6FAF7`), `surface` (`#FFFFFF`), `border-subtle` (`#CFE5DA`), `heading` (`#18382D`), `accent` (`#295A50`), `ink` (`#252C29`), and `ink-muted` (`#52645B`) anchor high-contrast legibility. In Dark mode (`:root.dark`), these semantic tokens switch to calibrated deep turf surfaces (`page: #0B1713`, `surface: #12251F`, `surface-elevated: #173028`, `border-subtle: #294D40`) paired with luminous mint/emerald inks (`heading: #ECF7F2`, `accent: #5FD4B3`, `ink: #DCEBE4`, `ink-muted: #9CB8AC`) while preserving immutable `forest`/`emerald` hero banners and white QR scan pads.
- **Gold (`#C9A227`) & Champagne (`#D8B866`):** Warm floodlight highlights reserved for peak-hour callouts, star ratings, active sidebar labels, and gold CTA buttons.
- **Ink (`#252C29`) & Ink Muted (`#52645B`):** Accessible Vietnamese body copy and secondary metadata.

## Typography

- **Permanent Marker (`logo`):** Strictly reserved for the `SPORTHUB` wordmark.
- **Barlow Condensed (`display-xl`, `heading-lg`, `heading-md`, `button-label`):** Condensed athletic voice for section titles, card titles, button labels (`<Button />`), and large currency totals.
- **Manrope (`body-md`, `body-sm`, `caption-xs`):** Crisp Vietnamese diacritics at `12px–16px` (`font-weight: 500` default).
- **Monospace (`mono-code`):** Booking codes (`SPH-YYYYMMDD-XXXX`), 90-minute time slots (`HH:mm - HH:mm`), and 180s countdown timers using tabular alignment.

## Layout

- Consumer routes wrap content in `max-w-7xl mx-auto px-4 sm:px-6` with vertical section cadence `py-16 sm:py-20`.
- Checkout uses an asymmetric `8:4` split between payment/summary controls and sticky order summary; field detail uses a sticky bottom action bar upon slot selection.
- Admin and Owner workbenches use a viewport-locked `h-dvh` `272px` (`w-68`) sidebar on `lg+` viewports (with independent `overflow-y-auto` main scroll pane) that collapses into a slide-over drawer below `1024px`.
- Analytical and profile layouts follow golden-ratio proportions (`7:5` on Admin Dashboard charts vs breakdown, `5:7` on Account Profile summary vs edit form, `8:4` on Booking Checkout).

## Elevation & Depth

- Depth relies on border contrast (`border-light-green`) and surface stepping (`page` -> `surface` -> `pale-green`) rather than heavy shadows.
- Cards use subtle ambient shadow (`0 2px 8px rgba(24, 56, 45, 0.04)`), while dropdowns and modals elevate cleanly with `shadow-xl` / `shadow-2xl` over `bg-black/45`.

## Shapes

- Controls and inputs use `12px` (`rounded.md` / `rounded-xl`) or `8px` (`rounded.sm` / `rounded-lg`) for compact table buttons.
- Cards, modals, and dashboard panels use `16px` (`rounded.lg` / `rounded-2xl`); status pills and avatar chips use `rounded.full`.

## Components

- All interactive buttons must reuse `sporthub-fe/src/components/ui/button.jsx` (`primary`, `secondary`, `gold`, `danger`, `dangerOutline`, `darkOutline`) rather than ad-hoc button classes.
- Pitch cards (`FieldCard`) adapt from horizontal compact rows on mobile to `16:10` vertical cards on desktop, always wired with `handleFieldImageError`.
- Operational modals (`FieldWorkbenchModal`) and tables (`BookingsTablePanel`) share identical visual structure across `/admin/*` and `/owner/*`.

## Do's and Don'ts

- Do use `@theme` semantic color and font tokens (`bg-emerald`, `text-forest`, `border-light-green`, `bg-page`) instead of inventing unmapped hex values.
- Do render all 6 UI states (`Default`, `Hover/Focus`, `Loading`, `Empty`, `Error`, `Success/403`) for every API-backed screen.
- Do not mix `Permanent Marker` into headings or body copy.
- Do not use AI neon dark-mode gradients, decorative gradient text, or `height: 100vh` section clipping.
