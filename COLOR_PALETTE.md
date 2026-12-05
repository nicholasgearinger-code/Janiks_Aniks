# Janiks Aniks — Storefront Color Palette Audit
Updated: 2026-12-05

## Design principle
Keep the illustrated sticker and stitched-card identity, with one recognizable mid-tone hue per shopping destination, cream/white product panels, and a much lighter matching page wash. The desktop and mobile navigation share the same base palette. Cart and Account remain separate header controls on desktop.

## Canonical navigation palette
The following tokens are now defined in `styles.css`. The text contrast column compares each foreground with its central tile background, computed using WCAG relative luminance. These numbers are design checks, **not** a full automated browser accessibility audit.

| Destination | Mid-tone accent | Edge | Text | Text contrast |
| --- | --- | --- | --- | --- |
| Shop Mugs | `#f7c5ab` | `#d99a9b` | `#6c3e43` | 5.62:1 |
| Statement Mugs | `#9dbbf7` | `#6487d3` | `#253c78` | 5.45:1 |
| Christmas | `#b54558` | `#982b41` | `#fff9ed` | 5.06:1 |
| Seasonal | `#a9d8bd` | `#78ad91` | `#295a4b` | 4.98:1 |
| Plushies | `#f2abc8` | `#d688a8` | `#684054` | 4.67:1 |
| Figurines | `#d8b9ef` | `#c998cf` | `#633f57` | 5.09:1 |
| Payments | `#e9d5a7` | `#c9ac70` | `#634a27` | 5.73:1 |
| About Us | `#b5d7c7` | `#84b49f` | `#315a4c` | 5.01:1 |
| Contact Us | `#e6a09c` | `#c77880` | `#602c3b` | 5.14:1 |
| Cart | `#bad2ec` | `#89acd0` | `#2e5073` | 5.38:1 |
| Account | `#d9c9e1` | `#b69ac4` | `#5b4368` | 5.47:1 |

## Page background wash
The corresponding canvas gradients are defined via `--ja-*-canvas-top`, `--ja-*-canvas-mid`, and `--ja-*-canvas-end`. They are deliberately much lighter than the navigation tiles. Existing hero art, product cards, and individual holiday styles remain distinct.

| Destination | Midpoint page wash |
| --- | --- |
| Shop Mugs | `#fff1e9` |
| Statement Mugs | `#eff3ff` |
| Seasonal | `#edf7ef` |
| Plushies | `#fff0f5` |
| Figurines | `#f5effb` |
| Payments | `#f8f1e4` |
| About Us | `#edf6f1` |
| Contact Us | `#fbf0f1` |
| Cart | `#eff5fd` |
| Account | `#f4eff9` |

## Seasonal variants
Christmas has a permanent accessible base palette when featured. Valentine's Day, Spring, Summer, Fall, and Halloween remain driven by their existing seasonal CSS and JavaScript. Do not turn the holiday variant tiles into a single universal color; that would remove intentional seasonal distinction.

## Changes made
- Centralized the core page/nav swatches into CSS custom properties.
- Replaced the corresponding hardcoded nav colors with token references where applicable.
- Reused the same shared tokens for the pale boutique page backgrounds.
- Deepened the Christmas nav red very slightly and darkened Contact Us lettering to bring contrast above 4.5:1.

## Remaining technical debt
The large legacy `styles.css` still contains older historical rules and overrides. Consolidating these would require a visual regression pass across viewport sizes and holidays. This audit makes the current palette easier to maintain without deleting potentially active legacy rules. Dedicated `admin.css`, `customer.css`, and homepage-specific styles should be migrated carefully rather than bulk-replaced.
