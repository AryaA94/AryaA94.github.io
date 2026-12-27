(() => {
  const {h,$}=AA;
  $("#copy-email").onclick=()=>AA.copy(PROFILE.email,"Email copied");
  const groups=[
    ["Embedded & electronics",["ESP32","Arduino","PCB design","I²C","SystemVerilog"]],
    ["Programming & data",["C++","Python","JavaScript","SQL","WebAssembly"]],
    ["Manufacturing & CAD",["G-code","AutoCAD","ProNest","Mastercam","Onshape"]],
    ["Engineering analysis",["SPICE","Circuit simulation","Signal processing","Numerical methods","Testing"]]
  ];
  groups.forEach(([name,tags])=>$("#skill-groups").append(h("section",{class:"skill-group"},h("h3",{},name),h("p",{},tags.join(" · ")))));
  const selected=[
    ["modular-box-fan",[["164 × 164","Face (mm)"],["8","Mounting magnets"],["5 mm","Maximum grille opening"]]],
    ["mini-spice",[["112","Test cases"],["3","Analysis modes"],["WASM","Browser target"]]],
    ["cnc-tool-wear",[["800 Hz","Sampling rate"],["512 samples","Per window"],["ESP32","On-device processing"]]],
    ["led-matrix",[["27","Addressable LEDs"],["3 × 3 × 3","Cube geometry"],["12","Multiplexed GPIO pins"]]]
  ];
  for(const [slug,stats] of selected){
    const p=PROJECTS.find(p=>p.slug===slug);
    if(!p) continue;
    const fig=p.figures?.find(f=>f.type==="image"&&f.src);
    const art=h("div",{class:"featured-art "+(fig?"real-image":"diagram")});
    if(fig)art.append(h("img",{src:p.slug==="modular-box-fan"?"img/boxfan-28.png":p.cover||fig.src,alt:p.slug==="modular-box-fan"?"Exploded CAD assembly of the box fan":fig.caption||p.title,loading:"lazy",decoding:"async"}));
    else {
      const drawing=h("div",{class:"feature-drawing","aria-hidden":"true"});
      if(slug==="mini-spice"){
        drawing.innerHTML='<svg viewBox="0 0 360 200"><g fill="none" stroke="#9e97b1" opacity=".4" stroke-width="0.6">'+Array.from({length:9},(_,i)=>'<path d="M22 '+(22+i*19)+'H342"/>').join("")+Array.from({length:17},(_,i)=>'<path d="M'+(22+i*20)+' 22V174"/>').join("")+'</g><g fill="none" stroke-width="1.8">'+[["#a78bfa",0],["#6dc7ac",1],["#d4a365",2]].map(([c,j])=>'<path stroke="'+c+'" d="'+Array.from({length:301},(_,i)=>{let t=i/300;return (i?"L":"M")+(22+t*320).toFixed(1)+" "+(98-Math.sin(t*25+j*.7)*69*Math.exp(-t*(2+j*.7))).toFixed(1)}).join("")+'"/>').join("")+'</g><text x="22" y="15" fill="#bcb4d1" font-size="9">v(t) · illustrative transient response</text><text x="318" y="188" fill="#bcb4d1" font-size="9">time</text></svg>';
      } else drawing.innerHTML=MOTIFS[slug]||"";
      art.append(drawing,h("span",{class:"art-caption"},"Technical illustration"));
    }
    const href="project.html?p="+encodeURIComponent(slug);
    const card=h("article",{class:"featured-project"},
      h("a",{href,class:"featured-media","aria-label":"View "+p.title},art),
      h("div",{class:"featured-copy"},
        h("div",{class:"feature-meta"},p.type==="hardware"?"Hardware":"Software"," · ",p.status||"Project"),
        h("h3",{},h("a",{href},p.title)),
        h("p",{},p.summary||p.tagline),
        h("dl",{class:"feature-stats"},stats.map(([v,l])=>h("div",{},h("dt",{},v),h("dd",{},l)))),
        h("div",{class:"project-tags"},(p.tags||[]).slice(0,4).map(t=>h("span",{},t))),
        h("div",{class:"feature-links"},h("a",{href,class:"feature-read"},"Read case study →"),p.links?.[0]?h("a",{href:p.links[0].href},p.links[0].label+" ↗"):null)
      )
    );
    card.addEventListener("click",e=>{if(!e.target.closest("a")&&!getSelection()?.toString())location.href=href});
    $("#featured-work").append(card);
  }
})();
