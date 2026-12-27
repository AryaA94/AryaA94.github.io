module.exports = async (req,res) => {
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="POST") return res.status(405).end();
  const {UPSTASH_REDIS_REST_URL:url,UPSTASH_REDIS_REST_TOKEN:token}=process.env;
  if(!url||!token) return res.status(204).end();
  try {
    const r=await fetch(url,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(["INCR","portfolio:visits"]),signal:AbortSignal.timeout(2200)});
    if(r.ok) {
      const {result}=await r.json();
      if(Number.isSafeInteger(result)) return res.json({count:result});
    }
  } catch {}
  res.status(204).end();
};
