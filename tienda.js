/* ALX Racing Parts: cuentas de cliente, reseñas, vistos recientemente y efectos */
(function(){
"use strict";
const A=window.ALX;if(!A)return;
const C=window.ALX_CONFIG||{};const {$,esc,toast}=A;
const sb=(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase)?window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY):null;
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const AU=window.ALXauth={user:null,token:null};
const isAdmin=()=>AU.user&&C.ADMIN_EMAIL&&AU.user.email&&AU.user.email.toLowerCase()===C.ADMIN_EMAIL.toLowerCase();
const fdate=d=>new Date(d).toLocaleDateString("es-DO",{day:"numeric",month:"short",year:"numeric"});
const pid=p=>p[8]||[p[0],p[2],p[3]].join("|");
const pIndex=id=>A.P.findIndex(p=>pid(p)===id);

/* ---------- estrellas y reseñas ---------- */
let R={};
const starsH=(v,cls)=>{const f=Math.round(v*2)/2;return `<span class="stx${cls?" "+cls:""}" role="img" aria-label="${v.toFixed(1)} de 5 estrellas">${[1,2,3,4,5].map(k=>`<i class="${f>=k?"f":f>=k-.5?"h":""}"></i>`).join("")}</span>`};
const avgOf=L=>L.reduce((a,r)=>a+r.estrellas,0)/L.length;
window.ALXstars=p=>{const L=R[pid(p)];if(!L||!L.length)return "";return `<span class="pst">${starsH(avgOf(L))}<em>(${L.length})</em></span>`};
async function loadR(){if(!sb)return;
  const {data,error}=await sb.from("resenas").select("producto,nombre,estrellas,texto,creado,aprobado").eq("aprobado",true).order("creado",{ascending:false}).limit(2000);
  if(error)return;R={};(data||[]).forEach(r=>(R[r.producto]=R[r.producto]||[]).push(r));A.render();A.drawNov();
  const m=/^#producto-(\d+)$/.exec(location.hash);if(m&&A.P[+m[1]])window.ALXrev(A.P[+m[1]],+m[1]);}
let curP=null;
window.ALXrev=(p,i)=>{curP={p,i};const box=$("ppRev");if(!box)return;const id=pid(p),L=R[id]||[];
  const nm=AU.user?((AU.user.user_metadata||{}).nombre||AU.user.email.split("@")[0]):"";
  box.innerHTML=`<div class="rvh"><h2>Opiniones de clientes</h2>${L.length?`<div class="rvsum"><b>${avgOf(L).toFixed(1)}</b>${starsH(avgOf(L),"lg")}<span>${L.length} ${L.length===1?"opinión":"opiniones"}</span></div>`:""}</div>
  ${L.length?`<div class="rvl">${L.slice(0,30).map(r=>`<article class="rvi">${starsH(r.estrellas)}<div><b>${esc(r.nombre)}</b><time>${fdate(r.creado)}</time></div><p>${esc(r.texto)}</p></article>`).join("")}</div>`:`<p class="rv0">Todavía no hay opiniones de esta pieza. ¿Ya la tienes? Cuéntanos qué tal.</p>`}
  ${!sb?"":AU.user?`<form class="rvf" id="rvf"><h3>Escribe tu opinión</h3><div class="rvst" role="radiogroup" aria-label="Calificación">${[1,2,3,4,5].map(k=>`<button type="button" role="radio" aria-checked="false" data-st="${k}" aria-label="${k} ${k===1?"estrella":"estrellas"}"><i></i></button>`).join("")}</div>
    <label>Tu nombre<input id="rvN" maxlength="60" value="${esc(nm)}" required></label>
    <label>Tu opinión<textarea id="rvT" maxlength="800" required placeholder="¿Cómo quedó? ¿Calidad, ajuste, entrega?"></textarea></label>
    <div id="rvMsg"></div><button class="btn r" type="submit">Publicar opinión</button><small>Las opiniones se publican después de revisarlas.</small></form>`
    :`<p class="rvlog">Para dejar tu opinión, <button type="button" class="lnk" data-acct>entra o crea tu cuenta</button>.</p>`}`;
  const f=$("rvf");if(!f)return;let st=0;
  const paint=n=>f.querySelectorAll("[data-st]").forEach(b=>{const on=+b.dataset.st<=n;b.classList.toggle("on",on);b.setAttribute("aria-checked",String(+b.dataset.st===st))});
  f.querySelectorAll("[data-st]").forEach(b=>{b.addEventListener("click",()=>{st=+b.dataset.st;paint(st)});b.addEventListener("mouseenter",()=>paint(+b.dataset.st));b.addEventListener("mouseleave",()=>paint(st))});
  f.addEventListener("submit",async e=>{e.preventDefault();const m=t=>$("rvMsg").innerHTML=t;
    const n=$("rvN").value.trim(),t=$("rvT").value.trim();
    if(!st){m(`<div class="msg e">Elige de 1 a 5 estrellas.</div>`);return}
    if(n.length<2||t.length<3){m(`<div class="msg e">Escribe tu nombre y tu opinión.</div>`);return}
    const b=f.querySelector("button[type=submit]");b.disabled=true;
    const {error}=await sb.from("resenas").insert({producto:id,nombre:n,estrellas:st,texto:t});b.disabled=false;
    if(error){m(`<div class="msg e">No se pudo enviar. Intenta de nuevo.</div>`);return}
    f.outerHTML=`<div class="msg k">¡Gracias! Tu opinión se publicará cuando la revisemos.</div>`});
};

/* ---------- cuenta de cliente ---------- */
const am=document.createElement("div");am.className="am";am.id="am";am.hidden=true;
am.innerHTML=`<div class="qbk" data-amx></div><div class="amb" role="dialog" aria-modal="true" aria-labelledby="amt"><button class="qx" type="button" data-amx aria-label="Cerrar">×</button><div id="amc"></div></div>`;
document.body.appendChild(am);
let amLast=null,amMode="in";
const openAM=m=>{amLast=document.activeElement;if(m)amMode=m;drawAM();am.hidden=false;document.body.style.overflow="hidden";const f=am.querySelector("input,button.amtab");f&&f.focus()};
const closeAM=()=>{am.hidden=true;if($("pp").hidden&&$("qd").hidden)document.body.style.overflow="";else if(!$("pp").hidden)document.body.style.overflow="hidden";amLast&&amLast.focus&&amLast.focus()};
am.addEventListener("click",e=>{if(e.target.closest("[data-amx]"))closeAM()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!am.hidden){e.stopImmediatePropagation();closeAM()}},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-acct]");if(b){e.preventDefault();openAM(AU.user?"me":"in")}});
$("acct").addEventListener("click",()=>openAM(AU.user?"me":"in"));
const msgAM=(t,ok)=>{const el=$("amMsg");if(el)el.innerHTML=t?`<div class="msg ${ok?"k":"e"}">${esc(t)}</div>`:""};
const ESTADO={nuevo:"Recibido",confirmado:"Confirmado",pagado:"Pagado",listo:"Listo para entregar",entregado:"Entregado",cancelado:"Cancelado"};
function drawAM(){const c=$("amc");
  if(!sb){c.innerHTML=`<h2 id="amt">Mi cuenta</h2><p class="amp">Las cuentas de cliente estarán disponibles muy pronto.</p>`;return}
  if(amMode==="reset"){c.innerHTML=`<h2 id="amt">Nueva contraseña</h2><form id="amF"><label>Nueva contraseña<input type="password" id="amP" minlength="8" required autocomplete="new-password"></label><div id="amMsg"></div><button class="btn r" type="submit">Guardar contraseña</button></form>`;
    $("amF").onsubmit=async e=>{e.preventDefault();const {error}=await sb.auth.updateUser({password:$("amP").value});if(error)msgAM("No se pudo cambiar: usa al menos 8 caracteres.");else{toast("Contraseña actualizada ✓");amMode="me";drawAM()}};return}
  if(AU.user&&amMode!=="in"&&amMode!=="up"){const m=AU.user.user_metadata||{};
    c.innerHTML=`<h2 id="amt">Hola${m.nombre?", "+esc(m.nombre.split(" ")[0]):""}</h2><p class="amp">${esc(AU.user.email)}</p>
    ${isAdmin()?`<a class="btn r" href="admin.html">Ir al panel de productos y pedidos</a>`:""}
    <h3>Mis pedidos</h3><div id="amOrd" class="amord"><p class="amp">Cargando...</p></div>
    <details class="amd"><summary>Mis datos</summary><form id="amF"><label>Nombre<input id="amN" maxlength="120" value="${esc(m.nombre||"")}"></label><label>Teléfono o WhatsApp<input id="amT" type="tel" maxlength="30" value="${esc(m.telefono||"")}"></label><div id="amMsg"></div><button class="btn o" type="submit">Guardar datos</button></form></details>
    <button class="lnk" id="amOut" type="button">Cerrar sesión</button>`;
    $("amOut").onclick=async()=>{await sb.auth.signOut();toast("Sesión cerrada");closeAM()};
    $("amF").onsubmit=async e=>{e.preventDefault();const {error}=await sb.auth.updateUser({data:{nombre:$("amN").value.trim(),telefono:$("amT").value.trim()}});msgAM(error?"No se pudo guardar.":"Datos guardados ✓",!error)};
    sb.from("pedidos").select("codigo,creado,estado,total,items,entrega").eq("user_id",AU.user.id).order("creado",{ascending:false}).limit(30).then(({data,error})=>{const o=$("amOrd");if(!o)return;
      if(error){o.innerHTML=`<p class="amp">No se pudieron cargar tus pedidos.</p>`;return}
      o.innerHTML=data&&data.length?data.map(d=>`<div class="ordi"><div><b>${esc(d.codigo)}</b><small>${fdate(d.creado)} · ${d.items.length} ${d.items.length===1?"pieza":"piezas"}</small></div><span class="est e-${esc(d.estado)}">${esc(ESTADO[d.estado]||d.estado)}</span><b class="ordt">${d.total?A.money(d.total):"Por confirmar"}</b></div>`).join(""):`<p class="amp">Todavía no tienes pedidos. Cuando hagas uno desde el carrito aparecerá aquí.</p>`});
    return}
  const up=amMode==="up";
  c.innerHTML=`<h2 id="amt">${up?"Crea tu cuenta":"Entra a tu cuenta"}</h2>
  <div class="amtabs" role="tablist"><button type="button" role="tab" class="amtab" aria-selected="${!up}" data-m="in">Entrar</button><button type="button" role="tab" class="amtab" aria-selected="${up}" data-m="up">Crear cuenta</button></div>
  <p class="amp">${up?"Guarda tus datos, sigue tus pedidos y deja tus opiniones.":"Mira tus pedidos y compra más rápido."}</p>
  <form id="amF" novalidate>${up?`<label>Nombre completo<input id="amN" maxlength="120" autocomplete="name" required></label><label>Teléfono o WhatsApp<input id="amT" type="tel" maxlength="30" autocomplete="tel"></label>`:""}
  <label>Correo<input id="amE" type="email" autocomplete="${up?"email":"username"}" required></label>
  <label>Contraseña<input id="amP" type="password" minlength="8" autocomplete="${up?"new-password":"current-password"}" required>${up?`<small>Mínimo 8 caracteres.</small>`:""}</label>
  <div id="amMsg"></div><button class="btn r" type="submit">${up?"Crear cuenta":"Entrar"}</button>
  ${up?"":`<button class="lnk" id="amFg" type="button">Olvidé mi contraseña</button>`}</form>`;
  c.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{amMode=b.dataset.m;drawAM();const t=c.querySelector(`[data-m="${amMode}"]`);t&&t.focus()});
  const fg=$("amFg");if(fg)fg.onclick=async()=>{const em=$("amE").value.trim();if(!em){msgAM("Escribe tu correo arriba y vuelve a tocar “Olvidé mi contraseña”.");$("amE").focus();return}
    const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.href.split("#")[0]});msgAM(error?"No se pudo enviar el correo. Intenta más tarde.":"Si el correo tiene cuenta, te llegará un enlace para cambiar la contraseña.",!error)};
  $("amF").onsubmit=async e=>{e.preventDefault();const em=$("amE").value.trim(),pw=$("amP").value;const b=$("amF").querySelector("button[type=submit]");
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){msgAM("Escribe un correo válido.");return}
    if(pw.length<(up?8:1)){msgAM(up?"La contraseña debe tener al menos 8 caracteres.":"Escribe tu contraseña.");return}
    b.disabled=true;
    if(up){const nm=$("amN").value.trim();if(nm.length<2){b.disabled=false;msgAM("Escribe tu nombre.");return}
      const {data,error}=await sb.auth.signUp({email:em,password:pw,options:{data:{nombre:nm,telefono:$("amT").value.trim()},emailRedirectTo:location.href.split("#")[0]}});b.disabled=false;
      if(error){msgAM(/registered|already/i.test(error.message)?"Ese correo ya tiene cuenta. Toca “Entrar”.":"No se pudo crear la cuenta. Revisa los datos e intenta de nuevo.");return}
      if(data.session){toast("¡Bienvenido a ALX! ✓");amMode="me";drawAM()}else msgAM("Te enviamos un correo para activar tu cuenta. Ábrelo y luego entra aquí.",true);return}
    const {error}=await sb.auth.signInWithPassword({email:em,password:pw});b.disabled=false;
    if(error){msgAM(/confirm/i.test(error.message)?"Primero confirma tu correo con el enlace que te enviamos.":"Correo o contraseña incorrectos.");return}
    toast("Sesión iniciada ✓");amMode="me";drawAM()};
}
function setUser(s){AU.user=s&&s.user||null;AU.token=s&&s.access_token||null;
  const m=AU.user&&AU.user.user_metadata||{};$("acctT").textContent=AU.user?(m.nombre?m.nombre.split(" ")[0]:"Mi cuenta"):"Entrar";
  $("acct").classList.toggle("in",!!AU.user);
  if(curP&&!$("pp").hidden)window.ALXrev(curP.p,curP.i)}
if(sb){sb.auth.getSession().then(({data})=>setUser(data.session));
  sb.auth.onAuthStateChange((ev,s)=>{setUser(s);if(ev==="PASSWORD_RECOVERY")openAM("reset")});
  loadR()}

/* ---------- vistos recientemente ---------- */
const sec=document.createElement("section");sec.className="band seen";sec.id="vistos";sec.hidden=true;sec.style.paddingTop="0";
sec.innerHTML=`<div class="wrap"><div class="sh"><div><h2>Vistos recientemente</h2><p>Retoma donde lo dejaste.</p></div><button class="lnk" type="button" id="seenClr">Borrar historial</button></div><div class="nov" id="seenL"></div></div>`;
const cat=$("catalogo");cat&&cat.parentNode.insertBefore(sec,cat);
const seenKeys=()=>{const v=A.store.get("alx_seen",[]);return Array.isArray(v)?v:[]};
function drawSeen(){const L=seenKeys().map(k=>pIndex(k)).filter(i=>i>=0).slice(0,10);sec.hidden=L.length<2;$("seenL").innerHTML=L.map(i=>A.card(A.P[i],i)).join("")}
window.ALXseen=i=>{const p=A.P[i];if(!p)return;const k=pid(p);A.store.set("alx_seen",[k,...seenKeys().filter(x=>x!==k)].slice(0,12));drawSeen()};
$("seenClr").onclick=()=>{A.store.set("alx_seen",[]);drawSeen()};
$("seenL").addEventListener("click",e=>{const a=e.target.closest("[data-add]");if(a){A.addQ(A.itemOf(A.P[+a.dataset.add]));return}const d=e.target.closest("[data-qv]");if(d)location.hash="producto-"+d.dataset.qv});
const _r=A.render;A.render=()=>{_r();drawSeen()};drawSeen();
/* re-dibujar cuando llegan los productos de la base de datos */
const gridEl=$("grid");if(gridEl)new MutationObserver(()=>{drawSeen();if(!calm)gridEl.querySelectorAll(".p").forEach((c,k)=>{if(!c.dataset.an){c.dataset.an=1;c.style.setProperty("--i",Math.min(k,12));c.classList.add("pin")}})}).observe(gridEl,{childList:true});

/* ---------- efectos ---------- */
let lastPt=null;addEventListener("pointerdown",e=>{lastPt={x:e.clientX,y:e.clientY}},true);
window.ALXfly=img=>{const tgt=[$("qbtn"),$("mq")].find(b=>b&&b.offsetParent);if(!tgt)return;
  tgt.classList.remove("bump");void tgt.offsetWidth;tgt.classList.add("bump");
  if(calm||!lastPt||!img||!tgt.animate)return;const r=tgt.getBoundingClientRect();
  const f=document.createElement("img");f.src=img;f.alt="";f.className="fly";f.style.left=lastPt.x-36+"px";f.style.top=lastPt.y-36+"px";document.body.appendChild(f);
  const dx=r.left+r.width/2-lastPt.x,dy=r.top+r.height/2-lastPt.y;
  f.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-80}px) scale(.7)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.15)`,opacity:.3}],{duration:750,easing:"cubic-bezier(.5,0,.6,1)"}).onfinish=()=>f.remove()};
if(!calm&&matchMedia("(hover:hover)").matches){
  document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".cat,.p,.mmc");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")},{passive:true});
}
if(!calm){const hb=document.querySelector(".hbg img")||document.querySelector(".hbg");const hero=document.querySelector(".hero");
  if(hb&&hero){let t=0;addEventListener("scroll",()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;const y=scrollY;if(y<innerHeight*1.2){hero.style.setProperty("--py",(y*.25)+"px");hero.style.setProperty("--fo",Math.max(0,1-y/(innerHeight*.9)).toFixed(3))}})},{passive:true})}
  /* títulos de sección: subrayado que entra al verse */
  const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("lin");io2.unobserve(e.target)}}),{threshold:.6});
  document.querySelectorAll(".sh h2").forEach(h=>io2.observe(h));
}
})();
