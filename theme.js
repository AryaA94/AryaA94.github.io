(() => {
  const root=document.documentElement;
  try { root.dataset.theme=localStorage.getItem("aa-theme")==="dark"?"dark":"light"; } catch {root.dataset.theme="light";}
  addEventListener("DOMContentLoaded",()=>{
    const b=document.querySelector("#theme-toggle");
    if(!b)return;
    const sync=()=>{
      const dark=root.dataset.theme==="dark";
      b.textContent=dark?"☀ Light":"☾ Dark";
      b.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");
      b.setAttribute("aria-pressed",String(dark));
    };
    sync();
    b.onclick=()=>{
      root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
      try{localStorage.setItem("aa-theme",root.dataset.theme)}catch{}
      sync();
      // existing Lab canvases pick up the new palette on resize
      dispatchEvent(new Event("resize"));
    };
  });
})();
