// Motion and extras: eased scrolling, the name/3D wipe, glass highlights, wiggles,
// the git-style background log and the clickable bill of materials.
(() => {
  "use strict";
  const { $, $$, h, reduce } = window.AA;
  const P = window.PROJECTS || [], F = window.PROFILE || {};

  /* ---------- background log ---------- */
  
  const gl = $("#gitlog");
  (F.log || []).filter(e=>e.title!=="Open to roles").sort((a,b)=>Number(b.title.includes("co-op"))-Number(a.title.includes("co-op"))).forEach((e) => {
    const ph = (t) => h("span", { class: /^\[/.test(t) ? "tbd" : "" }, t);
    gl.append(h("li", {}, h("span", { class: "gl-dot" }),
      e.dates ? h("p", { class: "gl-top mono" }, ph(e.dates)) : null,
      h("h3", {}, e.title), e.org ? h("p", { class: "gl-org" }, ph(e.org)) : null, e.body ? h("p", { class: "gl-body" }, e.body) : null));
  });

  /* ---------- bill of materials: skills, from the project tags ---------- */
  const tags = new Map();
  P.forEach((p) => (p.tags || []).forEach((t) => { if (!tags.has(t)) tags.set(t, []); tags.get(t).push(p); }));
  const rows = [...tags].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  let all = false, active = null;
  const bom = $("#bom"), bar = h("div", { class: "tagbar mono", hidden: true });
  $("#grid").before(bar);
  function renderBom() {
    bom.replaceChildren(...rows.slice(0, all ? rows.length : 8).map(([t, ps], i) => {
      const tr = h("tr", { class: active === t ? "on" : "", tabindex: "0", role: "button", "aria-pressed": String(active === t), "aria-label": "Show projects using " + t },
        h("td", { class: "mono" }, "T" + String(i + 1).padStart(2, "0")), h("td", {}, t), h("td", { class: "mono" }, ps.map((p) => p.title).join(" · ")));
      const go = () => setTag(active === t ? null : t);
      tr.addEventListener("click", go); tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      return tr;
    }));
    $("#bom-more").textContent = all ? "Show fewer" : "Show all " + rows.length;
  }
  function setTag(t) {
    active = t;
    window.AA.setTag(t);
    bar.hidden = !t; bar.replaceChildren(...(t ? [h("span", {}, "Projects using ", h("b", {}, t)), h("button", { type: "button", onclick: () => setTag(null) }, "Clear ✕")] : []));
    renderBom();
    if (t) $("#archive").scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  }
  $("#bom-more").addEventListener("click", () => { all = !all; renderBom(); });
  renderBom();

})();
