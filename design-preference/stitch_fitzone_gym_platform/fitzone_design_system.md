---
name: "FitZone Design System"
description: "Dark luxury fitness platform design system pairing obsidian surfaces (#101010, #1C1C1C) with high-energy neon lime (#B7F34A) accents and geometric athletic typography."
---

## Overview

FitZone is a dark-luxury fitness and gym membership platform built for ambitious members and gym administrators. The visual language balances disciplined, architectural restraint—deep obsidian grounds, crisp `#303030` hairline borders, and generous breathing room—with electric neon lime (`#B7F34A`) reserved strictly for primary actions, active states, and key performance metrics.

Target audience: Urban fitness enthusiasts, strength athletes, and gym members managing plans, payments, and progress, alongside club administrators overseeing revenue and member rosters.

Design style: High-contrast dark luxury athletic aesthetic with bold geometric display type, clean neo-grotesque body copy, tabular monospace figures for pricing and dates, and editorial full-bleed gym photography.

## Colors

The palette preserves FitZone's exact brand tokens across every marketing, authentication, member, and admin surface.

- **Primary Accent (`primary` / `neon-lime`):** `#B7F34A` — Electric lime reserved for primary CTAs, active navigation indicators, featured plan badges, and key chart series. Paired with `#131F00` (`on-primary`) for crisp legibility.
- **Primary Background (`surface`):** `#101010` — Deep obsidian canvas ground for pages and main viewports.
- **Secondary Background (`surface-container`):** `#1C1C1C` — Elevated card, sidebar, and modal surfaces.
- **Borders (`outline-variant`):** `#303030` — Subtle architectural 1px hairlines separating cards, table rows, and navigation rails.
- **Text Hierarchy:** `#FFFFFF` (`on-surface`) for primary headings and values; `#A3A3A3` (`on-surface-variant`) for supporting copy, metadata, and inactive labels.

```yaml
colors:
  primary: "#B7F34A"
  on-primary: "#131F00"
  primary-container: "#233600"
  on-primary-container: "#D5FF8D"
  neon-lime: "#B7F34A"
  surface: "#101010"
  surface-container-low: "#151515"
  surface-container: "#1C1C1C"
  surface-container-high: "#242424"
  on-surface: "#FFFFFF"
  on-surface-variant: "#A3A3A3"
  outline: "#5F5E5E"
  outline-variant: "#303030"
  error: "#FF5451"
  on-error: "#101010"
  error-container: "#410004"
  on-error-container: "#FFDAD7"
  success: "#B7F34A"
  on-success: "#131F00"
  warning: "#F59E0B"
  on-warning: "#101010"
```

## Typography

FitZone pairs **Alatsi** for bold, athletic geometric headlines with **Instrument Sans** for clean, legible body copy and **Red Hat Mono** for tabular pricing, transaction IDs, and membership dates.

```yaml
typography:
  display-xl:
    fontFamily: "Alatsi"
    fontSize: 64px
    fontWeight: 400
    lineHeight: 68px
    letterSpacing: -1.5px
  display-xl-mobile:
    fontFamily: "Alatsi"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.5px
  display-lg:
    fontFamily: "Alatsi"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 52px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Alatsi"
    fontSize: 30px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Alatsi"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Alatsi"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alatsi"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Instrument Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.5px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Marketing pages use a centered 1280px max-width container with generous vertical section rhythm (`section: 96px`) and 24px–32px horizontal page margins. Authenticated User and Admin dashboards use a persistent 256px left sidebar rail on desktop (`lg:`) that collapses into a clean mobile drawer/header, paired with a fluid main workspace grid. All spacing adheres to a 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

FitZone relies on **tonal surface stepping** (`#101010` -> `#1C1C1C` -> `#242424`) and crisp `1px` `#303030` borders rather than heavy drop shadows. Featured elements (such as the highlighted Yearly/Half-Yearly membership card or active sidebar item) use a `#B7F34A` border or subtle `primary-container` tint to establish hierarchy without visual clutter.

## Shapes

Cards and containers use crisp architectural radii (`12px`–`16px`), inputs use `12px`, and primary action buttons and status pills use full pill rounding (`9999px`) for an energetic, modern athletic feel.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are snappy and disciplined: button hover color shifts and subtle scale/translate feedback resolve in `150ms` with `ease-out`. Cards lift slightly or brighten their `#303030` border on hover. No decorative looping animations.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, empowering, and disciplined. Short punchy headlines in uppercase (`BUILD YOUR BEST SELF.`), paired with clear, encouraging sentence-case body copy.
- **Terminology:** Always use "Membership" (never "Subscription"), "Member" (never "Subscriber"), and "Trainer" (never "Coach" unless in a specific bio).
- **Currency & Dates:** All pricing in Indian Rupees (`₹999`, `₹4,999`, `₹8,999`) with `tabular-nums`. Dates in `DD MMM YYYY` format (e.g., `12 Dec 2026`).
- **Action Labels:** Specific verb-led labels (`JOIN FITZONE`, `EXPLORE PLANS`, `CHOOSE PLAN`, `RENEW MEMBERSHIP`, `SAVE CHANGES`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
