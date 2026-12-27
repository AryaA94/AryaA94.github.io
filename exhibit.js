(() => {
  const { $, $$, h } = window.AA;
  const grid = $("#grid"), stage = $("#exhibit"), views = $$("#views button");
  const projects = window.PROJECTS;
  const ref = p => "P" + String(projects.indexOf(p)+1).padStart(2,"0");
  const timeline = window.PROFILE.log.slice(0,-1).map((e,i)=>({
    ...e, slug:"log-"+i, type:"experience", accent:["#b7a4ff","#ffbc84","#84d3fc","#96dcaf"][i]
  }));
  for (const card of $$(".pcard")) {
    const p = projects.find(x=>x.slug===card.dataset.slug);
    card.style.setProperty("--item",p.accent);
  }
  let active=projects.find(p=>p.slug==="mini-spice"), open=false;
  // Illustrative step responses. The Lab is the interactive circuit solver.
  function responsePlot(art){
    const paths=Array.from({length:16},(_,i)=>{
      const d=Array.from({length:241},(_,k)=>{
        const t=k/240;
        const y=60-40*Math.exp(-3.7*t)*Math.sin(t*(23+i*.42))*(1-i/19);
        return (k?"L":"M")+(t*244+8).toFixed(1)+" "+y.toFixed(2);
      }).join("");
      return '<path class="sweep-line" fill="none" stroke="'+(i<7?"#92edd0":"#be9cff")+'" opacity="'+(1-i*.035)+'" d="'+d+'"/>';
    });
    art.innerHTML='<svg viewBox="0 0 260 120"><path class="m-axis" d="M8 10V110M8 60H252"/>'+paths.join("")+'</svg>';
  }
  function refresh() {
    const visible = $$(".pcard:not([hidden])").map(c=>projects.find(p=>p.slug===c.dataset.slug));
    stage.hidden = !open || !visible.length;
    if(stage.hidden) return;
    const nav = h("div",{class:"ex-index","aria-label":"Exhibit index",role:"group","data-lenis-prevent":true});
    const panel = h("article",{class:"ex-panel","aria-live":"polite"});
    stage.replaceChildren(nav,panel);
    nav.append(h("small",{class:"browse-help"},"↑ ↓   Browse projects"));
    const rows = [];
    function select(p) {
      active = p;
      for(const row of rows) {
        row.button.tabIndex = row.p===p ? 0 : -1;
        row.button.setAttribute("aria-pressed",String(row.p===p));
      }
      stage.style.setProperty("--item",p.accent);
      const job = p.type==="experience";
      const drawing = h("div",{class:"ex-art","aria-hidden":"true"});
      if(!job) drawing.innerHTML = window.MOTIFS[p.slug] || "";
      if(p.slug==="mini-spice") responsePlot(drawing);
      panel.classList.toggle("experience",job);
      const links=(p.links||[]).filter(l=>/^https:\/\//.test(l.href));
      const stats = [...(p.results||[]).map(r=>[r.l,r.v]),...(p.specs||[]).filter(([label,v])=>String(v).length<=34 && label!=="Next"),["Status",p.status],["Role",p.role],["Year",p.year]].filter(a=>a[1]).slice(0,3);
      while(stats.length<3) stats.push(["Result","[Pending]"]);
      panel.replaceChildren(
        h("div",{class:"ex-label"},job ? p.dates||"[Dates]" : ref(p)+" / "+p.status),
        h("h3",{},p.title),
        job ? null : h("p",{class:"pitch"},p.tagline),
        job ? h("p",{},p.org||"[Organisation]") : drawing,
        job ? null : h("dl",{},stats.map(([label,value])=>h("div",{},h("dt",{},label),h("dd",{},String(value))))),
        links.length ? h("div",{class:"ex-links"},links.map(l=>h("a",{href:l.href},l.label+" ↗"))) : null,
        job ? null : h("div",{class:"ex-label"},"The problem"),
        h("p",{},job ? p.body||"[Role and responsibilities]" : p.problem||"[Problem statement]"),
        job ? null : h("div",{class:"ex-label"},"How it works"),
        job ? null : h("ol",{},(p.steps||["[Approach]","[Build]","[Validation]"]).map(step=>h("li",{},step))),
        job ? null : h("p",{class:"ex-label"},p.tags.join(" · ")),
        h("a",{class:"btn primary",href:job?"#log":"project.html?p="+encodeURIComponent(p.slug)},job?"View timeline ↓":"Read the case study →")
      );
    }
    for(const type of ["hardware","software","experience"]) {
      const list = type==="experience" ? ($("#project-search").value.trim()?[]:timeline) : visible.filter(p=>p.type===type);
      if(!list.length) continue;
      nav.append(h("div",{class:"ex-label"},type));
      for(const p of list) {
        const button = h("button",{type:"button",onclick:()=>select(p)},p.title);
        rows.push({p,button}); nav.append(button);
      }
    }
    nav.onkeydown = e=>{
      if(!["ArrowDown","ArrowUp","Home","End"].includes(e.key)) return;
      e.preventDefault();
      const i=rows.findIndex(r=>r.button===e.target);
      const next=rows[e.key==="Home"?0:e.key==="End"?rows.length-1:(i+(e.key==="ArrowDown"?1:-1)+rows.length)%rows.length];
      select(next.p); next.button.focus({preventScroll:true});
      nav.scrollTop=next.button.offsetTop-nav.clientHeight/2;
    };
    select(rows.some(r=>r.p===active)?active:rows[0].p);
    nav.scrollTop=nav.querySelector('[aria-pressed="true"]').offsetTop-nav.clientHeight/2;
  }
  views.forEach((b,i)=>b.onclick=()=>{
    open=!!i; grid.hidden=open;
    views.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    if(open && $('#filters [data-f="selected"][aria-pressed="true"]')) AA.showAll();
    else refresh();
  });
  grid.addEventListener("filtered",refresh);
  if(matchMedia("(min-width: 1060px)").matches) views[1].click();
  if(location.hostname.endsWith(".vercel.app")) fetch("/api/visit-count",{method:"POST"}).then(r=>r.ok && r.json()).then(data=>{
    if(Number.isSafeInteger(data.count)) $(".foot").append(h("span",{},data.count.toLocaleString()+" visits"));
  }).catch(()=>{});
})();
