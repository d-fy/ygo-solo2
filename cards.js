'use strict';
const CK='ygo-cards-v1';
let DB={cards:{},limits:[]};
try{DB=JSON.parse(localStorage.getItem(CK))||DB}catch(e){}
const F=[['name','カード名'],['kind','種類'],['attr','属性'],['race','種族'],['level','レベル'],['rank','ランク'],['link','リンク（数値・マーカー）'],['atk','攻撃力'],['def','守備力'],['scale','Pスケール'],['summon','召喚条件'],['text','効果テキスト'],['release','発売日'],['source','情報源（URLなど）'],['checked','最終確認日時']];
const key=n=>String(n).normalize('NFKC').trim();
const today=()=>new Date().toLocaleDateString('sv');
const now=()=>new Date().toLocaleString('sv').slice(0,16);
const cbtn=(a,t)=>`<button data-c="${a}">${t}</button>`;
const csave=()=>{try{localStorage.setItem(CK,JSON.stringify(DB))}catch(e){alert('カード情報を保存できませんでした')}};
const sale=c=>!c.release?'発売状況：未確認':c.release>today()?'発売前':'発売済み';
function age(d){const t=Date.parse(String(d||'').slice(0,10));if(!t)return'確認日：未確認';const n=Math.floor((Date.parse(today())-t)/864e5);return`${n}日前に確認`+(n>30?'（要再確認）':'')}
const current=()=>DB.limits.filter(l=>l.date<=today()).sort((a,b)=>b.date.localeCompare(a.date))[0];
function limit(n){const l=current();if(!l)return'リミット：未確認';const v=l.list[key(n)];return`リミット（${esc(l.date)}適用の登録分）：`+(v===undefined?'指定の登録なし':['禁止','制限','準制限'][v])}
function info(n){const c=DB.cards[key(n)];if(!c)return`<p>カード情報：未確認（未登録）</p><p>${limit(n)}</p>`;
 return F.slice(1).map(([k,l])=>`<p><small>${l}</small><br>${c[k]?esc(c[k]).replace(/\n/g,'<br>'):'未確認'}</p>`).join('')+`<p>${sale(c)}／${age(c.checked)}<br>${limit(n)}</p>`+(c.prev?`<p><small>変更前のテキスト</small><br>${esc(c.prev)}</p>`:'')}
function check(){const d=S.decks[S.cur],m={};[...parse(d.main),...parse(d.ex)].forEach(c=>m[key(c.n)]=(m[key(c.n)]||0)+1);const l=current();
 const w=Object.entries(m).flatMap(([n,q])=>{const a=[],v=l&&l.list[n],max=v===undefined?3:v,c=DB.cards[n];if(q>max)a.push(`${n}：${q}枚（上限${max}）`);if(c&&c.release>today())a.push(`${n}：発売前`);return a});
 return`<p>${l?`${esc(l.date)}適用の登録分で確認（${age(l.checked)}）`:'リミットレギュレーション：未確認'}</p>`+w.map(x=>`<p>⚠ ${esc(x)}</p>`).join('')}
function home(){const names=Object.keys(DB.cards).sort();open_(`<h3>カード情報 ${names.length}件</h3><div class="row">${cbtn('edit','新規登録')}${cbtn('limit','リミット登録')}${cbtn('export','書き出し')}</div>
 JSON読み込み<input type="file" id="imp" accept=".json,application/json"><h4>${esc(S.cur)}の確認</h4>${check()}<input id="cq" placeholder="カード名で検索">
 <div class="list">${names.map(n=>`<button data-c="show" data-n="${esc(n)}">${esc(DB.cards[n].name)}</button>`).join('')}</div>`)}
function show(n){const c=DB.cards[n];open_(`<h3>${esc(c.name)}</h3><div class="row"><button data-c="add" data-n="${esc(n)}" data-to="main">メインに追加</button><button data-c="add" data-n="${esc(n)}" data-to="ex">EXに追加</button><button data-c="edit" data-n="${esc(n)}">更新</button>${cbtn('home','一覧へ')}</div>${info(n)}`)}
function form(n){const c=DB.cards[n]||{checked:now()};open_('<h3>カード情報の登録・更新</h3><p><small>分からない項目は空欄のまま（未確認と表示）</small></p>'+F.map(([k,l])=>k==='text'||k==='summon'?`${l}<textarea id="f_${k}" rows="4">${esc(c[k]||'')}</textarea>`:`${l}<input id="f_${k}" ${k==='release'?'type="date"':''} value="${esc(k==='checked'?now():c[k]||'')}">`).join('')+cbtn('put','保存'))}
function put(r){const c={};F.forEach(([k])=>c[k]=String(r[k]??'').trim());const n=key(c.name),old=DB.cards[n];if(!n)return false;
 if(old){if(c.checked<old.checked)return false;c.prev=old.text&&old.text!==c.text?old.text:old.prev}DB.cards[n]=c;return true}
function limitForm(){open_(`<h3>リミットレギュレーション登録</h3>適用日<input type="date" id="ld">情報源<input id="ls">確認日<input type="date" id="lc" value="${today()}">`+['禁止','制限','準制限'].map((t,i)=>`${t}（1行に1枚）<textarea id="l${i}" rows="4"></textarea>`).join('')+cbtn('lput','保存')+DB.limits.map(l=>`<p>${esc(l.date)}適用／${esc(l.source||'情報源未確認')}／${age(l.checked)}</p>`).join(''))}
function putLimit(l){DB.limits=DB.limits.filter(x=>x.date!==l.date).concat(l)}
function download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({cards:Object.values(DB.cards),limits:DB.limits},null,1)],{type:'application/json'}));a.download=`ygo-cards-${today()}.json`;a.click()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const a=b.dataset.c,n=b.dataset.n;
 if(a==='home')home();else if(a==='show')show(n);else if(a==='edit')form(n);else if(a==='limit')limitForm();else if(a==='export')download();
 else if(a==='put'){const r={};F.forEach(([k])=>r[k]=$('f_'+k).value);if(put(r)){csave();show(key(r.name))}else alert('カード名が空か、登録済みより確認日時が古い内容です')}
 else if(a==='add'){const d=S.decks[S.cur],t=b.dataset.to,name=DB.cards[n].name,lines=d[t].split('\n').filter(x=>x.trim());
  const i=lines.findIndex(x=>{const c=parse(x)[0];return c&&key(c.n)===n}),q=i<0?0:parse(lines[i]).length;
  if(i<0)lines.push(name+' 1');else lines[i]=name+' '+(q+1);d[t]=lines.join('\n');save();alert(`${name}：${q+1}枚になりました`)}
 else if(a==='lput'){const date=$('ld').value;if(!date)return alert('適用日を入力してください');const list={};[0,1,2].forEach(i=>$('l'+i).value.split('\n').forEach(x=>{if(x.trim())list[key(x)]=i}));putLimit({date,source:$('ls').value,checked:$('lc').value,list});csave();home()}});
document.addEventListener('change',async e=>{if(e.target.id!=='imp'||!e.target.files[0])return;try{const j=JSON.parse(await e.target.files[0].text());let ok=0,ng=0;(j.cards||[]).forEach(r=>put(r)?ok++:ng++);(j.limits||[]).forEach(l=>{if(l.date&&l.list)putLimit(l)});csave();home();alert(`読み込み ${ok}件／見送り ${ng}件`)}catch(x){alert('JSONを読み込めませんでした')}});
document.addEventListener('input',e=>{if(e.target.id==='cq')document.querySelectorAll('[data-c="show"]').forEach(b=>b.hidden=!key(b.textContent).includes(key(e.target.value)))});
const baseMenu=menu;menu=p=>{baseMenu(p);const c=get(p);if(!c.token)$('sheet').insertAdjacentHTML('beforeend','<h4>カード情報</h4>'+info(c.n))};
const baseRender=render;render=()=>{baseRender();$('top').insertAdjacentHTML('beforeend',cbtn('home','カード情報'))};
render();
