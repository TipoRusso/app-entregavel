
const state={items:[],filtered:[],shownGroups:8,view:'all',favorites:new Set(JSON.parse(localStorage.getItem('mp_favorites')||'[]')),recent:JSON.parse(localStorage.getItem('mp_recent')||'[]')};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const fmt=n=>new Intl.NumberFormat('pt-PT').format(n);
const icon=t=>({pdf:'PDF',cdr:'CDR',mp4:'VÍDEO',png:'IMG',jpg:'IMG',jpeg:'IMG'}[t]||String(t||'').toUpperCase());

async function boot(){
  const r=await fetch('catalog.json'); state.items=await r.json();
  fillFilters(); updateStats(); bind(); apply();
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
}
function fillFilters(){
  const add=(sel,vals)=>vals.filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt')).forEach(v=>sel.insertAdjacentHTML('beforeend',`<option>${esc(v)}</option>`));
  add($('#audienceFilter'),[...new Set(state.items.map(x=>x.audience))]);
  add($('#categoryFilter'),[...new Set(state.items.map(x=>x.category))]);
  add($('#subnicheFilter'),[...new Set(state.items.map(x=>x.subniche))]);
  add($('#sizeFilter'),[...new Set(state.items.flatMap(x=>x.sizes))]);
}
function updateStats(){
  $('#statItems').textContent=fmt(state.items.length);
  $('#statFiles').textContent=fmt(state.items.reduce((n,x)=>n+x.files.length,0));
  $('#statCats').textContent=fmt(new Set(state.items.map(x=>x.subniche)).size);
  $('#favCount').textContent=state.favorites.size;
}
function bind(){
  ['searchInput','audienceFilter','categoryFilter','subnicheFilter','sizeFilter','sortFilter'].forEach(id=>$('#'+id).addEventListener('input',()=>{state.shownGroups=8;apply()}));
  $$('.quick button').forEach(b=>b.onclick=()=>setView(b.dataset.view));
  $$('[data-mobile-view]').forEach(b=>b.onclick=()=>setView(b.dataset.mobileView));
  $('#clearBtn').onclick=()=>{['searchInput','audienceFilter','categoryFilter','subnicheFilter','sizeFilter'].forEach(id=>$('#'+id).value='');setView('all')};
  $('#loadMore').onclick=()=>{state.shownGroups+=8;render()};
  $('#closeDialog').onclick=()=>$('#detailDialog').close();
  $('#themeBtn').onclick=()=>{document.documentElement.classList.toggle('dark');localStorage.setItem('mp_theme',document.documentElement.classList.contains('dark')?'dark':'light')};
  if(localStorage.getItem('mp_theme')==='dark')document.documentElement.classList.add('dark');
}
function setView(v){
  state.view=v;state.shownGroups=8;
  $$('.quick button').forEach(b=>b.classList.toggle('active',b.dataset.view===v));
  $$('[data-mobile-view]').forEach(b=>b.classList.toggle('active',b.dataset.mobileView===v));
  apply();
}
function apply(){
  const q=$('#searchInput').value.trim().toLocaleLowerCase('pt');
  const a=$('#audienceFilter').value,c=$('#categoryFilter').value,n=$('#subnicheFilter').value,s=$('#sizeFilter').value,sort=$('#sortFilter').value;
  let arr=state.items.filter(x=>{
    const hay=[x.title,x.audience,x.category,x.subniche,x.folder,...x.sizes,...x.tags].join(' ').toLocaleLowerCase('pt');
    return (!q||hay.includes(q))&&(!a||x.audience===a)&&(!c||x.category===c)&&(!n||x.subniche===n)&&(!s||x.sizes.includes(s));
  });
  if(state.view==='favorites')arr=arr.filter(x=>state.favorites.has(x.id));
  if(state.view==='recent')arr=arr.filter(x=>state.recent.includes(x.id));
  if(state.view==='video')arr=arr.filter(x=>x.subniche==='Videoaulas'||x.files.some(f=>f.type==='mp4'));
  if(sort==='files')arr.sort((x,y)=>y.files.length-x.files.length);
  else if(sort==='recent')arr.sort((x,y)=>state.recent.indexOf(x.id)-state.recent.indexOf(y.id));
  else arr.sort((x,y)=>x.title.localeCompare(y.title,'pt'));
  state.filtered=arr;
  const titles={all:'Biblioteca por tipo de peça',favorites:'Os seus favoritos',recent:'Consultados recentemente',video:'Videoaulas'};
  $('#resultTitle').textContent=titles[state.view];
  $('#resultCount').textContent=`${fmt(arr.length)} coleção${arr.length===1?'':'ões'} organizada${arr.length===1?'':'s'}`;
  render();
}
function grouped(){
  const m=new Map();
  state.filtered.forEach(x=>{
    const key=x.subniche||x.category||'Outros';
    if(!m.has(key))m.set(key,[]);
    m.get(key).push(x);
  });
  return [...m.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt'));
}
function render(){
  const grid=$('#grid'); grid.innerHTML='';
  const groups=grouped();
  groups.slice(0,state.shownGroups).forEach(([name,items])=>{
    const image=items[0]?.moduleImage||items[0]?.cover||'';
    grid.insertAdjacentHTML('beforeend',`
      <section class="subnicheSection">
        <header class="subnicheHead">
          <div class="subnicheImage" style="background-image:url('${esc(image)}')"></div>
          <div><span>${fmt(items.reduce((n,x)=>n+x.files.length,0))} ficheiros</span><h3>${esc(name)}</h3><p>${fmt(items.length)} coleções reunidas neste módulo</p></div>
        </header>
        <div class="subgrid">${items.slice(0,12).map(card).join('')}</div>
        ${items.length>12?`<button class="showSub" data-sub="${esc(name)}">Ver todas as ${fmt(items.length)} coleções</button>`:''}
      </section>`);
  });
  grid.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openItem(b.dataset.open));
  grid.querySelectorAll('[data-fav]').forEach(b=>b.onclick=e=>{e.stopPropagation();toggleFav(b.dataset.fav)});
  grid.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{$('#subnicheFilter').value=b.dataset.sub;state.shownGroups=8;apply();window.scrollTo({top:document.querySelector('.searchPanel').offsetTop-20,behavior:'smooth'})});
  $('#empty').hidden=state.filtered.length>0;
  $('#loadMore').hidden=state.shownGroups>=groups.length;
}
function card(x){
  return `<article class="card">
    <div class="cover" style="background-image:url('${esc(x.cover||x.moduleImage)}')"></div>
    <div class="cardBody">
      <div class="meta">${esc(x.audience)} · ${esc(x.subniche)}</div>
      <h3>${esc(x.title)}</h3>
      <div class="sub"><span>${x.files.length} ficheiro${x.files.length===1?'':'s'}</span><span>${x.sizes.length?esc(x.sizes.slice(0,5).join(', ')):'Vários tamanhos'}</span></div>
      <div class="cardActions">
        <button class="openBtn" data-open="${x.id}">Ver molde</button>
        <button class="favBtn ${state.favorites.has(x.id)?'on':''}" data-fav="${x.id}" aria-label="Favorito">${state.favorites.has(x.id)?'♥':'♡'}</button>
      </div>
    </div>
  </article>`;
}
function toggleFav(id){
  state.favorites.has(id)?state.favorites.delete(id):state.favorites.add(id);
  localStorage.setItem('mp_favorites',JSON.stringify([...state.favorites]));updateStats();apply();
}
function openItem(id){
  const x=state.items.find(i=>i.id===id);if(!x)return;
  state.recent=[id,...state.recent.filter(v=>v!==id)].slice(0,30);
  localStorage.setItem('mp_recent',JSON.stringify(state.recent));
  $('#detailContent').innerHTML=`<div class="detailHero" style="background-image:url('${esc(x.cover||x.moduleImage)}')"></div><div class="detailBody">
    <div class="meta">${esc(x.audience)} · ${esc(x.subniche)}</div>
    <h2>${esc(x.title)}</h2>
    <div class="detailMeta">${x.files.length} ficheiro${x.files.length===1?'':'s'} nesta coleção</div>
    <div class="chips">${x.sizes.length?x.sizes.map(s=>`<span class="chip">${esc(s)}</span>`).join(''):'<span class="chip">Tamanhos conforme o ficheiro</span>'}</div>
    <button class="openBtn" onclick="window.toggleDetailFav('${x.id}')">${state.favorites.has(x.id)?'Remover dos favoritos':'Adicionar aos favoritos'}</button>
    <div class="notice">As imagens já estão organizadas. Para abrir ou descarregar cada PDF, o respetivo ficheiro precisa de uma URL pública no Drive ou noutro alojamento.</div>
    <div class="fileList">${x.files.map(f=>`<div class="file"><div><strong>${esc(f.name)}</strong><small>${icon(f.type)} · ${f.size?formatBytes(f.size):'tamanho não indicado'}</small></div>${f.url?`<a href="${esc(f.url)}" target="_blank" rel="noopener">Abrir</a>`:'<span class="linkPending">Link por associar</span>'}</div>`).join('')}</div>
  </div>`;
  $('#detailDialog').showModal();
}
window.toggleDetailFav=id=>{toggleFav(id);openItem(id)};
function formatBytes(n){if(!n)return'';const u=['B','KB','MB','GB'];let i=0;while(n>=1024&&i<u.length-1){n/=1024;i++}return `${n.toFixed(i?1:0)} ${u[i]}`}
boot().catch(err=>{console.error(err);$('#resultCount').textContent='Não foi possível carregar o catálogo.'});
