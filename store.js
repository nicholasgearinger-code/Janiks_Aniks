/* Shared shop interactions: mobile navigation, persistent cart, product detail rendering. */
(function(){
  'use strict';
  // Recover storefront images from transient custom-domain/CDN delivery failures.
  // Only retry local static images; never redirect customer or catalog uploads.
  var imageRecovery=new WeakMap();
  var imageOrigin='https://raw.githubusercontent.com/nicholasgearinger-code/Janiks_Aniks/main/';
  function retryStoreImage(img){
    if(!img||img.tagName!=='IMG'||img.getAttribute('srcset'))return;
    var url;
    try{url=new URL(img.getAttribute('src')||'',document.baseURI);}catch(e){return;}
    if(url.origin!==location.origin||!/^\/images\//.test(url.pathname))return;
    var path=url.pathname.slice(1);
    var state=imageRecovery.get(img);
    if(!state||state.path!==path){state={path:path,attempt:0};imageRecovery.set(img,state);}
    if(state.attempt>=2)return;
    state.attempt++;
    var attempt=state.attempt;
    var current=img.getAttribute('src');
    // Defer until existing inline error handlers have finished.
    setTimeout(function(){
      if(!img.isConnected||img.getAttribute('src')!==current||imageRecovery.get(img)!==state)return;
      if(attempt===1){
        url.searchParams.set('ja_image_retry','20261208');
        img.src=url.href;
      }else{
        img.src=imageOrigin+path;
      }
    },0);
  }
  document.addEventListener('error',function(e){retryStoreImage(e.target);},true);
  document.addEventListener('load',function(e){
    var img=e.target;
    if(!img||img.tagName!=='IMG'||!imageRecovery.has(img)||!img.naturalWidth)return;
    var figure=img.closest('.ja-story-photo');
    if(figure&&figure.hidden)figure.hidden=false;
  },true);
  function recoverFailedImages(){
    document.querySelectorAll('img[src]').forEach(function(img){
      if(img.complete&&!img.naturalWidth)retryStoreImage(img);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',recoverFailedImages);
  else recoverFailedImages();
  var CART_KEY='janiks-aniks-cart-v1';
  function readCart(){try{var value=JSON.parse(localStorage.getItem(CART_KEY)||'[]');return Array.isArray(value)?value.filter(function(x){return x&&typeof x.slug==='string'&&Number.isInteger(x.quantity)&&x.quantity>0;}):[];}catch(e){return [];}}
  function saveCart(cart){try{localStorage.setItem(CART_KEY,JSON.stringify(cart));}catch(e){}updateBadges();document.dispatchEvent(new Event('janiks-cart-changed'));}
  function productsBySlug(){return window.JANIKS_PRODUCTS_BY_SLUG||{};}
  function validProduct(p){return !!p&&typeof p.slug==='string'&&p.slug.length>0&&typeof p.name==='string'&&p.name.length>0&&typeof p.image==='string'&&p.image.length>0&&Number.isFinite(Number(p.price))&&Number(p.price)>0&&p.available===true;}
  function updateBadges(){var cart=readCart(),count=cart.reduce(function(n,item){return n+item.quantity;},0);document.querySelectorAll('[data-cart-count]').forEach(function(el){el.textContent=String(count);el.classList.remove('cart-bump');void el.offsetWidth;el.classList.add('cart-bump');});}
  // Keep the storefront's seasonal navigation aligned with the homepage promo.
  function featuredSeason(){
    var month;
    try{month=Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Manila',month:'numeric'}).format(new Date()));}
    catch(e){month=new Date().getMonth()+1;}
    if(month<=2)return 'valentines';
    if(month<=5)return 'spring';
    if(month<=8)return 'summer';
    if(month===9)return 'fall';
    if(month===10)return 'halloween';
    return 'christmas';
  }
  var seasonalNavigation={
    valentines:{label:"Valentine's collection",image:'images/Kawaii%20Valentine%20Heart%20Badge.png'},
    spring:{label:'Spring collection',image:'images/Pastel%20Green%20Bunny%20Tulip%20Sticker.png'},
    summer:{label:'Summer collection',image:'images/Tropical%20Aqua%20Summer%20Sticker.png'},
    fall:{label:'Fall collection',image:'images/Kawaii%20Pumpkin%20Scarf%20Badge%20Sticker.png'},
    halloween:{label:'Halloween collection',image:'images/Kawaii%20Pumpkin%20Candy%20Scalloped%20Sticker.png'},
    christmas:{label:'Christmas',image:'images/Kawaii%20Santa%20Holly%20Holiday%20Sticker.png'}
  };
  function updateSeasonalNav(){
    var nav=document.querySelector('.main-nav [data-nav="fall"]');
    if(!nav)return;
    var season=featuredSeason(),item=seasonalNavigation[season];
    nav.href=season+'.html';
    var text=nav.querySelector('span:not(.cart-count)');
    if(text)text.textContent=item.label;
    var img=nav.querySelector('img.nav-sticker');
    if(img){img.src=item.image;img.alt='';}
    nav.dataset.featuredSeason=season;
    // On a seasonal category page, highlight the current seasonal collection.
    var query=new URLSearchParams(location.search);
    if((season==='fall'&&location.pathname.split('/').pop()==='fall.html')||((location.pathname.split('/').pop()===season+'.html'||(location.pathname.split('/').pop()==='category.html'&&query.get('category')===season)))){
      nav.setAttribute('aria-current','page');
    }else if(nav.getAttribute('aria-current')==='page'){
      nav.removeAttribute('aria-current');
    }
  }
  function initDesktopQuickLinks(){
    var header=document.getElementById('site-sidebar');
    if(!header||header.querySelector('.desktop-quick-links'))return;
    var area=document.createElement('div');
    area.className='desktop-quick-links';
    area.setAttribute('aria-label','Quick shopping links');
    var cart=document.createElement('a');
    cart.href='cart.html';
    cart.className='desktop-quick-cart';
    cart.setAttribute('aria-label','Cart');
    cart.innerHTML='<span aria-hidden="true" class="quick-icon quick-cart-icon"><svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6h4l4 15h15l3-12H8" fill="#f4b3cb" stroke="#365d68" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 13h10M15 17h7" stroke="#b96b8a" stroke-width="1.4" stroke-linecap="round"/><circle cx="13" cy="26" r="2.5" fill="#f4b3cb" stroke="#365d68" stroke-width="1.6"/><circle cx="24" cy="26" r="2.5" fill="#f4b3cb" stroke="#365d68" stroke-width="1.6"/></svg></span><span class="quick-cart-count" data-cart-count>0</span>';
    var account=document.createElement('a');
    account.href='account.html';
    account.className='desktop-quick-account';
    account.setAttribute('aria-label','My Account');
    account.innerHTML='<span aria-hidden="true" class="quick-icon quick-account-icon"><svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true"><path d="M16 27.1 5.3 16.6C-1 10.4 7.7 2.5 13.6 8.4L16 10.8l2.4-2.4c5.9-5.9 14.6 2 8.3 8.2L16 27.1Z" fill="#F4B3CB" stroke="#5b4368" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    var page=location.pathname.split('/').pop();
    if(page==='cart.html')cart.setAttribute('aria-current','page');
    if(page==='account.html')account.setAttribute('aria-current','page');
    area.appendChild(cart);area.appendChild(account);
    var toggle=header.querySelector('.nav-toggle');
    if(toggle)header.insertBefore(area,toggle);
    else header.appendChild(area);
  }
  // Arrange navigation by rainbow-inspired color flow; retain quick links.
  function reorderStorefrontNav(nav){
    nav.querySelectorAll('a[data-nav="fall"],a[data-nav="statement"],a[href="plain-mugs.html"],a[data-nav="contact"],a[data-nav="payments"]').forEach(function(link){link.remove();});
    var order=['shop','seasonal','plushies','figurines','visit','cart','account'];
    document.querySelectorAll('footer').forEach(function(footer){
      var links=footer.querySelector('a[href="payments.html"]');
      if(!footer.querySelector('a[href="contact.html"]')){
        var contact=document.createElement('a');contact.href='contact.html';contact.textContent='Contact Us';
        var parent=links?links.parentNode:footer.appendChild(document.createElement('p'));
        if(parent.textContent.trim())parent.appendChild(document.createTextNode(' · '));
        parent.appendChild(contact);
      }
      if(!links){var payment=document.createElement('a');payment.href='payments.html';payment.textContent='Payments';var p=footer.querySelector('a[href="contact.html"]').parentNode;p.appendChild(document.createTextNode(' · '));p.appendChild(payment);}
    });
    order.forEach(function(key){
      var link=nav.querySelector('a[data-nav="'+key+'"]');
      if(link&&link.parentNode===nav)nav.appendChild(link);
    });
  }
  function initNav(){updateSeasonalNav();var nav=document.querySelector('.main-nav');if(nav&&!nav.querySelector('[data-nav=account]')){var account=document.createElement('a');account.href='account.html';account.dataset.nav='account';account.textContent='♡ My Account';nav.appendChild(account);}var button=document.querySelector('.nav-toggle'),nav=document.querySelector('.main-nav');if(!nav)return;reorderStorefrontNav(nav);initDesktopQuickLinks();var path=location.pathname.split('/').pop()||'index.html';var current=path==='category.html'||path==='product.html'||/^(cute|coquette|whimsy|character|3d|statement|plain)-mugs\.html$/.test(path)?'shop':path.replace('.html','');nav.querySelectorAll('a[data-nav]').forEach(function(a){if(a.getAttribute('data-nav')===current){a.setAttribute('aria-current','page');}});if(!button)return;button.addEventListener('click',function(){var open=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!open));nav.classList.toggle('is-open',!open);button.querySelector('.nav-toggle-icon').textContent=open?'☰':'×';button.querySelector('.sr-only').textContent=open?'Open navigation':'Close navigation';});nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){button.setAttribute('aria-expanded','false');nav.classList.remove('is-open');button.querySelector('.nav-toggle-icon').textContent='☰';});});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('is-open')){nav.classList.remove('is-open');button.setAttribute('aria-expanded','false');button.querySelector('.nav-toggle-icon').textContent='☰';}});}
  function add(slug,quantity){var p=productsBySlug()[slug];if(!validProduct(p))return false;var cart=readCart(),line=cart.find(function(x){return x.slug===slug;});var existing=line?line.quantity:0;if(p.stockQuantity!=null&&existing+quantity>p.stockQuantity)return false;if(line)line.quantity=Math.min(99,line.quantity+quantity);else cart.push({slug:slug,quantity:Math.min(99,quantity)});saveCart(cart);return true;}
  function initProduct(){var button=document.getElementById('add-to-cart');if(!button)return;var slug=new URLSearchParams(location.search).get('slug'),p=productsBySlug()[slug],name=document.getElementById('product-name'),price=document.getElementById('product-price'),description=document.getElementById('product-description'),photo=document.getElementById('product-photo'),feedback=document.getElementById('product-feedback'),quantity=document.getElementById('quantity');if(!validProduct(p)){if(p&&p.published===true&&p.stockQuantity===0){document.title=p.name+' | Sold Out | Janiks Aniks';name.textContent=p.name;price.textContent='₱'+Number(p.price).toLocaleString('en-PH');description.textContent=p.description||'This item is currently sold out.';feedback.textContent='Sold Out — this item is not available to purchase right now.';button.textContent='Sold Out';button.disabled=true;photo.replaceChildren();if(p.image){var outImg=document.createElement('img');outImg.src=p.image;outImg.alt=p.name;photo.appendChild(outImg);}return;}name.textContent='Product not available yet';price.textContent='Price to be confirmed';description.textContent='This product has not been published for sale yet. Please check back after its exact photos, details, price, and availability have been confirmed.';feedback.textContent='Purchasing is disabled until a complete, verified product listing is available.';return;}document.title=p.name+' | Janiks Aniks';name.textContent=p.name;price.textContent='₱'+Number(p.price).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});description.textContent=p.description||'Product details will be updated soon.';feedback.textContent='Available to add to your cart. Online orders require payment in advance and verification before we confirm a pickup day. Store pickup only; no shipping.';photo.replaceChildren();var image=document.createElement('img');image.src=p.image;image.alt=p.name;image.loading='eager';photo.appendChild(image);button.disabled=false;button.addEventListener('click',function(){var q=Math.max(1,Math.min(99,parseInt(quantity.value,10)||1));if(add(p.slug,q)){feedback.textContent=p.name+' added to your cart. ♡';feedback.classList.add('is-success');}else{feedback.textContent='This item is not ready to purchase yet.';}});}
  function initCart(){var root=document.getElementById('cart-items');if(!root)return;var subtotal=document.getElementById('cart-subtotal'),notice=document.getElementById('cart-notice'),checkout=document.getElementById('checkout-button'),empty=document.getElementById('cart-empty');function render(){var products=productsBySlug(),cart=readCart().filter(function(line){return validProduct(products[line.slug]);});root.replaceChildren();var total=0;cart.forEach(function(line){var p=products[line.slug],row=document.createElement('article');row.className='cart-line';var img=document.createElement('img');img.src=p.image;img.alt=p.name;img.loading='lazy';var detail=document.createElement('div');detail.className='cart-line-detail';var title=document.createElement('h2');title.textContent=p.name;var price=document.createElement('p');price.textContent='₱'+Number(p.price).toLocaleString('en-PH')+' each';var controls=document.createElement('div');controls.className='cart-line-controls';var qtyLabel=document.createElement('label');qtyLabel.textContent='Qty';var qty=document.createElement('input');qty.type='number';qty.min='1';qty.max='99';qty.value=String(line.quantity);qty.setAttribute('aria-label','Quantity for '+p.name);qty.addEventListener('change',function(){var q=Math.max(1,Math.min(99,parseInt(qty.value,10)||1));var fresh=readCart();var found=fresh.find(function(x){return x.slug===line.slug;});if(found)found.quantity=q;saveCart(fresh);render();});qtyLabel.appendChild(qty);var remove=document.createElement('button');remove.type='button';remove.className='text-button';remove.textContent='Remove';remove.addEventListener('click',function(){saveCart(readCart().filter(function(x){return x.slug!==line.slug;}));render();});controls.append(qtyLabel,remove);detail.append(title,price,controls);var lineTotal=Number(p.price)*line.quantity;var sum=document.createElement('strong');sum.className='cart-line-total';sum.textContent='₱'+lineTotal.toLocaleString('en-PH');row.append(img,detail,sum);root.appendChild(row);total+=lineTotal;});subtotal.textContent='₱'+total.toLocaleString('en-PH');empty.hidden=cart.length>0;root.hidden=cart.length===0;checkout.disabled=!(cart.length===1&&cart[0].quantity===1&&typeof products[cart[0].slug].paymentUrl==='string'&&/^https:\/\//i.test(products[cart[0].slug].paymentUrl));if(cart.length===0)notice.textContent='Your bag is waiting for something cute. Browse the mug collections to get started.';else if(checkout.disabled)notice.textContent='Online checkout is not active yet. Orders will be prepaid with a confirmed store pickup date; shipping is not offered.';else notice.textContent='Pay in advance using the verified payment link. Your pickup day will be confirmed after payment verification and store readiness.';}checkout.addEventListener('click',function(){var cart=readCart(),p=productsBySlug()[cart[0]&&cart[0].slug];if(cart.length===1&&cart[0].quantity===1&&p&&/^https:\/\//i.test(p.paymentUrl||''))location.href=p.paymentUrl;});var clear=document.getElementById('clear-cart');if(clear)clear.addEventListener('click',function(){saveCart([]);render();});render();document.addEventListener('janiks-cart-updated',render);}
  /* Anonymous daily browser visit tally. No IP, page URL, email, or account ID
     is included in the request. Failed calls are NOT cached as success. */
  function countVisit(){
    // Store Manager sets this only after verified membership in store_admins.
    // It persists after sign-out so normal owner browsing stays excluded.
    try{
      if(localStorage.getItem('ja-analytics-owner-excluded-v1')==='1'){
        sessionStorage.setItem('ja-visit-last-result','excluded-owner-browser');
        return;
      }
    }catch(_){}
    var cfg=window.JANIKS_SUPABASE_CONFIG||{};
    if(!cfg.projectUrl){console.warn('[Janiks visits] Missing Supabase URL');return;}
    function record(status){try{sessionStorage.setItem('ja-visit-last-result',status);}catch(_){}}
    try{
      var cryptoAPI=window.crypto;
      if(!cryptoAPI||typeof cryptoAPI.randomUUID!=='function'){
        record('unsupported-browser');
        console.warn('[Janiks visits] This browser cannot create a secure anonymous identifier');
        return;
      }
      // Match server-side reporting: the day's boundary is in the Philippines.
      var parts=new Intl.DateTimeFormat('en-US',{
        timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'
      }).formatToParts(new Date());
      var part=function(type){return parts.find(function(p){return p.type===type;})?.value||'';};
      var today=part('year')+'-'+part('month')+'-'+part('day');
      if(localStorage.getItem('ja-visit-last-success')===today)return;
      var id=localStorage.getItem('ja-anonymous-browser-id');
      if(!id){id=cryptoAPI.randomUUID();localStorage.setItem('ja-anonymous-browser-id',id);}
      var url=cfg.projectUrl.replace(/\/$/,'')+'/functions/v1/website-visit';
      fetch(url,{
        method:'POST',mode:'cors',
        headers:{'Content-Type':'application/json','apikey':cfg.publishableKey},
        body:JSON.stringify({visitorId:id}),keepalive:true
      }).then(function(res){
        if(!res.ok){
          record('http-'+res.status);
          console.warn('[Janiks visits] Visitor endpoint returned HTTP '+res.status+'. Check Supabase Edge Function logs, Verify JWT, VISITOR_HASH_SECRET, and database permissions.');
          return;
        }
        localStorage.setItem('ja-visit-last-success',today);
        record('ok');
      }).catch(function(error){
        record('network-or-cors-error');
        console.warn('[Janiks visits] Visit request blocked or failed:',error&&error.message||error);
      });
    }catch(error){
      record('browser-error');
      console.warn('[Janiks visits] Cannot record visit:',error&&error.message||error);
    }
  }
  /* Optional referral attribution; isolated from the primary visitor collector.
     Never send raw referring URLs, campaign tags, user data or URL parameters.
     Disabled until referral-analytics.sql and referral-visit are deployed. */
  function countReferral(){
    try{
      if(localStorage.getItem('ja-analytics-owner-excluded-v1')==='1')return;
    }catch(_){}
    var cfg=window.JANIKS_SUPABASE_CONFIG||{};
    if(cfg.referralTrackingEnabled!==true||!cfg.projectUrl||!cfg.publishableKey)return;
    try{
      if(!window.crypto||typeof crypto.randomUUID!=='function')return;
      var parts=new Intl.DateTimeFormat('en-US',{
        timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'
      }).formatToParts(new Date());
      var part=function(type){return parts.find(function(p){return p.type===type;})?.value||'';};
      var day=part('year')+'-'+part('month')+'-'+part('day');
      if(localStorage.getItem('ja-referral-last-success')===day)return;
      var id=localStorage.getItem('ja-anonymous-browser-id');
      if(!id){id=crypto.randomUUID();localStorage.setItem('ja-anonymous-browser-id',id);}
      var source='Direct';
      var known=function(tag){
        var t=String(tag||'').toLowerCase().trim();
        if(/^(?:google|googleads|google-ads)$/.test(t))return 'Google';
        if(/^(?:facebook|fb|facebookads|fbads)$/.test(t))return 'Facebook';
        if(/^(?:instagram|ig)$/.test(t))return 'Instagram';
        if(/^(?:tiktok|tik-tok)$/.test(t))return 'TikTok';
        if(/^(?:bing|yahoo|duckduckgo|search)$/.test(t))return 'Other search';
        if(/^(?:pinterest|twitter|x|youtube|social)$/.test(t))return 'Other social';
        return '';
      };
      var tags=new URLSearchParams(location.search);
      var explicit=known(tags.get('utm_source'));
      if(explicit)source=explicit;
      else if(document.referrer){
        var host=new URL(document.referrer).hostname.toLowerCase();
        if(host!==location.hostname&&host!=='www.'+location.hostname){
          if(/(^|\.)google\./.test(host))source='Google';
          else if(/(^|\.)facebook\.com$|(^|\.)fb\.com$|(^|\.)l\.facebook\.com$/.test(host))source='Facebook';
          else if(/(^|\.)instagram\.com$/.test(host))source='Instagram';
          else if(/(^|\.)tiktok\.com$/.test(host))source='TikTok';
          else if(/(^|\.)(bing\.com|yahoo\.com|duckduckgo\.com)$/.test(host))source='Other search';
          else if(/(^|\.)(pinterest\.com|youtube\.com|twitter\.com|x\.com)$/.test(host))source='Other social';
          else source='Other website';
        }
      }
      fetch(cfg.projectUrl.replace(/\/$/,'')+'/functions/v1/referral-visit',{
        method:'POST',mode:'cors',
        headers:{'Content-Type':'application/json','apikey':cfg.publishableKey},
        body:JSON.stringify({visitorId:id,source:source}),keepalive:true
      }).then(function(response){
        if(response.ok)localStorage.setItem('ja-referral-last-success',day);
        else console.warn('[Janiks referrals] Collector returned HTTP '+response.status);
      }).catch(function(e){console.warn('[Janiks referrals] Collector unavailable:',e&&e.message||e);});
    }catch(e){console.warn('[Janiks referrals] Could not classify referral:',e&&e.message||e);}
  }

  function initHeaderSearch(){
    var header=document.getElementById('site-sidebar');
    if(!header||header.querySelector('.ja-header-search'))return;
    var form=document.createElement('form');
    form.className='ja-header-search';
    form.setAttribute('role','search');
    form.setAttribute('aria-label','Search Janiks Aniks products');
    form.innerHTML='<label class="sr-only" for="ja-header-search-input">Search products</label>'+
      '<svg class="ja-search-symbol" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><circle cx="10.7" cy="10.7" r="6.5" stroke="currentColor" stroke-width="2"/><path d="m16 16 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'+
      '<input id="ja-header-search-input" type="search" placeholder="Search cute finds…" autocomplete="off" aria-controls="ja-header-search-results" aria-expanded="false">'+
      '<div class="ja-header-search-results" id="ja-header-search-results" role="status" aria-live="polite" hidden></div>';
    var brand=header.querySelector(':scope > .brand');
    if(brand)brand.insertAdjacentElement('afterend',form);
    else header.insertBefore(form,header.firstChild);
    var input=form.querySelector('input'),results=form.querySelector('.ja-header-search-results');
    // Keep the field centered in the *actual visible gap* between Home and the wordmark.
    // The grid tracks can be asymmetric; their centers are not the visual midpoint.
    var wordmark=header.querySelector(':scope > .header-wordmark');
    var layoutFrame=0;
    function positionSearch(){
      if(window.innerWidth<=850||!brand||!wordmark)return;
      var outer=header.getBoundingClientRect();
      var home=brand.getBoundingClientRect();
      var logo=wordmark.getBoundingClientRect();
      var available=logo.left-home.right;
      var width=Math.max(0,Math.min(270,available-20));
      form.style.setProperty('--ja-search-center',((home.right+logo.left)/2-outer.left)+'px');
      form.style.setProperty('--ja-search-width',width+'px');
      form.style.visibility=width>=115?'visible':'hidden';
    }
    function schedulePosition(){
      if(layoutFrame)cancelAnimationFrame(layoutFrame);
      layoutFrame=requestAnimationFrame(function(){layoutFrame=0;positionSearch();});
    }
    schedulePosition();
    window.addEventListener('resize',schedulePosition,{passive:true});
    window.addEventListener('load',schedulePosition,{once:true});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(schedulePosition);
    if(window.ResizeObserver){
      var geometryObserver=new ResizeObserver(schedulePosition);
      geometryObserver.observe(brand);
      geometryObserver.observe(wordmark);
      geometryObserver.observe(header);
    }

    var categories=[
      {label:'Mugs',url:'shop.html',words:'mug mugs cup cups'},
      {label:'Statement Mugs',url:'statement-mugs.html',words:'statement quote text saying'},
      {label:'Plain Mugs',url:'plain-mugs.html',words:'plain simple classic basic'},
      {label:'Plushies',url:'plushies.html',words:'plushies plush toys stuffed'},
      {label:'Figurines',url:'figurines.html',words:'figurine figures collectible'},
      {label:'Seasonal Collections',url:'seasonal.html',words:'seasonal christmas valentines halloween fall spring summer'},
      {label:'Stickers',url:'category.html?category=stickers',words:'sticker stickers'}
    ];
    function hide(){results.hidden=true;results.replaceChildren();input.setAttribute('aria-expanded','false');}
    function row(label,href,detail){
      var a=document.createElement('a');a.href=href;a.className='ja-search-result';
      var name=document.createElement('span');name.textContent=label;a.appendChild(name);
      if(detail){var small=document.createElement('small');small.textContent=detail;a.appendChild(small);}
      return a;
    }
    function render(){
      var query=input.value.trim().toLocaleLowerCase(),words=query.split(/\s+/).filter(Boolean);
      if(!query){hide();return;}
      results.replaceChildren();
      var products=(window.JANIKS_PRODUCTS||[]).filter(function(p){
        if(!p||p.published===false||!p.slug)return false;
        var haystack=[p.name,p.description,p.category,p.color].concat(p.tags||[]).join(' ').toLocaleLowerCase();
        return words.every(function(w){return haystack.indexOf(w)!==-1;});
      }).slice(0,6);
      var matches=categories.filter(function(c){return words.every(function(w){return (c.label+' '+c.words).toLowerCase().includes(w);});}).slice(0,3);
      products.forEach(function(p){results.appendChild(row(p.name,'product.html?slug='+encodeURIComponent(p.slug),'Product'));});
      matches.forEach(function(c){results.appendChild(row(c.label,c.url,'Collection'));});
      if(!results.childNodes.length){
        var empty=document.createElement('p');empty.className='ja-search-empty';empty.textContent='No matching products or collections yet.';results.appendChild(empty);
      }
      var viewAll=row('View all results','search.html?q='+encodeURIComponent(query),'Search the entire shop');
      viewAll.classList.add('ja-search-view-all');results.appendChild(viewAll);
      results.hidden=false;input.setAttribute('aria-expanded','true');
    }
    input.addEventListener('input',render);
    input.addEventListener('focus',render);
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var query=input.value.trim();
      if(query)location.assign('search.html?q='+encodeURIComponent(query));
      else input.focus();
    });
    form.addEventListener('keydown',function(e){if(e.key==='Escape'){hide();input.blur();}});
    document.addEventListener('pointerdown',function(e){if(!form.contains(e.target))hide();});
    Promise.resolve(window.JANIKS_PRODUCTS_READY).then(function(){if(input.value)render();}).catch(function(){});
  }
  function initSeasonalRainbowShadow(){
    document.querySelectorAll('#site-sidebar .main-nav a[data-nav="seasonal"], .home-shortcuts a[href="seasonal.html"]:not(#home-featured-season), .seasonal-collection-page .seasonal-collection-hero').forEach(function(el){
      if(el.querySelector('.ja-seasonal-rainbow-shadow'))return;
      var shadow=document.createElement('i');
      shadow.className='ja-seasonal-rainbow-shadow';
      shadow.setAttribute('aria-hidden','true');
      el.appendChild(shadow);
    });
  }
  document.addEventListener('DOMContentLoaded',function(){updateSeasonalNav();initSeasonalRainbowShadow();window.setInterval(updateSeasonalNav,60*60*1000);countVisit();countReferral();try{initNav();}catch(e){console.warn('[Janiks] Navigation initialization failed',e);}try{initHeaderSearch();}catch(e){console.warn('[Janiks] Search initialization failed',e);}updateBadges();Promise.resolve(window.JANIKS_PRODUCTS_READY).catch(function(){return [];}).then(function(){initProduct();initCart();});});
  window.JANIKS_CART={add:add,read:readCart};
})();