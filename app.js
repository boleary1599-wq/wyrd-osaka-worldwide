const categories={art:"Uncanny art",sound:"Underground sound",folklore:"Ritual & folklore"};
let view="today",cat="all",query="";
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem("wyrd-saved")||"[]"))}catch{}
const cards=document.getElementById("cards"),count=document.getElementById("results");
function el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x}
function save(id){if(saved.has(id))saved.delete(id);else saved.add(id);try{localStorage.setItem("wyrd-saved",JSON.stringify([...saved]))}catch{}render()}
function buttonSave(id){const b=el("button","bookmark",saved.has(id)?"♥":"♡");b.setAttribute("aria-label",(saved.has(id)?"Remove from saved: ":"Save: ")+events.find(x=>x.id===id).title);b.setAttribute("aria-pressed",String(saved.has(id)));b.onclick=()=>save(id);return b}
function render(){
 const labels={today:["What's on in Osaka","Listings checked for the 20 December edition."],upcoming:["Coming up in Osaka & beyond","Dates for your next excursion."],worldwide:["Worldwide online gatherings","Join live from Japan; all prominent times are JST."],saved:["Your saved discoveries","Your personal shortlist, saved in this browser."]};
 document.getElementById("listingHeading").textContent=labels[view][0];document.getElementById("listingDesc").textContent=labels[view][1];
 document.querySelectorAll(".tabs [data-view]").forEach(b=>{b.classList.toggle("active",b.dataset.view===view);b.setAttribute("aria-pressed",String(b.dataset.view===view))});
 document.querySelectorAll("[data-category]").forEach(b=>{b.classList.toggle("active",b.dataset.category===cat);b.setAttribute("aria-pressed",String(b.dataset.category===cat))});
 const list=events.filter(e=>(view==="saved"?saved.has(e.id):e.view===view)&&(cat==="all"||e.category===cat)&&[e.title,e.venue,e.desc,e.date,e.range,e.price,categories[e.category]].join(" ").toLowerCase().includes(query.toLowerCase()));
 cards.replaceChildren();count.textContent=list.length+" "+(list.length===1?"discovery":"discoveries");
 if(!list.length)cards.append(el("p","empty",view==="saved"?"Nothing saved in this view yet. Use the heart on an event to keep it.":"No matching discoveries. Try another category or search."));
 for(const e of list){
  const card=el("article","card");const photo=el("div","card-image "+e.image);photo.append(el("span","category",categories[e.category]),buttonSave(e.id));card.append(photo);
  const body=el("div","card-body");body.append(el("div","card-date",e.date),el("h3","",e.title),el("p","venue",e.venue),el("p","description",e.desc));const meta=el("div","meta");meta.append(el("span","price",e.price),el("span","",e.range));body.append(meta);const actions=el("div","card-actions");
  const link=el("a","source-link",e.view==="worldwide"?"Registration details":"Event details");link.href=e.url;link.target="_blank";link.rel="noopener";actions.append(link);
  if(e.view!=="worldwide"){const map=el("a","map-link","Map");map.href="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(e.venue+", Japan");map.target="_blank";map.rel="noopener";actions.append(map)}body.append(actions,el("div","source-note",e.source+" · Availability not checked"));card.append(body);cards.append(card)
 }
 document.getElementById("savedCount").textContent=saved.size;const f=document.getElementById("featureSave");f.textContent=saved.has("pumpkin")?"♥ Saved":"♡ Save";f.setAttribute("aria-pressed",String(saved.has("pumpkin")));
}
function setView(v,scroll){view=v;cat="all";query="";document.getElementById("search").value="";render();if(scroll)document.querySelector(".browse").scrollIntoView({behavior:"smooth",block:"start"})}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view,!b.closest(".tabs"))));
document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{cat=b.dataset.category;render()}));document.getElementById("search").addEventListener("input",e=>{query=e.target.value;render()});document.getElementById("featureSave").onclick=()=>save("pumpkin");document.getElementById("worldLink").onclick=e=>{e.preventDefault();setView("worldwide",true)};render();
