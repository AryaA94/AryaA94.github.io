// Original procedural game audio. No music or external assets.
// Audio starts only on user interaction and preferences stay on this device.
window.RoomAudio = (() => {
  const get = k => { try{return localStorage.getItem(k)}catch{return null} };
  const put = (k,v) => {try{localStorage.setItem(k,v)}catch{}};
  let ctx, master, fx, ambience, noise, hum, rain, raining=false;
  let effects=get("arya-room-fx")!=="off", ambient=get("arya-room-ambient")!=="off";
  function unlock(){
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      try{
        ctx=new Audio();master=ctx.createGain();fx=ctx.createGain();ambience=ctx.createGain();
        master.gain.value=.47;fx.connect(master);ambience.connect(master);master.connect(ctx.destination);
        const n=ctx.sampleRate*2;noise=ctx.createBuffer(1,n,ctx.sampleRate);
        const data=noise.getChannelData(0);for(let i=0;i<n;i++)data[i]=Math.random()*2-1;
        const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;
        const band=ctx.createBiquadFilter();band.type="lowpass";band.frequency.value=2800;
        rain=ctx.createGain();rain.gain.value=0;src.connect(band).connect(rain).connect(ambience);src.start();
        const fan=ctx.createBufferSource();fan.buffer=noise;fan.loop=true;
        const low=ctx.createBiquadFilter();low.type="lowpass";low.frequency.value=155;
        hum=ctx.createGain();hum.gain.value=.067;fan.connect(low).connect(hum).connect(ambience);fan.start(.1);
      }catch{ctx=null;return}
    }
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    mix();
  }
  function mix(){
    if(!ctx)return;const t=ctx.currentTime;
    fx.gain.setTargetAtTime(effects?1:0,t,.03);
    ambience.gain.setTargetAtTime(ambient&&!document.hidden?1:0,t,.15);
    rain.gain.setTargetAtTime(raining?.12:0,t,.35);
    hum.gain.setTargetAtTime(raining?.025:.067,t,.35);
  }
  function thump({length=.10,frequency=520,volume=.12,kind="bandpass",q=.7}={}){
    if(!ctx||!effects||ctx.state!=="running")return;
    const t=ctx.currentTime,source=ctx.createBufferSource();source.buffer=noise;source.playbackRate.value=.87+Math.random()*.26;
    const filter=ctx.createBiquadFilter();filter.type=kind;filter.frequency.value=frequency;filter.Q.value=q;
    const env=ctx.createGain();env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(volume,t+.006);env.gain.exponentialRampToValueAtTime(.0001,t+length);
    source.connect(filter).connect(env).connect(fx);source.start(t,Math.random()*1.2);source.stop(t+length+.015);
  }
  function step(carpet){thump({length:carpet?.075:.11,frequency:carpet?720:380,volume:carpet?.08:.17,kind:"lowpass"});if(!carpet)thump({length:.032,frequency:1400,volume:.035});}
  function click(type="ui"){thump(type==="paper"?{length:.20,frequency:1900,volume:.075}:type==="relay"?{length:.045,frequency:2200,volume:.18,q:1.4}:{length:.044,frequency:1100,volume:.09});}
  function set(k,v){if(k==="fx")effects=v;else ambient=v;put(k==="fx"?"arya-room-fx":"arya-room-ambient",v?"on":"off");mix()}
  document.addEventListener("visibilitychange",mix);
  return {unlock,step,click,set,weather:v=>{raining=v;mix()},get effects(){return effects},get ambient(){return ambient}};
})();
