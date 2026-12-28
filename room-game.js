(() => {
"use strict";
const $=s=>document.querySelector(s),canvas=$("#game"),g=canvas.getContext("2d"),panel=$("#panel"),inner=$("#panel-inner"),audio=window.RoomAudio;
const W=384,H=240,scale=2,cell=4,cols=W/cell,rows=H/cell;
g.imageSmoothingEnabled=false;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const art=new Image(),bg=document.createElement("canvas");bg.width=768;bg.height=480;
const bgc=bg.getContext("2d");bgc.imageSmoothingEnabled=false;
let ready=false,weather=1,tone=1,near=-1,heading="down",path=[],destination=null,drag=false,dragTime=0,last=0,walk=0,distance=0,x=193,y=176,vx=0,vy=0,lamp=true;
const keys=new Set(), buttons=[];
const spots=[
 {name:"Window",pin:[49,33],at:[73,111],text:"A little change of scenery.",links:[]},
 {name:"Computer",pin:[143,57],at:[143,109],text:"A few things I've built for the browser.",links:[["Play Westerndle","https://westerndle.onrender.com"],["Try mini-spice","https://aryaa94.github.io/mini-spice/"],["Arcadia","project.html?p=arcadia"]]},
 {name:"Racing poster",pin:[206,40],at:[207,103],text:"Engineering outside the classroom: Western Formula Racing.",links:[["Rear wing swan mount","project.html?p=wfr-swan-mount"],["Experience","index.html#log"]]},
 {name:"Corkboard",pin:[246,39],at:[246,103],text:"My engineering studies and manufacturing experience.",links:[["Experience","index.html#log"],["About me","index.html#about"]]},
 {name:"Workbench",pin:[319,67],at:[319,108],text:"Explore the 3D board, run a machining simulation, or try the circuit tools.",links:[["Enter workbench","board.html?explore"],["Engineering lab","index.html#lab"],["LED cube project","project.html?p=led-matrix"]]},
 {name:"Bookshelf",pin:[361,178],at:[329,185],text:"The details behind my engineering projects.",links:[["All projects","index.html#projects"],["Archived work","index.html#archive"]]},
 {name:"Bedside lamp",pin:[15,171],at:[72,190],text:"Make the room a little cozier.",links:[]}
];
// Collision rectangles correspond to solid furniture on the original art.
const obstacles=[[3,67,65,196],[0,169,45,223],[92,72,192,99],[257,66,383,100],[341,140,384,226]];
function clear(px,py){
  if(px<8||px>376||py<90||py>231)return false;
  return !obstacles.some(([l,t,r,b])=>px>l-5&&px<r+5&&py>t-2&&py<b+5);
}
function nearest(px,py){
 let best=Infinity,result=null;
 const cx=Math.max(0,Math.min(cols-1,Math.round(px/cell))),cy=Math.max(0,Math.min(rows-1,Math.round(py/cell)));
 for(let r=0;r<=18&&result===null;r++)for(let j=Math.max(0,cy-r);j<=Math.min(rows-1,cy+r);j++)for(let i=Math.max(0,cx-r);i<=Math.min(cols-1,cx+r);i++){
   if(!clear(i*cell,j*cell))continue;
   const d=(i*cell-px)**2+(j*cell-py)**2;if(d<best){best=d;result=j*cols+i}
 }return result;
}
function coords(n){return [(n%cols)*cell,Math.floor(n/cols)*cell]}
function clearLine(ax,ay,bx,by){
 const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/2));
 for(let i=0;i<=n;i++)if(!clear(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false;return true
}
function route(px,py){
 const start=nearest(x,y),end=nearest(px,py);
 if(start===null||end===null)return [];
 const endPos=coords(end);
 if(clearLine(x,y,...endPos))return [endPos];
 const prev=new Int32Array(cols*rows).fill(-1),queue=new Int32Array(cols*rows);let head=0,tail=0;
 queue[tail++]=start;prev[start]=start;
 while(head<tail&&prev[end]<0){const cur=queue[head++],i=cur%cols,j=Math.floor(cur/cols);
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const a=i+di,b=j+dj;if(a<0||b<0||a>=cols||b>=rows)continue;
   const n=b*cols+a;if(prev[n]>=0||!clear(a*cell,b*cell)||!(di&&dj?clear(a*cell,j*cell)&&clear(i*cell,b*cell):true))continue;
   prev[n]=cur;queue[tail++]=n;
  }
 }
 if(prev[end]<0)return [];
 const raw=[];for(let n=end;n!==start;n=prev[n])raw.push(coords(n));raw.push(coords(start));raw.reverse();
 const simple=[];let ax=x,ay=y,k=0;
 while(k<raw.length){let j=raw.length-1;while(j>k&&!clearLine(ax,ay,...raw[j]))j--;const p=raw[j];simple.push(p);[ax,ay]=p;k=j+1}
 return simple
}
function setWeather(m){
 weather=m;$("#sky").textContent=["Day ☀","Dusk ☾","Rain ☂"][m];audio.weather(m===2);
}
function button(text,fn,cls=""){const b=document.createElement("button");b.type="button";b.textContent=text;b.className=cls;b.addEventListener("click",fn);return b}
function stop(){path=[];destination=null;keys.clear();vx=vy=0;drag=false}
function show(i){
 audio.unlock();audio.click(i===3?"paper":i===4||i===6?"relay":"ui");stop();
 const spot=spots[i];inner.replaceChildren();
 const h=document.createElement("h2");h.id="panel-title";h.textContent=spot?.name||"Explore room";inner.append(h);
 const p=document.createElement("p");p.textContent=spot?.text||"Choose an object to walk over to.";inner.append(p);
 if(!spot){spots.forEach((s,i)=>inner.append(button(s.name,()=>{panel.close();visit(i)})))}
 else if(i===0){const row=document.createElement("div");row.className="menu-row";["Day","Dusk","Rain"].forEach((label,n)=>row.append(button(label,()=>{setWeather(n);audio.click();panel.close()})));inner.append(row)}
 else if(i===6){inner.append(button(lamp?"Switch lamp off":"Switch lamp on",()=>{lamp=!lamp;audio.click("relay");panel.close()}))}
 else for(const [label,href] of spot.links){let a=document.createElement("a");a.textContent=label+" ↗";a.href=href;if(href.startsWith("https:")){a.target="_blank";a.rel="noopener noreferrer"}inner.append(a)}
 inner.append(button("Back to room",()=>panel.close(),"close"));
 if(!panel.open)panel.showModal()
}
function visit(i){if(!ready)return;audio.unlock();keys.clear();audio.click();destination=i;path=route(...spots[i].at);if(!path.length)show(i)}
spots.forEach((s,i)=>{const b=button("",()=>visit(i),"spot");b.setAttribute("aria-label",s.name);b.style.left=s.pin[0]/W*100+"%";b.style.top=s.pin[1]/H*100+"%";$("#hotspots").append(b);buttons.push(b)});
$("#use").onclick=()=>show(near);
$("#sky").onclick=()=>{audio.unlock();audio.click();setWeather((weather+1)%3)};
$("#audio").onclick=()=>{
 audio.unlock();stop();inner.replaceChildren();const title=document.createElement("h2");title.id="panel-title";title.textContent="Sound";inner.append(title);
 for(const [key,label,value] of [["fx","Footsteps and interaction sounds",audio.effects],["ambient","Room ambience and rain",audio.ambient]]){
  const l=document.createElement("label"),input=document.createElement("input");input.type="checkbox";input.checked=value;input.onchange=()=>{audio.set(key,input.checked);audio.click()};l.append(input,document.createTextNode(label));inner.append(l)
 }
 inner.append(button("Back to room",()=>panel.close(),"close"));panel.showModal()
};
panel.addEventListener("close",()=>{keys.clear();drag=false;vx=vy=0;last=performance.now()});
function steer(e,force=false){
 if(!ready||panel.open)return;
 const r=canvas.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,py=(e.clientY-r.top)*H/r.height;
 if(!force&&performance.now()-dragTime<90)return;dragTime=performance.now();
 destination=null;path=route(px,py)
}
canvas.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;audio.unlock();canvas.setPointerCapture(e.pointerId);drag=true;keys.clear();steer(e,true)});
canvas.addEventListener("pointermove",e=>{if(drag)steer(e)});
canvas.addEventListener("pointerup",()=>drag=false);canvas.addEventListener("lostpointercapture",()=>drag=false);
const movement=["w","a","s","d","arrowup","arrowleft","arrowdown","arrowright"];
addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();
 if(panel.open||e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(k==="e"&&!e.repeat){e.preventDefault();show(near)}
 if(movement.includes(k)){audio.unlock();e.preventDefault();if(!e.repeat){keys.add(k);path=[];destination=null}}
});
addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
addEventListener("blur",()=>{keys.clear();drag=false;vx=vy=0});
document.addEventListener("visibilitychange",()=>{last=performance.now();if(document.hidden){keys.clear();drag=false;vx=vy=0}});
function rect(px,py,w,h,color){g.fillStyle=color;g.fillRect(Math.round(px),Math.round(py),w,h)}
function sprite(){
 const lx=Math.round(x),ly=Math.round(y),phase=Math.floor(walk/3.5)%4,bob=phase%2,step=vx||vy?(phase===1?1:phase===3?-1:0):0;
 g.save();g.translate(lx,ly);
 rect(-7,-2,14,3,"#150d1c75");rect(-5,-3,10,5,"#1c13276a");
 if(heading==="left")g.scale(-1,1);
 const side=heading==="left"||heading==="right",back=heading==="up";
 // Legs, shoes, hoodie, face, layered hair. One world pixel per art pixel.
 for(const sign of [-1,1]){let off=side?sign*step*2:sign*step;rect(sign*3-2+off,-10,5,7,"#252841");rect(sign*3-1+off,-9,3,5,"#546783");rect(sign*3-2+off,-3,6,3,"#211d29");rect(sign*3-1+off,-3,5,2,"#efdfce")}
 g.translate(0,-bob);
 rect(-7,-21,14,12,"#282433");rect(-5,-22,10,12,"#464153");rect(-4,-20,8,7,"#524b5a");rect(-5,-11,10,2,"#292533");
 if(!back&&!side){rect(-3,-19,6,2,"#777080");rect(-2,-17,1,4,"#c6b9a9");rect(2,-17,1,4,"#c6b9a9");rect(-3,-13,6,2,"#353142")}
 for(const sign of [-1,1]){rect(sign*6-2,-20-sign*step,4,8,"#302a3a");rect(sign*6-1,-14-sign*step,3,3,"#c98157")}
 rect(-6,-33,12,12,"#2d2430");rect(-5,-32,10,11,back?"#352a32":"#b76b48");
 if(!back){rect(-4,-30,8,7,"#e4a06d");rect(-5,-27,2,4,"#c58059");rect(4,-27,2,4,"#c58059");if(side){rect(3,-27,1,2,"#3d2c39");rect(5,-25,2,1,"#e4a06d")}else{rect(-3,-27,1,2,"#382a35");rect(3,-27,1,2,"#382a35");rect(-1,-24,3,1,"#ad5b4a")}}
 rect(-7,-36,12,6,"#292331");rect(-5,-38,8,4,"#352837");rect(-8,-34,4,8,"#292331");rect(3,-34,4,5,"#292331");rect(-4,-35,7,2,"#65505a");rect(-5,-33,5,1,"#4c3d4e");
 if(back)rect(-6,-30,12,7,"#292331");
 g.restore()
}
function draw(t,dt){
 g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
 g.drawImage(bg,0,0,W,H);
 // Smooth changes between three lighting moods. Rain is clipped to the windowpanes.
 tone+=(weather-tone)*Math.min(1,dt*3.5);
 if(tone<.99){g.fillStyle="rgba(242,199,142,"+((1-tone)*.12)+")";g.fillRect(0,0,W,H)}
 else if(tone>1.01){g.fillStyle="rgba(43,60,98,"+((tone-1)*.22)+")";g.fillRect(0,0,W,H)}
 if(weather===2){g.save();g.beginPath();g.rect(29,10,46,43);g.clip();for(let i=0;i<20;i++){const z=reduced?0:t*.012;rect(29+(i*13)%45,10+(i*11+z)%43,1,4,"#b8e7fb6b")}g.restore()}
 if(!lamp){rect(6,165,19,14,"#252238a0")}
 if(!reduced){const opacity=.13+.03*Math.sin(t*.004);g.fillStyle="rgba(122,194,255,"+opacity+")";g.fillRect(114,41,25,13);g.fillRect(147,41,26,13);rect(359,58+Math.sin(t*.006)*2,2,3,"#b6daff")}
 // Destination feedback only while walking.
 if(path.length&&destination===null){const [px,py]=path[path.length-1];g.strokeStyle="#ffe9b599";g.lineWidth=.8;g.beginPath();g.arc(px,py,4,0,Math.PI*2);g.stroke()}
 sprite();
}
function move(dt){
 if(panel.open||!ready)return;
 const k=(a,b)=>+(keys.has(a)||keys.has(b));
 let dx=k("d","arrowright")-k("a","arrowleft"),dy=k("s","arrowdown")-k("w","arrowup");
 let auto=path.length>0&&!keys.size;
 if(auto){dx=path[0][0]-x;dy=path[0][1]-y;if(Math.hypot(dx,dy)<2){[x,y]=path.shift();if(!path.length){vx=vy=0;if(destination!==null){const dest=destination;destination=null;show(dest)}return}dx=path[0][0]-x;dy=path[0][1]-y}}
 const len=Math.hypot(dx,dy),speed=auto?92:79;
 const sx=len?dx/len*speed:0,sy=len?dy/len*speed:0;
 const smoothing=Math.min(1,dt*(len?19:25));vx+=(sx-vx)*smoothing;vy+=(sy-vy)*smoothing;
 if(Math.abs(vx)+Math.abs(vy)<.4)vx=vy=0;
 let nx=x+vx*dt,ny=y+vy*dt;
 if(auto&&Math.hypot(dx,dy)<Math.hypot(vx*dt,vy*dt)){nx=path[0][0];ny=path[0][1]}
 const ox=x,oy=y;
 if(clear(nx,y))x=nx;else vx=0;
 if(clear(x,ny))y=ny;else vy=0;
 const moved=Math.hypot(x-ox,y-oy);
 if(moved>.05){heading=Math.abs(vx)>Math.abs(vy)?vx<0?"left":"right":vy<0?"up":"down";walk+=moved;distance+=moved;if(distance>=13){distance%=13;audio.step(x>108&&x<273&&y>110&&y<198)}}
 else if(!len){walk=0;distance=0}
 if(auto&&moved<.001&&len>=2){const end=path[path.length-1];path=route(...end);vx=vy=0}
 let best=Infinity,n=-1;spots.forEach((s,i)=>{const d=Math.hypot(x-s.at[0],y-s.at[1]);if(d<20&&d<best){best=d;n=i}});
 if(n!==near){near=n;buttons.forEach((b,i)=>b.classList.toggle("near",i===near));$("#use").textContent=near<0?"Explore room":"Interact · "+spots[near].name;$("#prompt").hidden=near<0;if(near>=0)$("#prompt span").textContent=spots[near].name}
}
function tick(t){
 requestAnimationFrame(tick);
 if(document.hidden||!ready){last=t;return}
 const dt=Math.min(.06,Math.max(.001,(t-(last||t))/1000));last=t;
 move(dt);draw(t,dt)
}
art.onload=()=>{bgc.drawImage(art,0,0,768,480);ready=true;$("#loading").hidden=true;last=performance.now();requestAnimationFrame(tick)};
art.onerror=()=>{$("#loading").textContent="Room artwork could not load. Return to the portfolio and try again."};
art.src="img/room-art.webp?v=1";
})();
