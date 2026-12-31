'use strict';
const IMG={};let idb=null;
function idbOpen(){const r=indexedDB.open('ygo-images',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');
 r.onsuccess=()=>{idb=r.result;const q=idb.transaction('img').objectStore('img').openCursor();q.onsuccess=()=>{const c=q.result;if(c){IMG[c.key]=c.value;c.continue()}else render()}};
 r.onerror=()=>alert('画像の保存領域を開けませんでした')}
function putImg(n,k,url){IMG[n]={...IMG[n],[k]:url};if(!idb)return;const t=idb.transaction('img','readwrite');t.objectStore('img').put(IMG[n],n);t.onerror=()=>alert('画像を保存できませんでした')}
const load=f=>new Promise((ok,ng)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=ng;i.src=u});
function cut(i,x,y,w,h,out){const c=document.createElement('canvas');c.width=out;c.height=Math.round(out*h/w);c.getContext('2d').drawImage(i,x,y,w,h,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85)}
async function slice(f){const i=await load(f),s=i.width/1290,d=S.decks[S.cur],main=parse(d.main),ex=parse(d.ex);
 const exTop=145+Math.ceil(main.length/10)*184+57,end=exTop+Math.ceil(ex.length/10)*184+112;
 if(!main.length||Math.abs(i.height/s-end)>60)return alert('枚数か画像の形が合いません。デッキを保存してから、ニューロンのデッキ画像をそのまま選んでください');
 const run=(list,top)=>list.forEach((c,k)=>putImg(key(c.n),'thumb',cut(i,(4+k%10*129)*s,(top+Math.floor(k/10)*184)*s,121*s,178*s,121)));
 run(main,145);run(ex,exTop);render();alert('カード画像を登録しました。名前と絵が合っているか確認してください')}
const thumbOf=n=>IMG[key(n)]&&(IMG[key(n)].thumb||IMG[key(n)].detail);
function paint(){const g=S.g;if(!g)return;document.querySelectorAll('#hand [data-a],#board [data-a^="z:"]').forEach(b=>{const [a,x,y]=b.dataset.a.split(':'),c=a==='z'?g.z[x]:g.hand[y];
 if(!c||c.down||!thumbOf(c.n))return;const extra=[c.def?'守':'',c.mats.length?'素材'+c.mats.length:'',c.ctr?'C'+c.ctr:''].join(' ').trim();
 b.style.position='relative';b.innerHTML=`<img src="${thumbOf(c.n)}" alt="${esc(c.n)}" style="height:100%;max-width:100%;object-fit:contain;${c.def?'transform:rotate(-90deg) scale(.7)':''}">`+(extra?`<small style="position:absolute;bottom:0;background:#000c;color:#fff;padding:0 3px">${extra}</small>`:'')})}
function detail(n){const k=key(n),m=IMG[k]||{},src=m.detail||m.thumb;
 const url='https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=ja&keyword='+encodeURIComponent(n);
 $('sheet').querySelector('h3').insertAdjacentHTML('afterend',(src?`<img src="${src}" alt="" style="display:block;margin:6px auto;width:${m.detail?'100%':'150px'}">`:'')
 +`<p><a href="${url}" target="_blank" rel="noopener" style="color:#ffe08a">公式データベースで探す</a></p><label>効果が写ったスクショを登録<input type="file" accept="image/*" class="one" data-n="${esc(k)}"></label>`)}
const menu2=menu;menu=p=>{menu2(p);const c=get(p);if(!c.token)detail(c.n)};
const show2=show;show=n=>{show2(n);detail(DB.cards[n].name)};
const home2=home;home=()=>{home2();$('sheet').querySelector('h3').insertAdjacentHTML('afterend','<label>デッキ画像から一括で画像登録<input type="file" id="dimg" accept="image/*"></label>')};
const render2=render;render=()=>{render2();paint()};
document.addEventListener('change',async e=>{const t=e.target,f=t.files&&t.files[0];if(!f)return;try{
 if(t.id==='dimg')await slice(f);
 else if(t.classList.contains('one')){const i=await load(f);putImg(t.dataset.n,'detail',cut(i,0,0,i.width,i.height,Math.min(900,i.width)));render();alert('登録しました。カードをもう一度タップすると表示されます')}}catch(x){alert('画像を読み込めませんでした')}});
idbOpen();
document.head.insertAdjacentHTML('beforeend',`<style>#sheet{max-height:92%}
.list.grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;align-items:start}
.list.grid button{position:relative;display:flex;flex-direction:column;margin:0;padding:1px;min-width:0;text-align:center}
.grid img,.grid .noimg{width:100%;aspect-ratio:121/178;object-fit:contain}
.grid span{font-size:9px;line-height:11px;height:22px;overflow:hidden;overflow-wrap:anywhere}
.grid b{position:absolute;top:0;right:0;background:#000d;color:#ffe08a;font-size:12px;padding:0 3px;border-radius:4px}
.grid [hidden]{display:none}</style>`);
pile=k=>{const a=S.g[k],m=new Map();
 a.forEach((c,i)=>{const id=k==='deck'||k==='ex'?c.n+(c.up?'（表側）':''):i;if(m.has(id))m.get(id).q++;else m.set(id,{c,i,q:1})});
 open_(`<div class="row"><b>${NAMES[k]} ${a.length}枚</b>${k==='deck'?btn('shuf','シャッフル'):''}</div>`+(k==='deck'?'<input id="q" placeholder="カード名で検索">':'')
 +'<div class="list grid">'+[...m.values()].map(({c,i,q})=>{const s=thumbOf(c.n),name=esc(c.n)+(c.up?'（表側）':'');return btn(`c:${k}:${i}`,(s?`<img src="${s}" alt="">`:'<div class="noimg"></div>')+`<span>${name}</span>`+(q>1?`<b>×${q}</b>`:''))}).join('')+'</div>')};
