(() => {
  const frame=document.querySelector("#bench"), note=document.querySelector("#bench-note");
  const machine=document.querySelector("#machine"), link=document.querySelector("#case-link");
  const buttons=[...document.querySelectorAll("[data-part]")];
  const send=data=>frame.contentWindow.postMessage(data,location.origin);
  let active="", phase="", visible=true;
  const find=slug=>window.PROJECTS.find(p=>p.slug===slug);
  const url=p=>"project.html?p="+encodeURIComponent(p.slug);
  function focus(slug){
    active=slug;
    const p=find(slug);
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.part===slug)));
    link.hidden=!p;
    if(p) link.href=url(p);
    note.textContent=p?p.title:"Select a dot to open a project";
    if(phase) send({action:"focus",slug});
  }
  buttons.forEach(b=>b.onclick=()=>focus(active===b.dataset.part?"":b.dataset.part));
  machine.onclick=()=>{
    if(!phase){location.href="board.html?intro";return;}
    if(phase==="intro") send({action:"skip"});
    else {focus("");send({action:"replay"});}
  };
  addEventListener("message",e=>{
    if(e.origin!==location.origin||e.source!==frame.contentWindow) return;
    if(e.data?.fallback){
      frame.remove();
      document.querySelector(".transport").remove();
      document.querySelector(".studio").append(document.querySelector(".probe-lab .hero-visual"));
      document.querySelector(".probe-lab").remove();
      note.textContent="3D unavailable. Select a project below.";
      window.dispatchEvent(new Event("resize"));
      return;
    }
    const {phase:next,open}=e.data||{};
    if(next==="board"||next==="intro"){
      phase=next;
      machine.textContent=phase==="intro"?"Skip machining →":"↻ Replay machining";
      note.textContent=phase==="intro"?"CNC machining  /  PCB assembly":find(active)?.title||"Select a dot to open a project";
      send({visible});
      if(active && next==="board") send({action:"focus",slug:active});
    }
    if(find(open)) location.href=url(find(open));
    if(open==="about"||open==="contact") location.hash=open;
  });
  new IntersectionObserver(([entry])=>{
    if(!frame.isConnected)return;
    visible=entry.isIntersecting;
    if(visible&&!frame.hasAttribute("src")) frame.src=frame.dataset.src;
    if(phase) send({visible});
  }).observe(frame);
  document.querySelector("#all-work").textContent="All "+PROJECTS.length+" projects ↓";
  document.querySelector("#all-work").onclick=()=>AA.setTag(null);
})();
