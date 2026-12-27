// Hero: a dark circuit board with hidden traces. Sweep the cursor (or let it wander) to light
// them up, click to send a ripple through the copper. Pure 2D canvas: cheap and instant.
(() => {
  "use strict";
  const cv = document.getElementById("probe-cv"); if (!cv) return;
  const box = document.getElementById("probe"), read = document.getElementById("probe-read");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = cv.getContext("2d");
  const dim = document.createElement("canvas"), bright = document.createElement("canvas"), mask = document.createElement("canvas"), tmp = document.createElement("canvas");
  let W = 0, H = 0, dpr = 1, g = 0, geo = null, run = false, raf = 0, visible = true, last = 0, t = 0;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false }, ripples = [], pulses = [];

  function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); }

  let mode = "Probe", lastEmit = -1;
  const packets = [];
  const modes = document.querySelectorAll("#modes button");
  modes.forEach((button,i)=>button.onclick=()=>{
    mode=button.textContent; packets.length=0; lastEmit=-1;
    modes.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    box.querySelector(".probe-hud span").textContent=mode;
    box.querySelector(".pcb-hint").textContent=["Move to trace · tap to pulse","Move to inject packets","Move to heat nearby traces","Move to scan trace crossings"][i];
    if(geo) draw(0);
  });
  function instrument() {
    if(mode==="Probe" || mode==="Heat") return;
    const scan=mode==="Scope", x=ptr.x, y=ptr.y;
    if(scan) {
      ctx.strokeStyle="#5fd3a2"; ctx.lineWidth=1.3; ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();
    }
    if(scan || t-lastEmit>.16) {
      lastEmit=t;
      geo.meta.forEach(({pts,cum,len},m)=>{
        if(!len) return;
        for(let i=1;i<pts.length;i++){
          const [a,b]=pts[i-1], dx=pts[i][0]-a,dy=pts[i][1]-b;
          if(scan){
            const k=(x-a)/dx;
            if(!(k>=0 && k<1)) continue;
            const v=b+k*dy;
            ctx.fillStyle="#dcfff1";ctx.fillRect(x-2,v-2,4,4);
            ctx.beginPath();
            for(let j=-32;j<=32;j++) ctx.lineTo(x+j,v+9*Math.sin(j*.28+t*6)*Math.exp(-j*j/260));
            ctx.stroke();
          } else {
            const k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
            if(Math.hypot(a+k*dx-x,b+k*dy-y)<38 && packets.length<60){
              const u=(cum[i-1]+k*(cum[i]-cum[i-1]))/len;
              packets.push({m,u,v:150/len},{m,u,v:-150/len}); break;
            }
          }
        }
      });
    }
  }

  function build() {
    const r = rng(11); g = Math.max(14, Math.round(Math.min(W / 24, H / 15))); const N = Math.round(W / g), Mr = Math.round(H / g);
    const P = (c, rw) => [c * g, rw * g];
    const ics = [{ c: Math.round(N * .06), r: Math.round(Mr * .14), w: 4, h: 3, ref: "U1" }, { c: Math.round(N * .5), r: Math.round(Mr * .08), w: 5, h: 4, ref: "U2" }, { c: Math.round(N * .3), r: Math.round(Mr * .56), w: 5, h: 4, ref: "U3" }, { c: Math.round(N * .78), r: Math.round(Mr * .5), w: 4, h: 4, ref: "U4" }];
    const traces = [], pads = [], labels = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const inIC = (c, rw) => ics.some((i) => c > i.c - .5 && c < i.c + i.w + .5 && rw > i.r - .5 && rw < i.r + i.h + .5);
    for (const ic of ics) {
      const pins = [];
      for (let k = 0; k < ic.w; k++) { pins.push([ic.c + k + .5, ic.r, 0, -1], [ic.c + k + .5, ic.r + ic.h, 0, 1]); }
      for (let k = 0; k < ic.h; k++) { pins.push([ic.c, ic.r + k + .5, -1, 0], [ic.c + ic.w, ic.r + k + .5, 1, 0]); }
      pins.filter(() => r() < .62).forEach(([px, py, dx, dy]) => {
        let c = px, rw = py, d = [dx, dy]; const pts = [P(c, rw)];
        const segs = 3 + Math.floor(r() * 4);
        for (let s = 0; s < segs; s++) {
          const len = 1 + Math.floor(r() * 4);
          for (let k = 0; k < len; k++) { const nc = c + d[0], nr = rw + d[1]; if (nc < .5 || nc > N - .5 || nr < .5 || nr > Mr - .5 || inIC(nc, nr)) break; c = nc; rw = nr; }
          pts.push(P(c, rw));
          const opts = d[0] ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]]; d = r() < .25 ? d : opts[Math.floor(r() * 2)];
          if (r() < .3) { const dg = [d[0] || (r() < .5 ? 1 : -1), d[1] || (r() < .5 ? 1 : -1)]; for (let k = 0; k < 2; k++) { const nc = c + dg[0], nr = rw + dg[1]; if (nc < .5 || nc > N - .5 || nr < .5 || nr > Mr - .5 || inIC(nc, nr)) break; c = nc; rw = nr; } pts.push(P(c, rw)); }
        }
        if (pts.length > 2) { traces.push(pts); pads.push(pts[pts.length - 1]); }
      });
    }
    const refs = ["R3", "R7", "C2", "C9", "TP1", "TP4", "D2", "L1", "J3", "Q1", "R12", "C5"];
    pads.forEach((p, i) => { if (i % 3 === 0) labels.push([p[0] + g * .3, p[1] - g * .3, refs[(i / 3) % refs.length | 0]]); });
    // cumulative lengths for the signal pulses
    const meta = traces.map((pts) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, len: cum[cum.length - 1] }; });
    geo = { ics, traces, pads, labels, meta };
    paint(dim, false); paint(bright, true);
    packets.length=0; pulses.length = 0; for (let i = 0; i < Math.min(16, meta.length); i++) pulses.push({ m: i % meta.length, u: r(), v: .08 + r() * .12 });
  }

  function paint(c, hot) {
    c.width = W * dpr; c.height = H * dpr; const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const col = hot ? "#c4b0ff" : "rgba(139, 92, 246, .20)";
    x.lineJoin = "round"; x.lineCap = "round";
    if (hot) { x.shadowColor = "#8b5cf6"; x.shadowBlur = 12; }
    x.strokeStyle = col; x.lineWidth = Math.max(2, g * .12);
    for (const pts of geo.traces) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }
    x.lineWidth = Math.max(1.5, g * .07);
    for (const [a, b] of geo.pads) { x.beginPath(); x.arc(a, b, g * .2, 0, 6.2832); x.stroke(); }
    x.shadowBlur = 0; x.lineWidth = 1.4;
    x.strokeStyle = hot ? "#e6dcff" : "rgba(167, 139, 250, .28)"; x.fillStyle = hot ? "rgba(139, 92, 246, .16)" : "rgba(139, 92, 246, .05)";
    for (const ic of geo.ics) {
      x.beginPath(); x.roundRect(ic.c * g, ic.r * g, ic.w * g, ic.h * g, 6); x.fill(); x.stroke();
      for (let k = 0; k < ic.w; k++) for (const yy of [ic.r, ic.r + ic.h]) { x.beginPath(); x.moveTo((ic.c + k + .5) * g, yy * g - 4); x.lineTo((ic.c + k + .5) * g, yy * g + 4); x.stroke(); }
      for (let k = 0; k < ic.h; k++) for (const xx of [ic.c, ic.c + ic.w]) { x.beginPath(); x.moveTo(xx * g - 4, (ic.r + k + .5) * g); x.lineTo(xx * g + 4, (ic.r + k + .5) * g); x.stroke(); }
      x.fillStyle = hot ? "#fff" : "rgba(196, 176, 255, .4)"; x.font = "500 " + Math.max(10, g * .42) + "px 'JetBrains Mono', monospace"; x.fillText(ic.ref, ic.c * g + 10, ic.r * g + g * .8);
      x.fillStyle = hot ? "rgba(139, 92, 246, .16)" : "rgba(139, 92, 246, .05)";
    }
    x.fillStyle = hot ? "#e6dcff" : "rgba(196, 176, 255, .35)"; x.font = "400 " + Math.max(9, g * .34) + "px 'JetBrains Mono', monospace";
    for (const [a, b, s] of geo.labels) x.fillText(s, a, b);
  }

  function size() {
    dpr = Math.min(1.25, devicePixelRatio || 1); W = Math.round(box.clientWidth); H = Math.round(box.clientHeight); if (!W || !H) return;
    for (const c of [cv, mask, tmp]) { c.width = W * dpr; c.height = H * dpr; }
    build(); if (!ptr.on) { ptr.x = ptr.tx = W * .5; ptr.y = ptr.ty = H * .4; }
    draw(0);
  }

  function pulsePos(p) { const m = geo.meta[p.m], d = p.u * m.len; let i = 1; while (i < m.cum.length - 1 && m.cum[i] < d) i++; const a = m.pts[i - 1], b = m.pts[i], k = (d - m.cum[i - 1]) / (m.cum[i] - m.cum[i - 1] || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }

  function draw(dt) {
    t += dt;
    if (!ptr.on) { ptr.tx = W * (.5 + .32 * Math.sin(t * .45)); ptr.ty = H * (.5 + .3 * Math.sin(t * .31 + 1)); }
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 9 || 1); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 9 || 1);
    const mc = mask.getContext("2d"); mc.setTransform(dpr, 0, 0, dpr, 0, 0); mc.clearRect(0, 0, W, H);
    const R = Math.min(W, H) * .32, gr = mc.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, R); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.55, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    mc.fillStyle = gr; mc.fillRect(ptr.x - R, ptr.y - R, R * 2, R * 2);
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]; rp.r += dt * W * .75; const a = Math.max(0, 1 - rp.r / (W * .9));
      if (a <= 0) { ripples.splice(i, 1); continue; }
      mc.strokeStyle = "rgba(255,255,255," + a + ")"; mc.lineWidth = 60; mc.shadowColor = "#fff"; mc.shadowBlur = 14; mc.beginPath(); mc.arc(rp.x, rp.y, rp.r, 0, 6.2832); mc.stroke(); mc.shadowBlur = 0;
    }
    const tc = tmp.getContext("2d"); tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = "source-over"; tc.clearRect(0, 0, tmp.width, tmp.height);
    tc.drawImage(bright, 0, 0); tc.globalCompositeOperation = "destination-in"; tc.drawImage(mask, 0, 0);
    if(mode==="Heat"){
      tc.globalCompositeOperation="source-in";
      const heat=tc.createRadialGradient(ptr.x*dpr,ptr.y*dpr,0,ptr.x*dpr,ptr.y*dpr,R*dpr);
      ["#fff9ba","#ff9052","#fa3970","#843cfa"].forEach((c,i)=>heat.addColorStop(i/3,c));
      tc.fillStyle=heat;tc.fillRect(0,0,tmp.width,tmp.height);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(dim, 0, 0); ctx.drawImage(tmp, 0, 0);
    // signal pulses always travel along the copper
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.shadowColor = "#a78bfa"; ctx.shadowBlur = 10;
    instrument();
    for(let i=packets.length-1;i>=0;i--){
      const packet=packets[i];packet.u+=dt*packet.v;
      if(packet.u<0||packet.u>1){packets.splice(i,1);continue;}
      const [x,y]=pulsePos(packet);ctx.fillStyle="#fff";ctx.fillRect(x-2,y-2,4,4);
    }
    if(mode==="Probe") for (const p of pulses) {
      p.u += dt * p.v * (reduce ? 0 : 1); if (p.u > 1) { p.u = 0; p.m = (p.m + 5) % geo.meta.length; }
      const [x, y] = pulsePos(p); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, Math.max(2, g * .1), 0, 6.2832); ctx.fill();
    }
    ctx.shadowBlur = 0;
    const label = "X " + String(Math.round(ptr.x / W * 100)).padStart(3, "0") + "  Y " + String(Math.round(ptr.y / H * 100)).padStart(3, "0");
    if (read.textContent !== label) read.textContent = label;
  }

  function frame(now) { if (!run) return; if (now - last >= (ptr.on || ripples.length ? 15 : 32)) { const dt = Math.min(.05, (now - last) / 1000); last = now; draw(dt); } raf = requestAnimationFrame(frame); }
  function start() { if (run || reduce || document.hidden || !visible) return; run = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  const stop = () => { run = false; cancelAnimationFrame(raf); };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  box.addEventListener("pointermove", (e) => { const [x, y] = pos(e); ptr.tx = x; ptr.ty = y; ptr.on = true; if (reduce) { packets.length=0; lastEmit=-1; draw(0); } });
  box.addEventListener("pointerleave", () => { ptr.on = false; });
  box.addEventListener("pointercancel", () => { ptr.on = false; });
  box.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") ptr.on = false; });
  box.addEventListener("pointerdown", (e) => { const [x, y] = pos(e); if(!reduce) ripples.push({ x, y, r: 0 }); ptr.tx = x; ptr.ty = y; ptr.on = true; if (reduce) { packets.length=0; lastEmit=-1; draw(0); } });
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(box); else start();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(size); size();
})();
