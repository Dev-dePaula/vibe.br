const places=[
{id:"yoko-sushi",name:"Yoko Sushi",cat:"Restaurante",loc:"Centro · Japonês",emoji:"🍣",cls:"p1",photo:"https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80"},
{id:"forno-27",name:"Forno 27",cat:"Pizza",loc:"Redentora · Italiana",emoji:"🍕",cls:"p2",photo:"https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"},
{id:"cafe-aurora",name:"Café Aurora",cat:"Café",loc:"Vila Imperial · Café",emoji:"☕",cls:"p3",photo:"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80"},
{id:"brasa-prime",name:"Brasa Prime",cat:"Restaurante",loc:"Jardim Alto · Carnes",emoji:"🥩",cls:"p4",photo:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80"},
{id:"burger-lab",name:"Burger Lab",cat:"Hambúrguer",loc:"Centro · Burgers",emoji:"🍔",cls:"p5",photo:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80"},
{id:"doce-encontro",name:"Doce Encontro",cat:"Sobremesa",loc:"Redentora · Doces",emoji:"🍰",cls:"p6",photo:"https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=600&q=80"},
{id:"la-tavola",name:"La Tavola",cat:"Restaurante",loc:"Centro · Italiana",emoji:"🍝",cls:"p7",photo:"https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80"},
{id:"poke-house",name:"Poke House",cat:"Restaurante",loc:"Vila Imperial · Havaiana",emoji:"🥗",cls:"p8",photo:"https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"}
];
function placeById(id){return places.find(p=>p.id===id)}

const friends=[
{name:"Marina",initial:"M",color:"linear-gradient(135deg,#ffd6a5,#fcbad3)",photo:"https://i.pravatar.cc/150?img=47"},
{name:"Rafael",initial:"R",color:"linear-gradient(135deg,#a1c4fd,#c2e9fb)",photo:"https://i.pravatar.cc/150?img=12"},
{name:"Julia",initial:"J",color:"linear-gradient(135deg,#d4fc79,#96e6a1)",photo:"https://i.pravatar.cc/150?img=44"},
{name:"Pedro",initial:"P",color:"linear-gradient(135deg,#fbc2eb,#a6c1ee)",photo:"https://i.pravatar.cc/150?img=14"},
{name:"Carol",initial:"C",color:"linear-gradient(135deg,#f6d365,#fda085)",photo:"https://i.pravatar.cc/150?img=45"}
];
const feedItems=[
{friend:"Marina",action:"visitou",placeId:"la-tavola",score:9.4,time:"2h atrás"},
{friend:"Rafael",action:"quer ir em",placeId:"poke-house",time:"5h atrás"},
{friend:"Julia",action:"visitou",placeId:"forno-27",score:8.9,time:"1d atrás"},
{friend:"Pedro",action:"visitou",placeId:"doce-encontro",score:9.7,time:"1d atrás"},
{friend:"Carol",action:"quer ir em",placeId:"brasa-prime",time:"2d atrás"},
{friend:"Marina",action:"visitou",placeId:"cafe-aurora",score:7.8,time:"3d atrás"}
];
function friendByName(n){return friends.find(f=>f.name===n)}

const WANT_KEY="vibe.want", RANKING_KEY="vibe.ranking";
function loadJSON(key,fallback){
 try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback}catch(e){return fallback}
}
let want=loadJSON(WANT_KEY,[]);
let ranking=loadJSON(RANKING_KEY,{liked:[],ok:[],disliked:[]});
function saveState(){
 localStorage.setItem(WANT_KEY,JSON.stringify(want));
 localStorage.setItem(RANKING_KEY,JSON.stringify(ranking));
}

const BUCKET_RANGES={liked:[8.0,10.0],ok:[5.0,7.9],disliked:[1.0,4.9]};
function orderedRanking(){return [...ranking.liked,...ranking.ok,...ranking.disliked]}
function isBeen(id){return orderedRanking().includes(id)}
function scoreFor(id){
 for(const bucket of ["liked","ok","disliked"]){
  const idx=ranking[bucket].indexOf(id);
  if(idx===-1)continue;
  const[min,max]=BUCKET_RANGES[bucket];
  const len=ranking[bucket].length;
  const score=len<=1?max:max-(idx/(len-1))*(max-min);
  return Math.round(score*10)/10;
 }
 return null;
}

let currentCat="Todos", query="", listsTab="been", recommendedIds=new Set();

function recommendedCategory(){
 const counts={};
 ranking.liked.forEach(id=>{const c=placeById(id).cat;counts[c]=(counts[c]||0)+1});
 let best=null,bestCount=0;
 for(const c in counts){if(counts[c]>bestCount){best=c;bestCount=counts[c]}}
 return bestCount>0?best:null;
}

function placeCardHtml(p){
 const score=scoreFor(p.id);
 const already=isBeen(p.id);
 const wanted=want.includes(p.id);
 const badge=recommendedIds.has(p.id)?'<span class="rec-badge">🔥 Combina com seu gosto</span>':"";
 return `
 <article class="place" onclick="openPlaceDetail('${p.id}')">
  <div class="photo ${p.cls}"><span class="emoji-fallback">${p.emoji}</span>
   <img src="${p.photo}" alt="${p.name}" loading="lazy" onerror="this.remove()">
   <div class="card-actions">
    <button class="favorite ${wanted?"on":""}" title="Quero ir" onclick="event.stopPropagation();toggleWant('${p.id}',this)">${wanted?"♥":"♡"}</button>
    <button class="been-btn ${already?"on":""}" title="Já fui" onclick="event.stopPropagation();startBeenFlow('${p.id}')">✓</button>
   </div>
  </div>
  <div class="place-body">${badge}
  <div class="place-title">${p.name}</div><div class="meta">${p.loc}</div>
  <div class="rating"><span class="stars">★★★★★</span><span class="score">${score!==null?score.toFixed(1):"—"}</span></div></div>
 </article>`;
}

function cuisineOf(p){return p.loc.split("·").pop().trim()}
function relatedPlaces(id){
 const p=placeById(id),cuisine=cuisineOf(p);
 const matched=places.filter(o=>o.id!==id&&(o.cat===p.cat||cuisineOf(o)===cuisine));
 if(matched.length)return{items:matched.slice(0,4),title:"Lugares parecidos"};
 return{items:places.filter(o=>o.id!==id).slice(0,4),title:"Você também pode gostar"};
}
function miniPlaceHtml(p){
 const score=scoreFor(p.id);
 return `<button class="mini-place" onclick="openPlaceDetail('${p.id}')">
  <span class="mini-photo ${p.cls}"><span class="emoji-fallback">${p.emoji}</span><img src="${p.photo}" alt="${p.name}" loading="lazy" onerror="this.remove()"></span>
  <span class="mini-info"><strong>${p.name}</strong><small>${score!==null?"⭐ "+score.toFixed(1):p.loc}</small></span>
 </button>`;
}
function openPlaceDetail(id){
 const p=placeById(id),score=scoreFor(id),wanted=want.includes(id),already=isBeen(id);
 const{items,title}=relatedPlaces(id);
 const relatedHtml=items.length?`<div class="detail-related-title">${title}</div><div class="detail-related">${items.map(miniPlaceHtml).join("")}</div>`:"";
 openModal({
  title:p.name,
  large:true,
  bodyHtml:`
   <div class="detail-photo ${p.cls}"><span class="emoji-fallback">${p.emoji}</span><img src="${p.photo}" alt="${p.name}" loading="lazy" onerror="this.remove()"></div>
   <div class="detail-meta">${p.loc}${score!==null?` · ⭐ ${score.toFixed(1)}`:""}</div>
   <div class="detail-actions">
    <button class="chip ${wanted?"active":""}" data-act="want">${wanted?"♥ Na lista":"♡ Quero ir"}</button>
    <button class="chip ${already?"active":""}" data-act="been">${already?"✓ Já avaliei":"✓ Já fui"}</button>
   </div>
   ${relatedHtml}`,
  onAction:(e)=>{
   const btn=e.target.closest("[data-act]");
   if(!btn)return;
   if(btn.dataset.act==="want"){closeModal();toggleWant(id,null)}
   else{closeModal();startBeenFlow(id)}
  }
 });
}

function render(){
 const grid=document.getElementById("placeGrid");
 const favCat=recommendedCategory();
 let filtered=places.filter(p=>(currentCat==="Todos"||p.cat===currentCat)&&
   (p.name+" "+p.cat+" "+p.loc).toLowerCase().includes(query.toLowerCase()));
 recommendedIds=new Set(favCat?filtered.filter(p=>p.cat===favCat&&!isBeen(p.id)).map(p=>p.id):[]);
 if(favCat&&currentCat==="Todos"&&!query){
  filtered=[...filtered].sort((a,b)=>(recommendedIds.has(b.id)?1:0)-(recommendedIds.has(a.id)?1:0));
 }
 grid.innerHTML=filtered.map(placeCardHtml).join("");
 document.getElementById("empty").style.display=filtered.length?"none":"block";
}

function rankRowHtml(id,i){
 const p=placeById(id),score=scoreFor(id);
 return `<div class="rank" onclick="openPlaceDetail('${p.id}')"><div class="rank-num">${i+1}</div><div class="rank-img">${p.emoji}</div><div><strong>${p.name}</strong><small>${p.cat} · ⭐ ${score.toFixed(1)}</small></div></div>`;
}
function renderRankPreview(){
 const ordered=orderedRanking();
 const el=document.getElementById("rankPreview"),emptyEl=document.getElementById("rankEmpty");
 if(!ordered.length){el.innerHTML="";emptyEl.style.display="block";return}
 emptyEl.style.display="none";
 el.innerHTML=ordered.slice(0,3).map(rankRowHtml).join("");
}

function filterLists(tab,btn){
 listsTab=tab;
 document.querySelectorAll("#listsChips .chip").forEach(x=>x.classList.remove("active"));
 btn.classList.add("active");
 renderLists();
}
function renderLists(){
 const container=document.getElementById("listsContent");
 if(listsTab==="been"){
  const ordered=orderedRanking();
  container.className="rank-list-full";
  container.innerHTML=ordered.length?ordered.map(rankRowHtml).join(""):'<div class="empty" style="display:block">Você ainda não marcou nenhum lugar como visitado.</div>';
 }else{
  container.className="grid";
  container.innerHTML=want.length?want.map(id=>placeCardHtml(placeById(id))).join(""):'<div class="empty" style="display:block">Sua lista de "Quero ir" está vazia.</div>';
 }
}

function feedItemHtml(item){
 const f=friendByName(item.friend),p=placeById(item.placeId);
 const scoreHtml=item.score?`<span class="score">${item.score.toFixed(1)}</span>`:"";
 return `<div class="feed-item" onclick="openPlaceDetail('${p.id}')">
  <div class="feed-avatar" style="background:${f.color}"><span>${f.initial}</span><img src="${f.photo}" alt="${f.name}" loading="lazy" onerror="this.remove()"></div>
  <div class="feed-body"><div><strong>${f.name}</strong> ${item.action} <strong>${p.name}</strong></div><small>${p.cat} · ${item.time}</small></div>
  ${scoreHtml}
 </div>`;
}
function renderFeed(){
 document.getElementById("feedList").innerHTML=feedItems.map(feedItemHtml).join("");
}

function renderProfile(){
 document.getElementById("statBeen").textContent=orderedRanking().length;
 document.getElementById("statWant").textContent=want.length;
 document.getElementById("statFriends").textContent=friends.length;
}

function renderAll(){render();renderRankPreview();renderLists();renderFeed();renderProfile()}

function toggleWant(id,btn){
 if(want.includes(id)){want=want.filter(w=>w!==id);toast("Removido de Quero ir")}
 else{want=[...want,id];toast("Adicionado a Quero ir ❤️")}
 saveState();
 renderAll();
}

let modalState=null;
function openModal({title,bodyHtml,onAction,large}){
 modalState={onAction};
 document.getElementById("modalTitle").textContent=title;
 document.getElementById("modalBody").innerHTML=bodyHtml;
 document.querySelector(".modal").classList.toggle("modal-lg",!!large);
 document.getElementById("modalOverlay").classList.add("show");
}
function closeModal(){
 document.getElementById("modalOverlay").classList.remove("show");
 modalState=null;
}

function startBeenFlow(id){
 if(isBeen(id)){toast("Você já avaliou esse lugar 👍");return}
 const p=placeById(id);
 openModal({
  title:`Como foi em ${p.name}?`,
  bodyHtml:`<div class="modal-choices">
   <button class="modal-choice" data-bucket="liked">😍<span>Gostei</span></button>
   <button class="modal-choice" data-bucket="ok">😐<span>Ok</span></button>
   <button class="modal-choice" data-bucket="disliked">😕<span>Não gostei</span></button>
  </div>`,
  onAction:(e)=>{
   const btn=e.target.closest(".modal-choice");
   if(!btn)return;
   const bucket=btn.dataset.bucket;
   beginCompare(id,bucket,0,ranking[bucket].length-1);
  }
 });
}

function compareChoicesHtml(a,b){
 return `<div class="modal-compare">
  <button class="modal-place-choice" data-pick="new"><span class="modal-place-emoji">${a.emoji}</span><strong>${a.name}</strong><small>${a.loc}</small></button>
  <div class="modal-vs">vs</div>
  <button class="modal-place-choice" data-pick="other"><span class="modal-place-emoji">${b.emoji}</span><strong>${b.name}</strong><small>${b.loc}</small></button>
 </div>`;
}
function beginCompare(newId,bucket,lo,hi){
 const list=ranking[bucket];
 if(!list.length){insertAndFinish(newId,bucket,0);return}
 if(lo>hi){insertAndFinish(newId,bucket,lo);return}
 const mid=Math.floor((lo+hi)/2);
 const a=placeById(newId),b=placeById(list[mid]);
 openModal({
  title:"Qual foi melhor?",
  bodyHtml:compareChoicesHtml(a,b),
  onAction:(e)=>{
   const btn=e.target.closest(".modal-place-choice");
   if(!btn)return;
   if(btn.dataset.pick==="new")beginCompare(newId,bucket,lo,mid-1);
   else beginCompare(newId,bucket,mid+1,hi);
  }
 });
}
function insertAndFinish(id,bucket,pos){
 ranking[bucket].splice(pos,0,id);
 want=want.filter(w=>w!==id);
 saveState();
 closeModal();
 renderAll();
 toast(`Adicionado ao ranking! Nota: ${scoreFor(id).toFixed(1)}`);
}

function filterCat(cat,btn){
 currentCat=cat;
 document.querySelectorAll("#home .chips .chip").forEach(x=>x.classList.remove("active"));
 btn.classList.add("active");
 render();
}
function doSearch(){
 query=document.getElementById("searchInput").value.trim();
 render();
 toast(query?`Buscando por "${query}"`:"Mostrando todos os lugares");
}

const SECTIONS=["home","feedSection","listsSection","mapSection","profileSection"];
function showSection(key){
 SECTIONS.forEach(id=>{document.getElementById(id).style.display=id===key?"block":"none"});
 document.querySelectorAll("[data-section]").forEach(btn=>btn.classList.toggle("active",btn.dataset.section===key));
 window.scrollTo({top:0,behavior:"smooth"});
}

let toastTimer;
function toast(msg){
 const t=document.getElementById("toast");
 t.textContent=msg;
 t.classList.add("show");
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>t.classList.remove("show"),2200);
}

document.getElementById("searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch()});
document.getElementById("modalBody").addEventListener("click",e=>{if(modalState&&modalState.onAction)modalState.onAction(e)});
document.getElementById("modalOverlay").addEventListener("click",e=>{if(e.target.id==="modalOverlay")closeModal()});

renderAll();
