(function(){'use strict';
const $=id=>document.getElementById(id);
document.addEventListener('DOMContentLoaded',()=>{
  const cfg=window.JANIKS_SUPABASE_CONFIG||{};
  if(!window.supabase||!cfg.projectUrl||!cfg.publishableKey)return;
  const client=window.supabase.createClient(cfg.projectUrl,cfg.publishableKey);
  let busy=false;
  async function refresh(){
    if(busy)return;
    busy=true;
    try{
      const r=await client.auth.getUser(),user=r.data?.user;
      if(!user)return;
      const [profile,favorites]=await Promise.all([
        client.from('customer_profiles').select('display_name').eq('user_id',user.id).maybeSingle(),
        client.from('customer_wishlists').select('product_slug',{count:'exact',head:true}).eq('user_id',user.id)
      ]);
      const name=$('account-summary-name'),count=$('account-favorite-count');
      if(name)name.textContent=profile.data?.display_name||user.email||'Welcome back ♡';
      if(count)count.textContent=favorites.error?'—':favorites.count??0;
    }finally{busy=false;}
  }
  const home=$('account-home');
  if(!home)return;
  const observer=new MutationObserver(()=>{if(!home.hidden)refresh();});
  observer.observe(home,{attributes:true,attributeFilter:['hidden']});
  $('customer-profile-form')?.addEventListener('submit',()=>setTimeout(refresh,1200));
  $('customer-wishlist')?.addEventListener('click',()=>setTimeout(refresh,1200));
  client.auth.onAuthStateChange(()=>setTimeout(refresh,100));
  if(!home.hidden)refresh();
});
})();
