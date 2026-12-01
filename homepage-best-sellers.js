/* Janiks Aniks homepage showcase.
   Verified rankings use aggregate paid-order quantities. Until enabled,
   show existing catalog items as explicitly labeled preview placeholders. */
(function () {
  'use strict';
  const root = document.getElementById('home-best-sellers');
  if (!root) return;
  const heading = document.getElementById('home-sellers-title');
  const description = document.getElementById('home-sellers-description');

  function sellerCard(product, isPreview) {
    const link = document.createElement('a');
    link.className = 'ja-seller-card';
    link.href = 'product.html?slug=' + encodeURIComponent(product.slug);

    const media = document.createElement('span');
    media.className = 'ja-seller-media';
    const ribbon = document.createElement('span');
    ribbon.className = 'ja-seller-ribbon';
    ribbon.textContent = 'Best Seller';
    if (isPreview) ribbon.setAttribute('aria-label', 'Best Seller preview, not a verified sales ranking');

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    img.loading = 'lazy';
    img.decoding = 'async';
    media.append(ribbon, img);

    const info = document.createElement('span');
    info.className = 'ja-seller-info';
    const title = document.createElement('strong');
    title.textContent = product.name;
    const price = document.createElement('span');
    price.className = 'ja-seller-price';
    price.textContent = '₱' + Number(product.price).toLocaleString('en-PH', {
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });
    const cue = document.createElement('span');
    cue.className = 'ja-seller-cue';
    cue.textContent = 'View item →';
    info.append(title, price, cue);
    link.append(media, info);
    return link;
  }

  async function init() {
    try { await Promise.resolve(window.JANIKS_PRODUCTS_READY); } catch (error) {
      console.warn('Catalog readiness failed', error);
    }
    const products = (window.JANIKS_PRODUCTS || []).filter(p =>
      p && p.published !== false && p.available === true &&
      p.image && p.slug && Number(p.price) > 0
    );
    if (!products.length) {
      heading.textContent = 'Our best sellers';
      description.textContent = 'Featured items will appear when available.';
      root.textContent = 'Explore the shop to discover our latest cute finds!';
      return;
    }

    let selection = [];
    const config = window.JANIKS_SUPABASE_CONFIG || {};
    if (window.supabase && config.projectUrl && config.publishableKey) {
      try {
        const client = window.supabase.createClient(config.projectUrl, config.publishableKey, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
        });
        const result = await client.rpc('homepage_best_sellers', { max_items: 3 });
        if (!result.error && Array.isArray(result.data)) {
          const byId = new Map(products.map(p => [String(p.id), p]));
          selection = result.data.map(x => byId.get(String(x.product_id)))
            .filter(Boolean).slice(0, 3);
        }
      } catch (error) {
        console.warn('Verified bestseller ranking not yet available', error);
      }
    }

    const verified = selection.length > 0;
    heading.textContent = 'Our best sellers';
    if (verified) {
      description.textContent = 'Most-loved finds based on completed paid orders.';
    } else {
      description.textContent = 'Preview picks from our shop — best-seller rankings will appear after verified sales.';
      selection = products.slice().sort((a,b) =>
        (a.sortOrder || 0) - (b.sortOrder || 0) ||
        String(a.name).localeCompare(String(b.name))
      ).slice(0, 3);
    }
    root.replaceChildren(...selection.map(p => sellerCard(p, !verified)));
  }
  init();
})();
