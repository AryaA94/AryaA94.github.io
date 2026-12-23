// Interaction details: squash toggles, hold to confirm, magnetic headline letters, the dither burst on the portrait,
// a one-time tip pill in the Lab. Everything here responds to a press or the pointer; nothing loops on its own.
(() => {
  "use strict";
  const { $, $$, h, reduce } = window.AA;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- hold to confirm: Clear and Delete throw work away, so they need a deliberate hold ---------- */
  for (const [sel, word] of [["#cube-clear", "clear"], ["#cube-del", "delete"]]) {
    const b = $(sel); if (!b) continue;
    const label = b.textContent; b.textContent = "Hold to " + word; b.title = "Press and hold to " + word + " this frame"; b.classList.add("hold");
    let timer = 0, armed = false;
    const start = () => { b.classList.add("holding"); timer = setTimeout(() => { armed = true; b.classList.remove("holding"); b.click(); armed = false; }, 650); };
    const stop = () => { clearTimeout(timer); b.classList.remove("holding"); };
    b.addEventListener("click", (ev) => { if (!armed) { ev.stopImmediatePropagation(); window.AA.toast("Keep holding to " + word); } }, true);
    b.addEventListener("pointerdown", start); for (const ev of ["pointerup", "pointerleave", "pointercancel", "blur"]) b.addEventListener(ev, stop);
    b.addEventListener("keydown", (ev) => { if ((ev.key === " " || ev.key === "Enter") && !ev.repeat) { ev.preventDefault(); start(); } });
    b.addEventListener("keyup", (ev) => { if (ev.key === " " || ev.key === "Enter") stop(); });
  }

  /* ---------- tap-pill tip in the Lab: says what to do next, once, and remembers you got it ---------- */
  (function labTip() {
    const lab = $(".lab"); if (!lab || store.get("aa-tip-done")) return;
    const TIPS = { spice: "Edit the netlist, then hover the plot to read values", path: "Press Play, or drag the slider along the path", rc: "Drag R and C, then hover the response curve", cube: "Click LEDs, add frames, then press Play" };
    const pill = h("div", { class: "tip", role: "note" }, h("span", {}), h("button", { type: "button", "aria-label": "Dismiss tip" }, "Got it")); lab.prepend(pill);
    const text = $("span", pill), setTip = () => { const sel = $('[role="tab"][aria-selected="true"]'); text.textContent = TIPS[sel ? sel.id.slice(4) : "spice"] || ""; };
    setTip(); $$('[role="tab"]').forEach((t) => t.addEventListener("click", () => setTimeout(setTip, 0)));
    const done = () => { store.set("aa-tip-done", "1"); pill.classList.add("gone"); setTimeout(() => pill.remove(), 500); };
    $("button", pill).addEventListener("click", done); lab.addEventListener("input", done, { once: true }); $$(".plot", lab).forEach((c) => c.addEventListener("pointermove", done, { once: true }));
  })();
})();
