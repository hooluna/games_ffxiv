'use strict';
const categories=[['all','すべて'],['jobs','ジョブ'],['dungeons','ダンジョン'],['raids','レイド'],['mechanics','ギミック'],['chat','チャット']];
const files=['jobs','dungeons','raids','mechanics','chat'];
let allEntries=[],selected='all',query='';
const expansions=[['all','すべて'],['arr','新生'],['hw','蒼天'],['sb','紅蓮'],['shb','漆黒'],['ew','暁月'],['dt','黄金']];
let selectedExpansion='all';
function renderExpansions(){const wrap=document.getElementById('expansions');if(!wrap)return;wrap.hidden=selected!=='dungeons';wrap.innerHTML=expansions.map(([key,label])=>`<button type="button" class="expansion-tab" data-expansion="${key}" aria-pressed="${selectedExpansion===key}">${label}</button>`).join('');}
document.getElementById('expansions')?.addEventListener('click',event=>{const button=event.target.closest('button[data-expansion]');if(!button)return;selectedExpansion=button.dataset.expansion;render();});

const $=id=>document.getElementById(id);
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copyIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
const normalize=s=>String(s??'').normalize('NFKC').toLocaleLowerCase().trim();
function renderTabs(){ $('categories').innerHTML=categories.map(([key,name])=>`<button type="button" class="tab" data-category="${key}" aria-pressed="${selected===key}">${name}</button>`).join(''); }
function entryCard(e){const name=categories.find(([k])=>k===e.category)?.[1]??'';const tr=[['JA',e.ja],['EN',e.en],['繁中',e.zh]].map(([lang,val])=>`<div class="term"><span class="lang">${lang}</span><span class="term-text" lang="${lang==='JA'?'ja':lang==='EN'?'en':'zh-Hant'}">${val?escapeHTML(val):'<span class="pending">名称確認中</span>'}</span>${val?`<button type="button" class="copy" data-copy="${escapeHTML(val)}" aria-label="${lang}の用語をコピー" title="コピー">${copyIcon}</button>`:''}</div>`).join('');return `<article class="entry"><div class="entry-top"><span class="entry-label">${name}${e.type?' · '+escapeHTML(e.type):''}${e.patch?' · Patch '+escapeHTML(e.patch):''}${e.level?' · Lv.'+escapeHTML(e.level):''}</span>${e.abbr?`<span class="abbr">${escapeHTML(e.abbr)}</span>`:''}</div><div class="translations">${tr}</div></article>`;}
function render(){renderTabs();renderExpansions();const list=allEntries.filter(e=>(selected==='all'||e.category===selected)&&(selected!=='dungeons'||selectedExpansion==='all'||e.expansion===selectedExpansion)&&(!query||[e.ja,e.en,e.zh,e.abbr,e.type,...(e.aliases||[])].some(x=>normalize(x).includes(query))));$('results').innerHTML=list.map(entryCard).join('');$('count').textContent=`${list.length} 件のことば`;$('empty').hidden=list.length!==0;}
let toastTimer;function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800);}
$('categories').addEventListener('click',ev=>{const btn=ev.target.closest('button[data-category]');if(!btn)return;selected=btn.dataset.category;render();});
$('search').addEventListener('input',ev=>{query=normalize(ev.target.value);render();});
$('results').addEventListener('click',async ev=>{const btn=ev.target.closest('button[data-copy]');if(!btn)return;const value=btn.dataset.copy;try{await navigator.clipboard.writeText(value);toast('コピーしました ✓');}catch{toast('コピーできませんでした。HTTPSでお試しください。');}});
document.addEventListener('keydown',ev=>{if(ev.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){ev.preventDefault();$('search').focus();}if(ev.key==='Escape'&&document.activeElement===$('search')){$('search').value='';query='';render();$('search').blur();}});
(async()=>{const response=await Promise.allSettled(files.map(async f=>{const r=await fetch(`./data/${f}.json`);if(!r.ok)throw new Error(`${f}: ${r.status}`);return await r.json();}));allEntries=response.filter(r=>r.status==='fulfilled').flatMap(r=>r.value);render();if(response.some(r=>r.status==='rejected'))toast('一部の辞書データを読み込めませんでした');})();