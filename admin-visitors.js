(function(){
'use strict';
const $=id=>document.getElementById(id);
let client=null,busy=false,period=30;
const number=n=>Number(n||0).toLocaleString();
function showMessage(message){const el=$('visitor-trend-status');if(el)el.textContent=message;}
function render(rows){
 const host=$('visitor-trend-chart');if(!host)return;host.replaceChildren();
 if(!rows.length){showMessage('No visitor data is available for this period.');return;}
 const values=rows.map(r=>Number(r.visitors||0)),total=values.reduce((a,b)=>a+b,0),peak=Math.max(1,...values);
 const w=760,h=270,left=42,right=18,top=20,bottom=42,plotW=w-left-right,plotH=h-top-bottom;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('role','img');
 svg.setAttribute('aria-label',`Approximate unique browsers per day. ${total} visitor-days across ${rows.length} days.`);
 function el(tag,attrs,text){const node=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,v));if(text!==undefined)node.textContent=text;svg.append(node);return node;}
 for(let i=0;i<=4;i++){const y=top+plotH-(plotH*i/4);el('line',{x1:left,y1:y,x2:w-right,y2:y,stroke:'#f0dce4','stroke-width':1});el('text',{x:left-10,y:y+4,'text-anchor':'end','font-size':11,fill:'#876772'},Math.round(peak*i/4).toString());}
 const pts=values.map((v,i)=>[left+(rows.length===1?plotW/2:i*plotW/(rows.length-1)),top+plotH-(v/peak)*plotH]);
 if(pts.length>1){const area=`M ${pts[0][0]} ${top+plotH} L ${pts.map(p=>p.join(' ')).join(' L ')} L ${pts[pts.length-1][0]} ${top+plotH} Z`;el('path',{d:area,fill:'#f6c7d7',opacity:.48});el('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#b52b60','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'});}
 pts.forEach((p,i)=>{const dot=el('circle',{cx:p[0],cy:p[1],r:3.5,fill:'#b52b60',stroke:'#fff','stroke-width':2});const title=document.createElementNS(ns,'title');title.textContent=rows[i].visit_day+': '+number(values[i])+' visitors';dot.append(title);if(i===0||i===rows.length-1||i%Math.max(1,Math.ceil(rows.length/6))===0){const d=new Date(rows[i].visit_day+'T12:00:00');el('text',{x:p[0],y:h-12,'text-anchor':'middle','font-size':10,fill:'#876772'},d.toLocaleDateString(undefined,{month:'short',day:'numeric'}));}});
 host.append(svg);
 const avg=total/rows.length;const peakIndex=values.indexOf(Math.max(...values));
 $('visitor-trend-total').textContent=number(total);
 $('visitor-trend-average').textContent=avg.toFixed(1);
 $('visitor-trend-peak').textContent=number(values[peakIndex]);
 $('visitor-trend-peak-date').textContent=new Date(rows[peakIndex].visit_day+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
 showMessage('Showing '+rows.length+' days of recorded visitor activity. Counts are approximate unique browsers per Manila calendar day.');
}
async function load(){
 if(!client||busy)return;busy=true;showMessage('Loading visitor trends…');
 try{const result=await client.rpc('admin_visit_trends',{p_days:period});if(result.error)throw result.error;render(result.data||[]);}
 catch(error){showMessage('Visitor trends unavailable: '+(error.message||'Check the admin_visit_trends database migration.'));}
 finally{busy=false;}
}
document.addEventListener('DOMContentLoaded',()=>{
 const select=$('visitor-trend-period');if(select)select.addEventListener('change',()=>{period=Number(select.value)||30;load();});
 const refresh=$('visitor-trend-refresh');if(refresh)refresh.addEventListener('click',load);
 window.JaniksVisitors={init(c){client=c;load();},clear(){client=null;['visitor-trend-total','visitor-trend-average','visitor-trend-peak','visitor-trend-peak-date'].forEach(id=>{if($(id))$(id).textContent='—';});if($('visitor-trend-chart'))$('visitor-trend-chart').replaceChildren();showMessage('');}};
});
})();