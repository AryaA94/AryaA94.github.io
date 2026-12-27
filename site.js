(() => {
  "use strict";
  const P = window.PROJECTS || [], F = window.PROFILE || {};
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

  /* ---------- text from profile ---------- */
  $("#lede").textContent = "Second-year Electrical Engineering student at Western University."
  const now = (F.about && F.about.now) || [];
  $("#status").textContent = (now.find((t) => /open to|seeking/i.test(t)) || "").replace(/^./, (m) => m.toUpperCase());
  const lk = (n) => ((F.links || []).find((l) => l.label === n) || {}).href;
  for (const [id, n] of [["#gh", "GitHub"], ["#li", "LinkedIn"]]) { const a = $(id), u = lk(n); if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; } else a.remove(); }

  // lead may contain <em>…</em>; build it without innerHTML
  const lead = $("#about-lead");
  String((F.about && F.about.lead) || "").split(/(<em>.*?<\/em>)/g).forEach((s) => {
    const m = s.match(/^<em>(.*)<\/em>$/);
    lead.append(m ? h("em", {}, m[1]) : document.createTextNode(s.replace(/<[^>]+>/g, "")));
  });
  for (const t of (F.about && F.about.paragraphs) || []) $("#about-body").append(h("p", {}, t));
  // portrait slot: shows PROFILE.photo if set, otherwise a quiet placeholder
  $("#portrait").append(F.photo ? h("img", { src: F.photo, alt: "Portrait of " + (F.name || "me"), loading: "lazy" }) : h("div", { class: "pt-ph mono" }, h("b", {}, "AA"), h("span", {}, F.name || "Arya Ananda")));
  const building = P.filter((p) => !p.stub && /^in progress/i.test(p.status || "")).map((p) => p.title).join(", ");
  for (const [k, v] of [["Name", F.name], ["Program", F.role], ["Location", F.location], ["Focus", "Hardware, and the software around it"], ["Building", building], ["Status", ((F.about && F.about.now) || []).find((t) => /open to|seeking/i.test(t))]]) if (v) $("#sc-rows").append(h("div", {}, h("dt", { class: "mono" }, k), h("dd", {}, v)));
  for (const n of F.nowRunning || []) {
    const li = h(n.slug ? "button" : "div", { class: "proc" + (n.open ? " open" : ""), type: n.slug ? "button" : null }, h("span", { class: "led" }), h("span", { class: "pt" }, h("b", {}, n.label), h("small", {}, n.detail)), n.slug ? h("span", { class: "go" }, "→") : null);
    if (n.slug) li.addEventListener("click", () => go("p/" + n.slug));
    $("#now-list").append(h("li", {}, li));
  }

  const email = F.email || "";
  $("#email").textContent = email;
  const gmail = "mailto:" + email;
  $("#contact-actions").append(
    h("a", { class: "btn primary", href: gmail }, "Email me"),
    ...(F.links || []).map((l) => h("a", { class: "btn ghost-btn", href: l.href }, l.label + " ↗"))
  );

  /* ---------- project cards ---------- */
  const grid = $("#grid");
  const featured = F.portfolioFeatured || P.filter(p => p.featured).map(p => p.slug);
  const ordered = [...featured.map(slug => P.find(p => p.slug === slug)).filter(Boolean), ...P.filter(p => !featured.includes(p.slug))];
  const motifEl = slug => {
    if (!window.MOTIFS || !MOTIFS[slug]) return null;
    const d = document.createElement("span");
    d.className = "card-motif"; d.setAttribute("aria-hidden", "true"); d.innerHTML = MOTIFS[slug]; return d;
  };
  for (const p of ordered) {
    const figure = (p.figures || []).find(f => f.type === "image" && f.src);
    const cover = p.cover || figure?.src;
    const motif = motifEl(p.slug);
    const tags = (p.tags || []).slice(0, 3);
    const result = (p.results || [])[0];
    const metric = result ? result.v + " " + result.l : (p.specs || [])[0]?.[1];
    const card = h("a", { class: "pcard card", href: "project.html?p=" + encodeURIComponent(p.slug), "data-type": p.type, "data-slug": p.slug, "aria-label": "View " + p.title },
      h("div", { class: "project-visual" + (cover ? " has-image" : "") },
        cover ? h("img", { src: cover, alt: figure?.caption || p.title, loading: "lazy", decoding: "async" }) : motif,
        cover ? null : h("span", { class: "visual-label mono" }, "Technical illustration")),
      h("div", { class: "project-copy" },
        h("div", { class: "p-top" }, h("span", { class: "p-type" }, p.type === "hardware" ? "Hardware" : "Software"), h("span", { class: "project-status" }, p.status || "")),
        h("h3", {}, p.title),
        h("p", { class: "tag" }, p.tagline || ""),
        metric ? h("p", { class: "project-evidence" }, metric) : null,
        h("div", { class: "project-tags" }, tags.map(t => h("span", {}, t))),
        h("div", { class: "p-foot" }, h("span", {}, p.year || ""), h("span", { class: "p-open" }, "View case study ↗"))
      )
    );
    grid.append(card);
  }
  let filter = "all", activeTag = null;
  const searchInput = $("#project-search"), count = $("#project-count");
  const buttons = $$("#filters button");
  const setFilter = value => {
    filter = value; buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === value))); layout();
  };
  function layout() {
    const q = searchInput.value.toLowerCase().trim();
    let n = 0;
    $$(".pcard").forEach(c => {
      const p = P.find(x => x.slug === c.dataset.slug);
      const text = [p.title, p.tagline, p.type, p.status, ...(p.tags || [])].join(" ").toLowerCase();
      const matched = (!q || q.split(/\s+/).every(w => text.includes(w))) &&
        (!activeTag || (p.tags || []).includes(activeTag)) &&
        (filter === "all" || (filter === "selected" ? featured.includes(p.slug) : p.type === filter));
      c.hidden = !matched; if (matched) n++;
    });
    count.textContent = n + " of " + P.length + " projects";
    $("#project-empty").hidden = n !== 0;
    grid.dispatchEvent(new Event("filtered"));
    more.hidden = filter !== "selected";
    $("#h-projects").textContent = filter === "selected" ? "Selected work" : "Project archive";
  }
  const more = h("button", { type: "button", class: "btn more-btn" }, "Explore all " + P.length + " projects →");
  $("#project-empty").after(more);
  more.addEventListener("click", () => setFilter("all"));
  $("#filters").addEventListener("click", e => { const b = e.target.closest("button[data-f]"); if (b) setFilter(b.dataset.f); });
  searchInput.addEventListener("input", () => { if (searchInput.value && filter === "selected") setFilter("all"); else layout(); });
  AA.showAll = () => setFilter("all");
  AA.setTag = t => { activeTag = t; searchInput.value = ""; setFilter("all"); };
  AA.layout = layout;
  layout();

  /* ---------- routing: #p/slug opens a project, other hashes are sections ---------- */
  // projects open as their own case-study page; everything else is a section of this page
  function go(hash) { if (hash.startsWith("p/")) location.href = "project.html?p=" + hash.slice(2); else location.hash = hash; }
  (function legacy() { const m = location.hash.slice(1).match(/^(?:p\/)?([\w-]+)$/); if (m && P.some((p) => p.slug === m[1])) location.replace("project.html?p=" + m[1]); })();

  /* ---------- active section in the rail, reveal on scroll ---------- */
  const links = $$("#rail-nav a");
  if ("IntersectionObserver" in window) {
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => { const active = a.dataset.s === e.target.id; a.classList.toggle("on", active); if (active) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); }); }), { rootMargin: "-40% 0px -55% 0px" });
    $$("main section.block").forEach((s) => so.observe(s));
  }

  /* ---------- command palette ---------- */
  const pal = $("#palette"), pq = $("#pal-q"), plist = $("#pal-list");
  let items = [], sel = 0, palOpener = null;
  const actions = () => [
    ...P.map((p) => ({ label: p.title, hint: "Project · " + p.type, slug: p.slug, run: () => go("p/" + p.slug) })),
    ...[["Selected work", "projects"], ["All projects", "archive"], ["Experience", "log"], ["Lab", "lab"], ["About", "about"], ["Contact", "contact"]].map(([l, id]) => ({ label: l, hint: "Section", run: () => { go(id); } })),
    { label: "Lab: Circuit solver", hint: "Lab", run: () => AA.openTab && AA.openTab("spice") },
    { label: "Lab: Toolpath viewer", hint: "Lab", run: () => AA.openTab && AA.openTab("path") },
    { label: "Lab: RC filter", hint: "Lab", run: () => AA.openTab && AA.openTab("rc") },
    { label: "Lab: LED cube designer", hint: "Lab", run: () => AA.openTab && AA.openTab("cube") },
    { label: "3D workbench", hint: "Page", run: () => { location.href = "board.html?explore"; } },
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
    if (items.length) pq.setAttribute("aria-activedescendant", "pal-" + sel); else pq.removeAttribute("aria-activedescendant");
    if (!items.length) {
      const near = all.map((a) => [a, lev(a.label.toLowerCase(), q)]).sort((x, y) => x[1] - y[1])[0];
      plist.append(h("li", { class: "none" }, "Nothing matches. ", near && near[1] <= Math.max(3, q.length / 2) ? h("button", { type: "button", onclick: () => { pq.value = near[0].label; sel = 0; renderPal(); } }, "Did you mean " + near[0].label + "?") : null));
    }
  }
  function mark() { $$("#pal-list li").forEach((li, i) => li.setAttribute("aria-selected", String(i === sel))); const c = $("#pal-" + sel); if (c) { c.scrollIntoView({ block: "nearest" }); pq.setAttribute("aria-activedescendant", c.id); } }
  function openPal() {
    if (!pal.hidden) return; palOpener = document.activeElement; pal.hidden = false; pq.value = ""; sel = 0; renderPal(); pq.focus();
    const box = $(".palette", pal);
    if (!reduce && box.animate) box.animate(
      [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }],
      { duration: 160, easing: "cubic-bezier(.2,.65,.25,1)" }
    );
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
    if (!pal.hidden && e.key === "Tab") {
      const focusable = $$('input, button:not([disabled]), a[href], [tabindex="0"]', pal);
      if (focusable.length) {
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); return; }
        if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); return; }
      }
    }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ""));
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
    else if (e.key === "/" && !typing && pal.hidden) { e.preventDefault(); openPal(); }
    else if (e.key === "Escape") { if (!pal.hidden) closePal(); }
  });

})();
