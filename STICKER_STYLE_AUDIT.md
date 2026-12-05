# Janiks Aniks — Sticker Visual Consistency Audit

2026-12-05 • Source: original image files in `images/` and storefront HTML references. This is an asset-level visual comparison, not a full browser screenshot regression test. **No stickers have been replaced.**

## Reference design language

Use `Kawaii Whipped Cream Mug Sticker .png`, `Kawaii Bunny Heart Sticker (1).png`, `Kawaii Pastel Christmas Tree Sticker.png`, and `Kawaii purple figurine sticker.png` as the core reference family:

- recognizable scalloped badge edge with white sticker cutline;
- rounded dark cocoa outlines, rosy cheeks, small smiles, glossy pink bows;
- soft highlights and layered pastel shading;
- subject framed centrally with hearts/sparkles, consistent padding;
- transparent outer background, no square/off-white artboard;
- legible silhouette and modest detail at 36–42px nav scale.

## Comparison: currently used main navigation

| Sticker file | Destination | Compatibility | Finding | Recommendation |
| --- | --- | --- | --- | --- |
| `Kawaii Whipped Cream Mug Sticker .png` | Shop Mugs | Excellent | archetypal rounded badge, chocolate outlines, cute face, pink bow | **Keep; reference standard** |
| `statement-mugs-custom.png` | Statement Mugs | Good | more saturated blue and large lettering, but similar outlines, bow and facial style | Keep; text is justified for this category, ensure legibility when small |
| `IMG_6043.png` | Christmas | Excellent | holiday gingerbread with soft highlights, bow and warm outline; no surrounding scalloped badge but strong style match | Keep |
| `Kawaii Pastel Christmas Tree Sticker.png` | Seasonal | Excellent | close badge shape and glossy pastel line art | Keep; reference standard |
| `Kawaii Bunny Heart Sticker (1).png` | Plushies | Excellent | matching scalloped frame, dark outlines, shiny bow and cheeks | Keep; reference standard |
| `Kawaii purple figurine sticker.png` | Figurines | Excellent | matching scallop badge and expressive glossy illustration | Keep; reference standard |
| `Kawaii Pink Credit Card Sticker.png` | Payments | Very good | matching shiny bow/face and badge; brighter pink border than core | Keep, optional future border tone refinement |
| `Kawaii Pink Boutique Sticker.png` | About Us | Very good | consistent badge/bow/shading, architectural subject naturally differs | Keep |
| `Kawaii Envelope Sticker with Bow.png` | Contact Us | Good | same pastel/glossy language, but warmer gold cutline, more elaborate eyes and decorations | Keep; optional edge/eye simplification |
| `Kawaii Pastel Shopping Cart Sticker.png` | Cart | Very good | matching badge/expressions, but busy when displayed at icon size | Keep; optional simplified small-size rendition |

## Seasonal collections

| Sticker file | Compatibility | Finding | Recommendation |
| --- | --- | --- | --- |
| `IMG_6043.png` | Excellent | warm, glossy gingerbread, consistent mascot language | Keep |
| `Kawaii Valentine Heart Sticker.png` | Low | flat isolated heart rather than scalloped layered badge; simple fill and few supporting details | **Remake first**: framed glossy heart, richer highlights, cocoa linework, tasteful bow/hearts |
| `Janiks_Aniks_Spring_Bunny_Sticker.png` | Low–moderate | charming subject, flatter vector-like rendering and square cream/beige background unlike transparent badge family | **Remake**: same bunny/tulips, transparent outer area and scalloped pastel backing |
| `Janiks_Aniks_Summer_Sun_Sticker.png` | Low–moderate | subject matches kawaii theme but flatter/papery style and beige canvas; not consistent with glossy scallop series | **Remake**: sun/bow/clouds, cocoa outlines, glossy layered badge and transparent outside |
| `Kawaii Pumpkin with Pink Bow and Scarf.png` | Good | friendly glossy face and chocolate outlines, but freeform sticker with plaid scarf rather than circular badge | Keep; optional badge-edged alternate if seasonal card needs a unified silhouette |
| `halloween-lavender-pumpkin.webp` | Moderate | very simple smooth lavender pumpkin and spiderwebs; less detail and not scalloped like principal stickers | **Remake** with detailed translucent-gloss highlights, pink bow accent, and scalloped badge; keep purple/spiderweb character |

## Mug styles and other illustrations

| Sticker file | Compatibility | Finding | Recommendation |
| --- | --- | --- | --- |
| `Janiks_Aniks_Cute_Transparent.png` | Excellent | glossy mug + scallop + bow | Keep |
| `Janiks_Aniks_Coquette_Transparent.png` | Excellent | detailed florals, pearls and ribbons; intentionally richer | Keep |
| `Janiks_Aniks_Whimsy_Transparent.png` | Excellent | celestial theme, pastel badge, rounded outlines | Keep |
| `Janiks_Aniks_Character_Transparent.png` | Very good | crowded character details but same overall badge and bow language | Keep |
| `Janiks_Aniks_3D_Transparent.png` | Excellent | rounded bunny mug with glossy badge | Keep |
| `plain-mugs-sticker.png` | Intentionally distinct | minimal neutral plain mug without scalloped badge; communicates 'plain' but may look like an unfinished icon beside elaborate badges | Optional subtle cream badge for matching scale; do **not** add a face or decorations that obscure 'plain' |
| `Kawaii Cherry Bow Sticker .png` | Excellent | canonical cherries/bow motif and pink badge | Keep |
| `Glossy Christmas Wreath with Pink Bow.png` | Intentionally distinct | highly realistic/3D evergreen wreath and elaborate wordmark; hero artwork, not a miniature navigation sticker | Keep as holiday hero, do not use as small standard category sticker |

## Priority

1. Valentine: largest stylistic mismatch.
2. Summer: different illustration finish and background treatment.
3. Spring: different illustration finish and background treatment.
4. Halloween: sparse compared with the matching badge family.
5. Optional fine-tuning only: Contact Us border/eye details, Cart detail density, plain mug frame.

## Remake constraints

Preserve the recognizable subject, meaning and existing seasonal color palette. Match the core badges' outline thickness, glossy shading, rounded expression, bow treatment, scalloped silhouette, and white sticker cutline. Export at the same square canvas size with fully transparent outside pixels. Check readability at both ~40px navigation size and ~180–225px hero size. Do not replace image assets, change markup, or rename files until approved.

## Scope limitation

This audit examined original assets used by the main navigation, five mug styles, the six seasonal card illustrations, and selected supplemental art. Some unused or archived variants in `images/` were not reviewed for a replacement recommendation.
