/* Homepage: show verified best sellers when the aggregate RPC is enabled.
   Until then show products as "Shop picks", never imply a sales ranking. */
(function(){
'use strict';
const root=document.getElementById('home-best-sellers');
if(!root)return;
const heading=document.getElementById('home-sellers-title');
const description=document.getElementById('home-sellers-description');
function card(product){
 const a=document.createElement('a');a.className='ja-seller-card';a.href='product.html?slug='+encodeURIComponent(product.slug);
 const img=document.createElement('img');img.src=product.image;img.alt=product.name;img.loading='lazy';img.decoding='async';
 const info=document.createElement('span');info.className='ja-seller-info';
 const title=document.createElement('strong');title.textContent=product.name;
 const price=document.createElement('span');price.className='ja-seller-price';price.textContent='₱'+Number(product.price).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
 const cue=document.createElement('span');cue.className='ja-seller-cue';cue.textContent='View item →';
 info.append(title,price,cue);a.append(img,info);return a;
}
async function init(){
 try{await Promise.resolve(window.JANIKS_PRODUCTS_READY);}catch(e){}
 const products=(window.JANIKS_PRODUCTS||[]).filter(p=>p&&p.published!==false&&p.available===true&&p.image&&p.slug&&Number(p.price)>0);
 if(!products.length){root.textContent='Our picks will be here soon. Explore the shop for more cute finds!';return;}
 let selection=[];
 const config=window.JANIKS_SUPABASE_CONFIG||{};
 if(window.supabase&&config.projectUrl&&config.publishableKey){
  try{
   const client=window.supabase.createClient(config.projectUrl,config.publishableKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
   const res=await client.rpc('homepage_best_sellers',{max_items:3});
   if(!res.error&&Array.isArray(res.data)){
    const byId=new Map(products.map(p=>[String(p.id),p]));
    selection=res.data.map(x=>byId.get(String(x.product_id))).filter(Boolean).slice(0,3);
   }
  }catch(error){console.warn('Best sellers currently unavailable',error);}
 }
 if(selection.length){
  heading.textContent='Our best sellers';
  description.textContent='Most-loved finds based on completed paid orders.';
 }else{
  heading.textContent='Cute finds to explore';
  description.textContent='A few lovely picks from our shop.';
  selection=products.slice().sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0)).slice(0,3);
 }
 root.replaceChildren(...selection.map(card));
}
init();
})();