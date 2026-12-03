/* Full storefront search results, powered by the same published catalog as product pages. */
(function(){
  'use strict';
  var input=document.getElementById('ja-search-page-input');
  var grid=document.getElementById('ja-search-page-grid');
  var count=document.getElementById('ja-search-count');
  var related=document.getElementById('ja-search-related');
  var form=document.querySelector('.ja-search-page-form');
  if(!input||!grid||!count||!form)return;
  var collections=[
    {name:'Shop Mugs',href:'shop.html',words:'mugs mug cups cup cute coquette'},
    {name:'Statement Mugs',href:'category.html?category=statement',words:'statement quotes sayings'},
    {name:'Plain Mugs',href:'category.html?category=plain',words:'plain basic classic'},
    {name:'Plushies',href:'plushies.html',words:'plushies plush stuffed animals'},
    {name:'Figurines',href:'figurines.html',words:'figurines figures collectibles'},
    {name:'Seasonal Collections',href:'seasonal.html',words:'seasonal christmas valentines spring summer fall halloween'},
    {name:'Stickers',href:'category.html?category=stickers',words:'stickers sticker'}
  ];
  function node(tag,className,text){
    var e=document.createElement(tag);
    if(className)e.className=className;
    if(text!=null)e.textContent=text;
    return e;
  }
  function matches(haystack,words){return words.every(function(w){return haystack.includes(w);});}
  function render(query){
    grid.replaceChildren();
    related.replaceChildren();
    var words=query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    if(!words.length){count.textContent='Enter a search to see available finds.';return;}
    var list=(window.JANIKS_PRODUCTS||[]).filter(function(p){
      if(!p||p.published===false||!p.slug)return false;
      var fields=[p.name,p.description,p.category,p.color].concat(p.tags||[]);
      return matches(fields.join(' ').toLocaleLowerCase(),words);
    });
    list.sort(function(a,b){return String(a.name).localeCompare(String(b.name));});
    count.textContent=list.length+' matching product'+(list.length===1?'':'s')+' for “'+query+'”';
    list.forEach(function(p){
      var a=node('a','ja-search-product');
      a.href='product.html?slug='+encodeURIComponent(p.slug);
      if(p.image){var pic=node('img');pic.src=p.image;pic.alt='';pic.loading='lazy';a.appendChild(pic);}
      else a.appendChild(node('span','ja-search-product-fallback','♡'));
      var info=node('span','ja-search-product-info');
      info.appendChild(node('strong',null,p.name));
      if(p.category)info.appendChild(node('small',null,p.category));
      if(p.available===false)info.appendChild(node('small','ja-search-stock','Sold out'));
      else if(Number(p.price)>0)info.appendChild(node('small',null,'₱'+Number(p.price).toLocaleString('en-PH')));
      a.appendChild(info);grid.appendChild(a);
    });
    var matched=collections.filter(function(c){return matches((c.name+' '+c.words).toLowerCase(),words);});
    if(matched.length||!list.length){
      related.appendChild(node('h2',null,matched.length?'Related collections':'Browse our collections'));
      var links=node('div','ja-search-collection-links');
      (matched.length?matched:collections).forEach(function(c){
        var a=node('a',null,c.name);a.href=c.href;links.appendChild(a);
      });
      related.appendChild(links);
    }
    if(!list.length)grid.appendChild(node('p','ja-search-no-products','No matching published products yet. Try another term or explore the collections below.'));
  }
  function search(){
    var value=input.value.trim();
    var url=new URL(location.href);
    if(value)url.searchParams.set('q',value);else url.searchParams.delete('q');
    history.replaceState(null,'',url.pathname+url.search);
    render(value);
  }
  form.addEventListener('submit',function(event){event.preventDefault();search();});
  var initial=new URLSearchParams(location.search).get('q')||'';
  input.value=initial;
  count.textContent=initial?'Searching products…':'Enter a search to see available finds.';
  Promise.resolve(window.JANIKS_PRODUCTS_READY).then(function(){render(input.value.trim());}).catch(function(){render(input.value.trim());});
})();
