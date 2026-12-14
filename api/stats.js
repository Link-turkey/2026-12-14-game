const ORIGIN=process.env.UPSTASH_REDIS_REST_URL;
const TOKEN=process.env.UPSTASH_REDIS_REST_TOKEN;
const PREFIX="bread-island:";
async function redis(commands){
 const r=await fetch(ORIGIN,{method:"POST",headers:{Authorization:"Bearer "+TOKEN,"Content-Type":"application/json"},body:JSON.stringify(commands)});
 if(!r.ok)throw new Error("Redis request failed");
 return r.json();
}
function dateKey(date=new Date()){
 return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
}
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 if(!ORIGIN||!TOKEN)return res.status(503).json({error:"stats_unconfigured"});
 if(req.method==="POST"){
  let body=req.body;
  if(typeof body==="string"){try{body=JSON.parse(body)}catch{return res.status(400).json({error:"invalid_json"})}}
  if(body?.type==="visit"){
   const visitor=String(body.visitor||"");
   if(!/^[0-9a-f-]{36}$/i.test(visitor))return res.status(400).json({error:"invalid_visitor"});
   await redis([["INCR",PREFIX+"visits"],["INCR",PREFIX+"day:"+dateKey()],["PFADD",PREFIX+"unique",visitor]]);
   return res.status(202).json({ok:true});
  }
  if(body?.type==="duration"){
   const seconds=Math.max(0,Math.min(86400,Math.floor(Number(body.seconds)||0)));
   if(seconds)await redis([["INCRBY",PREFIX+"duration_sum",String(seconds)],["INCR",PREFIX+"duration_count"]]);
   return res.status(202).json({ok:true});
  }
  return res.status(400).json({error:"invalid_event"});
 }
 if(req.method==="GET"){
  const keys=Array.from({length:7},(_,i)=>{const d=new Date(Date.now()-i*86400000);return PREFIX+"day:"+dateKey(d)});
  const values=(await redis([["GET",PREFIX+"visits"],["PFCOUNT",PREFIX+"unique"],["GET",PREFIX+"duration_sum"],["GET",PREFIX+"duration_count"],...keys.map(k=>["GET",k])])).map(x=>x.result);
  const [visits,unique,sum,count,...daily]=values.map(x=>Number(x)||0);
  return res.status(200).json({visits,unique,average:count?Math.round(sum/count):0,today:daily[0]||0,days:daily.map((n,i)=>({date:dateKey(new Date(Date.now()-i*86400000)),visits:n}))});
 }
 res.setHeader("Allow","GET, POST");return res.status(405).json({error:"method_not_allowed"});
}

