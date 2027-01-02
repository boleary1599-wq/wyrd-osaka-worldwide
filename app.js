const categories={sound:"Music",art:"Art",culture:"Culture",regular:"Regular Osaka",folklore:"Ritual & folklore",walks:"WYRD walks",theatre:"Comedy & theatre",records:"Record shops"};
const departments=[["sound","Music","Underground sound and live music"],["art","Art","Uncanny exhibitions and independent galleries"],["culture","Culture","Curious talks, markets and gatherings"],["regular","Regular Osaka","Food, festivals and popular outings"],["outer-rim","WYRD Outer Rim","Kobe & Kyoto · distinctive gigs and art"],["folklore","Ritual & folklore","Seasonal customs and strange stories"],["walks","WYRD walks","Explore the overlooked city"],["theatre","Comedy & theatre","Experimental and participatory performance"],["records","Record shops","Independent shops and crate digging"],["archive","This Time Next Year","Past discoveries by calendar month"]];
const page=new URLSearchParams(location.search).get("page")||"home";
let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem("wyrd-saved")||"[]"))}catch{}
const $=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
function jstDay(now=new Date()){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).filter(p=>p.type!=="literal").reduce((a,p)=>(a[p.type]=p.value,a),{});}
function todayISO(now=new Date()){const d=jstDay(now);return d.year+"-"+d.month+"-"+d.day}
function active(e,day){return e.permanent===true||e.end>=day}
function isOsaka(e){return !e.region||e.region==="osaka"}
function isOuterRim(e){return !e.online&&["kobe","kyoto"].includes(e.region)&&["sound","art"].includes(e.category)}
function order(a,b){return (b.priority||0)-(a.priority||0)||a.start.localeCompare(b.start)||a.id.localeCompare(b.id)}
function selectSections(day){
 const local=events.filter(e=>!e.online&&isOsaka(e)&&!e.permanent&&active(e,day)).sort(order);
 const preferred=local.find(e=>e.id===edition.featureId);
 const feature=preferred||local[0]||null;
 const secondary=local.filter(e=>e.id!==feature?.id&&e.priority>0).slice(0,4);
 const used=new Set([feature?.id,...secondary.map(e=>e.id)]);
 return {feature,secondary,online:events.filter(e=>e.online&&active(e,day)).sort((a,b)=>a.start.localeCompare(b.start)),upcoming:local.filter(e=>!used.has(e.id)).sort((a,b)=>a.start.localeCompare(b.start))};
}
function toggleSave(id){saved.has(id)?saved.delete(id):saved.add(id);try{localStorage.setItem("wyrd-saved",JSON.stringify([...saved]))}catch{}render()}
function bookmark(e,feature=false){const b=el("button",feature?"ghost":"bookmark",saved.has(e.id)?(feature?"♥ Saved":"♥"):(feature?"♡ Save":"♡"));b.setAttribute("aria-label",(saved.has(e.id)?"Remove from saved: ":"Save: ")+e.title);b.setAttribute("aria-pressed",String(saved.has(e.id)));b.onclick=()=>toggleSave(e.id);return b}
function link(href,txt,cls){const a=el("a",cls,txt);a.href=href;a.target="_blank";a.rel="noopener";return a}
function details(e){return link(e.url,e.online?"Registration details":"Event details","source-link")}
function note(e,day){return (active(e,day)?("Details checked "+(e.checked||edition.updated)+" · availability not confirmed"):"Past event · recurrence not confirmed")+" · "+e.source}
function card(e,day){
 const c=el("article","card");const photo=el("div","card-image "+e.image);photo.append(el("span","category",categories[e.category]||e.category),bookmark(e));c.append(photo);
 const b=el("div","card-body");b.append(el("div","card-date",e.date),el("h3","",e.title),el("p","venue",e.venue),el("p","description",e.desc));
 const meta=el("div","meta");meta.append(el("span","price",e.price),el("span","",e.range));b.append(meta);
 const a=el("div","card-actions");a.append(details(e));if(e.id==="enlightenment-20270106")a.append(link("https://enlightenment-immersive.jp/","Organiser","source-link"));if(!e.online)a.append(link("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(e.venue+", Japan"),"Map","map-link"));b.append(a,el("div","source-note",note(e,day)));c.append(b);return c;
}
function fill(node,items,day,empty="No verified current listings yet. Check back after the next bulletin."){node.replaceChildren();if(!items.length)node.append(el("p","empty",empty));else items.forEach(e=>node.append(card(e,day)))}
function featureCard(e,day){if(!e)return el("p","empty","No verified current Osaka event to feature. Check back after the next bulletin.");
 const box=el("article","featured");const image=el("div","feature-image "+e.image);image.append(el("span","","Atmospheric illustration"));
 const body=el("div","feature-text");body.append(el("div","overline",categories[e.category]),el("h3","",e.title),el("p","",e.desc));const meta=el("div","feature-meta");[e.date,e.venue,e.price].forEach(t=>meta.append(el("span","",t)));body.append(meta,el("p","note",note(e,day)));const a=el("div","feature-actions");a.append(link(e.url,"Event details","primary"),bookmark(e,true));body.append(a);box.append(image,body);return box;
}
function archive(node,day,q){node.replaceChildren();node.className="archive-list";const cutoff=new Date(day+"T00:00:00Z");cutoff.setUTCFullYear(cutoff.getUTCFullYear()-1);const since=cutoff.toISOString().slice(0,10);const past=events.filter(e=>!e.permanent&&e.end<day&&e.end>=since&&matches(e,q));node.append(el("p","edition-note","Events from the past twelve months, grouped by their original month. These are historical leads, not confirmed future dates."));
 const groups=new Map();past.sort((a,b)=>b.end.localeCompare(a.end)).forEach(e=>{const key=e.end.slice(0,7);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e)});
 for(const [key,items] of groups){const sec=el("section","archive-month");sec.append(el("h3","",new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(key+"-01T00:00:00Z"))));for(const e of items){const row=el("div","archive-row");row.append(el("span","",e.date),link(e.url,e.title,"source-link"),el("span","",e.venue));sec.append(row)}node.append(sec)}
 if(!past.length)node.append(el("p","empty","No matching archived events."));
}
function matches(e,q){return [e.title,e.venue,e.desc,e.date,e.range,e.price,categories[e.category]].join(" ").toLowerCase().includes(q.toLowerCase())}
function renderOuting(day){
 const groupIds=["expo-ramen-20261226","expo-tower-20261228","expo-drone-20261225"];
 const items=groupIds.map(id=>events.find(e=>e.id===id));
 const target=$(page==="home"?"homeOuting":"pageOuting");if(!target)return;
 target.replaceChildren();target.hidden=true;
 if(!["home","osaka","regular"].includes(page)||items.some(e=>!e||e.start>day||e.end<day))return;
 target.hidden=false;
 target.append(el("h2","","An afternoon and evening at Expo Park"));
 const box=el("article","card");const body=el("div","card-body");
 body.append(el("p","description","28–30 December · One park visit, three events. Suggested route: arrive around 14:00 via the central or Japanese Garden-front gate; enjoy ramen and gyoza, see the tower projections from 17:00, then walk to Momijigawa Lawn for the 19:15 drone show. Restricted paths after 17:00; leave by 21:00."));
 const steps=["14:00 · Food stalls","17:00 · Tower projection","19:15 · Drone show"];
 items.forEach((e,i)=>{const p=el("p","");p.append(el("strong","",steps[i]+" — "),link(e.url,e.title,"source-link"));body.append(p)});
 body.append(el("p","price","Per adult: ¥450 park entry once + ¥1,000 ramen + drone ticket ¥3,800 advance / ¥4,500 door; gyoza and other extras additional."),el("p","source-note","Suggested itinerary, not a package ticket. Check drone ticket availability, weather and gate restrictions with the organisers."));
 box.append(body);target.append(box);
}
function render(){
 const day=todayISO();renderOuting(day);$("editionDate").textContent=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(edition.updated+"T00:00:00Z")).toUpperCase();$("savedCount").textContent=saved.size;
 if(page==="home"){const s=selectSections(day);$("feature").replaceChildren(featureCard(s.feature,day));fill($("secondary"),s.secondary,day);fill($("online"),s.online.slice(0,3),day);fill($("upcoming"),s.upcoming.slice(0,6),day);return}
 const q=$("search").value;const label=departments.find(d=>d[0]===page)?.[1]||({online:"Online events",osaka:"All Osaka events",saved:"Saved discoveries"}[page]||"Discoveries");$("pageHeading").textContent=label;document.title=label+" · WYRD Osaka";
 if(page==="archive"){archive($("pageContent"),day,q);return}
 const list=events.filter(e=>matches(e,q)&&(page==="saved"?saved.has(e.id):active(e,day)&&(page==="online"?e.online:page==="outer-rim"?isOuterRim(e):page==="osaka"?!e.online&&isOsaka(e):isOsaka(e)&&e.category===page))).sort((a,b)=>a.start.localeCompare(b.start));
 fill($("pageContent"),list,day,page==="saved"?"Nothing saved yet. Use the heart on any event.":page==="outer-rim"?"No verified WYRD gigs or art in Kobe or Kyoto yet. Check back after the next bulletin.":undefined);
}
$("home").hidden=page!=="home";$("page").hidden=page==="home";
departments.forEach(([key,title,desc])=>{const a=el("a","department");a.href="?page="+key;a.append(el("strong","",title),el("span","",desc));$("departmentLinks").append(a)});
$("search").addEventListener("input",render);render();
// Keep open tabs current across midnight JST.
setInterval(()=>{const day=todayISO();if(day!==lastDay){lastDay=day;render()}},60000);let lastDay=todayISO();
