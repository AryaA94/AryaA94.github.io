// Lab interaction details: visible hold-to-confirm and contextual tips.
(() => {
  "use strict";
  const { $, $$, h, reduce } = window.AA;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- deliberate clear/delete with visible, time-based confirmation ---------- */
  const HOLD_MS = 750;
  for (const [sel, word, success] of [["#cube-clear", "clear", "Frame cleared"], ["#cube-del", "delete", "Frame deleted"]]) {
    const b = $(sel); if (!b) continue;
    const label = "Hold to " + word;
    const fill = h("span", { class: "hold-fill", "aria-hidden": "true" });
    const text = h("span", { class: "hold-label" }, label);
    b.replaceChildren(fill, text);
    b.title = "Hold for ¾ second to " + word + " this frame";
    b.classList.add("hold");

    let active = null, raf = 0, resetTimer = 0, armed = false, completedAt = -Infinity;
    const progress = value => fill.style.setProperty("--hold-progress", String(value));
    const reset = () => {
      clearTimeout(resetTimer); b.classList.remove("holding", "hold-done"); progress(0);
    };
    const cancel = () => {
      if (!active) return;
      active = null; cancelAnimationFrame(raf); raf = 0; reset();
    };
    const tick = now => {
      if (!active) return;
      if (b.disabled || document.hidden || !b.closest("[role=tabpanel]") || b.closest("[role=tabpanel]").hidden) { cancel(); return; }
      const fraction = Math.min(1, (now - active.started) / HOLD_MS);
      progress(reduce && fraction < 1 ? Math.floor(fraction * 4) / 4 : fraction);
      if (fraction < 1) { raf = requestAnimationFrame(tick); return; }

      // Exactly one action per hold. Keep the completed fill visible briefly.
      active = null; raf = 0; completedAt = now;
      b.classList.remove("holding"); b.classList.add("hold-done"); progress(1);
      armed = true;
      try { b.click(); } finally { armed = false; }
      window.AA.toast(success);
      resetTimer = setTimeout(reset, 240);
    };
    const start = (kind, id) => {
      if (active || b.disabled || b.classList.contains("hold-done")) return;
      reset(); b.classList.add("holding");
      active = { kind, id, started: performance.now() };
      raf = requestAnimationFrame(tick);
    };
    // The lab's existing click handler runs only after a complete hold.
    b.addEventListener("click", e => {
      if (armed) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (performance.now() - completedAt > 500) window.AA.toast("Hold until the bar fills to " + word);
    }, true);
    b.addEventListener("pointerdown", e => {
      if (e.button !== 0 || !e.isPrimary) return;
      start("pointer", e.pointerId);
    });
    b.addEventListener("pointermove", e => {
      if (!active || active.kind !== "pointer" || active.id !== e.pointerId) return;
      const r = b.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cancel();
    });
    for (const event of ["pointerup", "pointerleave", "pointercancel", "lostpointercapture"]) {
      b.addEventListener(event, e => {
        if (active?.kind === "pointer" && active.id === e.pointerId) cancel();
      });
    }
    window.addEventListener("pointerup", e => {
      if (active?.kind === "pointer" && active.id === e.pointerId) cancel();
    });
    b.addEventListener("contextmenu", e => { if (active || performance.now() - completedAt < 500) e.preventDefault(); });
    b.addEventListener("keydown", e => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) start("keyboard", e.key);
    });
    b.addEventListener("keyup", e => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (active?.kind === "keyboard" && active.id === e.key) cancel();
    });
    b.addEventListener("blur", cancel);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", () => { if (document.hidden) cancel(); });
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
