# Stylesheet maintenance

Janiks Aniks uses these CSS files:

- `styles.css`: shared storefront, category, product, homepage, gallery, and navigation components.
- `customer.css`: customer account and checkout-specific styling, loaded after `styles.css` where needed.
- `admin.css`: Store Manager styling, loaded after `styles.css`.

## Consolidation (November 2026)

The storefront stylesheet was compacted without redesigning components. Exact duplicate rules and nonessential comments/whitespace were removed; nonidentical declarations and responsive media queries were kept in their existing order to avoid changing cascade precedence. The original CSS is available through Git history if a visual regression is identified.

Before: 244,458 characters, 5,172 lines.
After: 221,592 characters, 2,189 lines.
Reduction: 22,866 characters (9.4%, uncompressed).

All storefront HTML pages now use `styles.css?v=consolidated-22` to avoid stale browser caches. The actual compressed transfer reduction can differ depending on GitHub Pages HTTP compression.

## Guidelines for future edits

1. Update the existing rule for a component instead of appending a new override whenever possible.
2. Check desktop and mobile breakpoints, hover/focus states, and reduced-motion fallbacks.
3. Keep one source-of-truth rule per component where feasible. Avoid new broad `!important` declarations.
4. The full-screen photo lightbox and story gallery have dedicated rules inside `styles.css`; maintain keyboard and mobile interaction when changing layouts.
5. Update the stylesheet URL version in all referencing HTML files when releasing CSS changes (or add an automated build/cache-revision process).
6. Do not remove historical selectors merely because one page does not contain them: multiple pages share the stylesheet.

## Recommended regression checks

Test an iPhone-size viewport and a desktop viewport for: homepage hero and story gallery; mobile menu and cart; Shop by Color; collection cards and product detail; image lightbox and swipe; checkout checkbox and payment reminder; customer account; Store Manager navigation and panels. Verify focus states and reduced-motion settings as well.
