(() => {
  "use strict";
  const P = window.PROJECTS || [], F = window.PROFILE || {};
  const archive = window.ARCHIVED_PROJECTS || {};
  const archived = p => Object.prototype.hasOwnProperty.call(archive, p.slug);
  const active = P.filter(p => !archived(p));
  const older = P.filter(archived).sort((a,b) => String(archive[b.slug]).localeCompare(String(archive[a.slug])));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const safe = (u) => (/^\s*(javascript|data|vbscript):/i.test(String(u || "")) ? "#" : String(u || "#"));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  // tiny DOM builder: text always goes in as text, never as HTML
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "href" || k === "src") e.setAttribute(k, safe(v));
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
    if (e.tagName === "A" && /^https?:/i.test(e.getAttribute("href") || "")) { e.target = "_blank"; e.rel = "noopener noreferrer"; }
    return e;
  }
  window.AA = { $, $$, h, reduce, toast, copy };

  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1800);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg || "Copied"); }
    catch (e) { toast("Press Ctrl+C to copy"); }
  }

  const root = document.documentElement;
  const cssVar = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  AA.cssVar = cssVar;

  /* ---------- Profile ---------- */
  $("#lede").textContent = F.intro || "";
  $("#status").textContent = "Seeking Summer 2027 co-op";
  const lk = n => ((F.links || []).find(l => l.label === n) || {}).href;
  for (const [id,n] of [["#gh","GitHub"],["#li","LinkedIn"]]) { const a = $(id), u = lk(n); if (u) { a.href=u; a.target="_blank"; a.rel="noopener noreferrer"; } else a.remove(); }
  const lead = $("#about-lead");
  String((F.about && F.about.lead) || "").split(/(<em>.*?<\/em>)/g).forEach(t => {
    const m=t.match(/^<em>(.*)<\/em>$/);
    lead.append(m?h("em",{},m[1]):document.createTextNode(t.replace(/<[^>]+>/g,"")));
  });
  for (const t of F.about?.paragraphs || []) $("#about-body").append(h("p",{},t));
  if (F.photo) $("#portrait").append(h("img",{src:F.photo,alt:"Portrait of "+F.name,loading:"lazy"}));
  for (const [k,v] of [["School","Western University"],["Program","Electrical Engineering + AI"],["Location",F.location]]) if(v) $("#sc-rows").append(h("div",{},h("dt",{},k),h("dd",{},v)));
  for(const e of (F.log||[]).filter(e=>e.title!=="Open to roles")) {
    $("#gitlog").append(h("li",{},h("p",{class:"experience-date"},e.dates),h("h3",{},e.title),e.org?h("p",{class:"gl-org"},e.org):null,h("p",{class:"gl-body"},e.body)));
  }
  const skills=[
    ["Manufacturing",["ProNest","AutoCAD","Mastercam","G-code","Onshape","Reverse engineering"]],
    ["Electronics",["Arduino","ESP32","Altium Designer","Soldering","Test & measurement"]],
    ["Software",["C / C++","Python","WebAssembly","Git"]],
    ["Digital systems",["SystemVerilog","cocotb","CAN / ISO-TP","FreeRTOS"]]
  ];
  for(const [title,items] of skills) $("#skills").append(h("div",{},h("h4",{},title),h("p",{},items.join(" · "))));
  const email=F.email||"";
  $("#email").textContent=email;
  $("#contact-actions").append(h("a",{class:"btn primary",href:"mailto:"+email},"Email me"), h("button",{class:"btn",type:"button",onclick:()=>copy(email,"Email copied")},"Copy email"),...(F.links||[]).map(l=>h("a",{class:"btn",href:l.href},l.label+" ↗")));

  /* ---------- Selected work and index ---------- */
  const link=p=>"project.html?p="+encodeURIComponent(p.slug);
  const chosen=["mini-spice","modular-box-fan","led-matrix"];
  function imageFor(p) {
    const photo=p.slug==="modular-box-fan"?"img/boxfan-28.png":p.cover||(p.figures||[]).find(f=>f.type==="image"&&f.src)?.src;
    if(photo)return h("img",{src:photo,alt:p.title,loading:"lazy",decoding:"async"});
    // Show the actual project architecture, when a photo is not available.
    const visual=h("div",{class:"project-diagram"});
    if(p.slug==="mini-spice") {
      visual.append(h("div",{class:"diagram-caption"},"mini-spice / solver pipeline"),
        h("div",{class:"pipeline"},...["Netlist","MNA matrix","Gaussian elimination","DC / transient / AC"].map((t,i)=>h("div",{},h("span",{},t),i<3?h("i",{},"↓"):null))),
        h("div",{class:"diagram-footer"},"C++20 · WebAssembly"));
    }else{
      const flow=(p.figures||[]).find(f=>f.type==="flow");
      for(const [n] of (flow?.steps||[[p.title]]).slice(0,4))visual.append(h("div",{class:"diagram-node"},n));
    }return visual;
  }
  function selected(p) {
    const metrics=(p.results||[]).length?(p.results||[]).slice(0,2).map(r=>[r.l,r.v]):(p.specs||[]).slice(0,3);
    return h("article",{class:"work-card"},
      h("a",{class:"work-image",href:link(p),"aria-label":"View "+p.title},imageFor(p)),
      h("div",{class:"work-copy"},
        h("p",{class:"work-meta"},[p.type==="hardware"?"Hardware":"Software",p.status].filter(Boolean).join(" · ")),
        h("h3",{},h("a",{href:link(p)},p.title)),
        h("p",{class:"work-desc"},p.summary||p.tagline),
        metrics.length?h("dl",{class:"work-metrics"},metrics.map(([k,v])=>h("div",{},h("dd",{},v),h("dt",{},k)))):null,
        h("div",{class:"work-tools"},(p.tags||[]).slice(0,5).map(t=>h("span",{},t))),
        h("a",{class:"case-link",href:link(p)},"Read case study →")
      ));
  }
  let selectedProjects=chosen.map(s=>active.find(p=>p.slug===s)).filter(Boolean);
  for(const p of active.filter(p=>p.featured&&!p.stub)) if(selectedProjects.length<3&&!selectedProjects.includes(p))selectedProjects.push(p);
  $("#featured-work").append(...selectedProjects.map(selected));
  const grid=$("#grid"), query=$("#project-query");
  let category="all";
  function row(p,old=false) {
    return h("a",{class:"project-row",href:link(p)},
      h("span",{class:"row-project"},h("strong",{},p.title),h("small",{},p.tagline||"")),
      h("span",{class:"row-type"},p.type==="hardware"?"Hardware":"Software"),
      h("span",{class:"row-state"},old?"Archived · "+archive[p.slug]:p.status||""),h("span",{class:"row-arrow","aria-hidden":"true"},"↗"));
  }
  function render(){
    const q=query.value.trim().toLowerCase();
    const visible=active.filter(p=>(category==="all"||p.type===category)&&[p.title,p.tagline,p.status,...p.tags||[]].join(" ").toLowerCase().includes(q));
    grid.replaceChildren(...visible.map(p=>row(p)));
    if(!visible.length)grid.append(h("p",{class:"empty"},"No matching active projects."));
    $("#project-count").textContent=visible.length+" of "+active.length+" active projects";
  }
  $("#filters").addEventListener("click",e=>{const b=e.target.closest("button[data-f]");if(!b)return;category=b.dataset.f; $$("#filters button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));render()});
  query.addEventListener("input",render);render();
  $("#archive-title").textContent=older.length===1?"1 archived project":older.length+" archived projects";
  $("#archive-list").append(...(older.length?older.map(p=>row(p,true)):[h("p",{class:"empty"},"There are no archived projects yet.")]));
  if(location.hash==="#archive")$("#archive-details").open=true;
  addEventListener("hashchange",()=>{if(location.hash==="#archive")$("#archive-details").open=true});
  const current=active.filter(p=>/^in progress/i.test(p.status||"")&&!p.stub);
  $("#current-work").append(...current.map(p=>h("a",{class:"current-card",href:link(p)},h("p",{class:"work-meta"},p.status),h("h3",{},p.title),h("p",{},p.tagline),h("span",{class:"case-link"},"View project →"))));
  if(!current.length)$("#building").hidden=true;

  /* ---------- routing: #p/slug opens a project, other hashes are sections ---------- */
  // projects open as their own case-study page; everything else is a section of this page
  function go(hash) { if (hash.startsWith("p/")) location.href = "project.html?p=" + hash.slice(2); else location.hash = hash; }
  (function legacy() { const m = decodeURIComponent(location.hash.slice(1)).match(/^(?:p\/)?([\w-]+)$/); if (m && P.some((p) => p.slug === m[1])) location.replace("project.html?p=" + m[1]); })();

  /* ---------- active section in the rail, reveal on scroll ---------- */
  const links = $$("#rail-nav a");
  if ("IntersectionObserver" in window) {
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.dataset.s === e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
    $$("main section.block").forEach((s) => so.observe(s));
    
  }

  /* ---------- command palette ---------- */
  const pal = $("#palette"), pq = $("#pal-q"), plist = $("#pal-list");
  let items = [], sel = 0, palOpener = null;
  const actions = () => [
    ...P.map((p) => ({ label: p.title, hint: (archived(p)?"Archived project · ":"Project · ") + p.type, slug: p.slug, run: () => go("p/" + p.slug) })),
    ...[["Projects", "projects"], ["Experience", "log"], ["Lab", "lab"], ["Archive", "archive"], ["About", "about"], ["Contact", "contact"]].map(([l, id]) => ({ label: l, hint: "Section", run: () => { go(id); } })),
    { label: "Lab: Circuit solver", hint: "Lab", run: () => AA.openTab && AA.openTab("spice") },
    { label: "Lab: Toolpath viewer", hint: "Lab", run: () => AA.openTab && AA.openTab("path") },
    { label: "Lab: RC filter", hint: "Lab", run: () => AA.openTab && AA.openTab("rc") },
    { label: "Lab: LED cube designer", hint: "Lab", run: () => AA.openTab && AA.openTab("cube") },
    { label: "3D workbench", hint: "Page", run: () => { location.href = "board.html?explore"; } },
    { label: "Explore my room", hint: "Game", run: () => { location.href = "pixel-room.html"; } },
    ...(F.links || []).map((l) => ({ label: l.label, hint: "Link", run: () => window.open(safe(l.href), "_blank", "noopener,noreferrer") })),
  ];
  // forgiving search: substring, then in-order letters, then close spellings; remembers what you use
  const lev = (a, b) => { const m = a.length, n = b.length; if (!m || !n) return Math.max(m, n); let prev = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; };
  const score = (a, q) => {
    const t = (a.label + " " + a.hint).toLowerCase(), i = t.indexOf(q);
    if (i >= 0) return 100 - Math.min(i, 60);
    let k = 0; for (const ch of t) if (ch === q[k]) k++; if (k === q.length && q.length > 1) return 50;
    const words = t.split(/[^a-z0-9]+/).filter(Boolean); const best = Math.min(...words.map((w) => lev(w.slice(0, Math.max(q.length, 3)), q)));
    return best <= (q.length > 4 ? 2 : 1) ? 30 - best * 5 : 0;
  };
  const use = (() => { try { return JSON.parse(store.get("aa-use") || "{}"); } catch (e) { return {}; } })();
  const recent = () => { try { return JSON.parse(store.get("aa-recent") || "[]"); } catch (e) { return []; } };
  function renderPal() {
    const q = pq.value.trim().toLowerCase(), all = actions();
    if (!q) {
      const rec = recent().map((sl) => all.find((a) => a.slug === sl)).filter(Boolean).slice(0, 3);
      const rest = all.filter((a) => !rec.includes(a)).sort((a, b) => (use[b.label] || 0) - (use[a.label] || 0));
      items = [...rec.map((a) => Object.assign({}, a, { hint: "Recently viewed" })), ...rest].slice(0, 8);
    } else items = all.map((a) => [a, score(a, q)]).filter(([, sc]) => sc > 0).sort((x, y) => y[1] - x[1]).map(([a]) => a);
    sel = Math.min(sel, Math.max(0, items.length - 1));
    plist.replaceChildren(...items.map((a, i) => { const li = h("li", { role: "option", id: "pal-" + i, "aria-selected": String(i === sel) }, h("span", {}, a.label), h("small", {}, a.hint)); li.addEventListener("click", () => runPal(i)); li.addEventListener("pointermove", () => { if (sel !== i) { sel = i; mark(); } }); return li; }));
    if (!items.length) {
      const near = all.map((a) => [a, lev(a.label.toLowerCase(), q)]).sort((x, y) => x[1] - y[1])[0];
      plist.append(h("li", { class: "none" }, "Nothing matches. ", near && near[1] <= Math.max(3, q.length / 2) ? h("button", { type: "button", onclick: () => { pq.value = near[0].label; sel = 0; renderPal(); } }, "Did you mean " + near[0].label + "?") : null));
    }
  }
  function mark() { $$("#pal-list li").forEach((li, i) => li.setAttribute("aria-selected", String(i === sel))); const c = $("#pal-" + sel); if (c) { c.scrollIntoView({ block: "nearest" }); pq.setAttribute("aria-activedescendant", c.id); } }
  function openPal() {
    if (!pal.hidden) return; palOpener = document.activeElement; pal.hidden = false; pq.value = ""; sel = 0; renderPal(); pq.focus();
    const box = $(".palette", pal), src = $("#open-palette").offsetParent ? $("#open-palette") : palOpener;
    if (!reduce && box.animate && src && src.getBoundingClientRect) {
      const a = src.getBoundingClientRect(), b = box.getBoundingClientRect();
      box.animate([{ transform: "translate(" + (a.left + a.width / 2 - b.left - b.width / 2) + "px," + (a.top + a.height / 2 - b.top - b.height / 2) + "px) scale(" + a.width / b.width + "," + Math.max(.08, a.height / b.height) + ")", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.22,.9,.25,1)" });
    }
  }
  function closePal() { if (pal.hidden) return; pal.hidden = true; if (palOpener && palOpener.focus) palOpener.focus(); }
  function runPal(i) { const a = items[i]; if (!a) return; pal.hidden = true; use[a.label] = (use[a.label] || 0) + 1; store.set("aa-use", JSON.stringify(use)); a.run(); }
  $("#open-palette").addEventListener("click", openPal);
  pal.addEventListener("pointerdown", (e) => { if (e.target === pal) closePal(); });
  pq.addEventListener("input", () => { sel = 0; renderPal(); });
  pq.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === "Enter") { e.preventDefault(); runPal(sel); }
  });
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ""));
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
    else if (e.key === "/" && !typing && pal.hidden) { e.preventDefault(); openPal(); }
    else if (e.key === "Escape") { if (!pal.hidden) closePal(); }
  });

})();

