import fs from 'node:fs/promises';
import vm from 'node:vm';
const base='https://janiksaniks.com/';
const staticPaths=['','shop.html','seasonal.html','fall.html','plushies.html','figurines.html','visit.html','payments.html','contact.html','reviews.html','cute-mugs.html','coquette-mugs.html','whimsy-mugs.html','statement-mugs.html','character-mugs.html','3d-mugs.html','christmas.html','halloween.html','valentines.html','spring.html','summer.html','plain-mugs.html'];
const context={window:{}};
vm.runInNewContext(await fs.readFile('supabase-config.js','utf8'),context,{timeout:1000});
const {projectUrl,publishableKey}=context.window.JANIKS_SUPABASE_CONFIG;
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(projectUrl)||!publishableKey)throw Error('Invalid public catalog configuration');
if(!publishableKey.startsWith('sb_publishable_')&&!publishableKey.startsWith('eyJ'))throw Error('Expected a public key');
const headers={apikey:publishableKey};
if(publishableKey.startsWith('eyJ')){const claims=JSON.parse(Buffer.from(publishableKey.split('.')[1],'base64url').toString());if(claims.role!=='anon')throw Error('Only anonymous keys permitted');headers.Authorization='Bearer '+publishableKey;}
const rows=[];let offset=0;
while(true){
 const url=new URL('/rest/v1/products',projectUrl);
 url.search=new URLSearchParams({select:'slug,name,price,image_url,available,stock_quantity,published',published:'eq.true',order:'slug.asc,id.asc',limit:'500',offset:String(offset)}).toString();
 const res=await fetch(url,{headers,signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('Public catalog request failed: '+res.status);
 const page=await res.json();if(!Array.isArray(page))throw Error('Invalid catalog response');
 if(!page.length)break;
 rows.push(...page);offset+=page.length;
 if(offset>50000)throw Error('Catalog exceeds sitemap capacity');
}
const eligible=p=>p.published===true&&typeof p.slug==='string'&&p.slug.trim()&&typeof p.name==='string'&&p.name.trim()&&typeof p.image_url==='string'&&p.image_url.trim()&&Number.isFinite(Number(p.price))&&Number(p.price)>0&&((p.available===true&&(p.stock_quantity==null||Number(p.stock_quantity)>0))||p.stock_quantity===0)&&!/^sample-|^demo-|^preview-/i.test(p.slug);
const urls=[...staticPaths.map(p=>base+p),...rows.filter(eligible).map(p=>base+'product.html?slug='+encodeURIComponent(p.slug))];
const unique=[...new Set(urls)];
if(unique.length>50000)throw Error('Sitemap exceeds URL limit');
const xmlEscape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+unique.map(u=>'  <url><loc>'+xmlEscape(u)+'</loc></url>').join('\n')+'\n</urlset>\n';
await fs.writeFile('sitemap.xml.tmp',xml);await fs.rename('sitemap.xml.tmp','sitemap.xml');
console.log('Generated '+unique.length+' URLs including '+(unique.length-staticPaths.length)+' eligible products.');
