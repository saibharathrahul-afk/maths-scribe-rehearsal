import http from 'node:http';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const catalog=JSON.parse(fs.readFileSync(new URL('../src/content/saathi.json',import.meta.url),'utf8'));
export function createHelpServer({endpoint=process.env.SAATHI_ADAPTER_URL,key=process.env.SAATHI_ADAPTER_KEY,fetchImpl=fetch}={}) {
  let configured=false;
  try { configured=Boolean(endpoint && key && new URL(endpoint).protocol==='https:'); } catch { /* Stay in local mode for invalid configuration. */ }
  let windowStart=Date.now(), requests=0;
  return http.createServer(async(req,res)=>{
    const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
    if(req.url!=='/api/saathi') return send(404,{error:'Not found'});
    if(req.method==='GET') return send(200,{mode:'local',adapterConfigured:configured});
    if(req.method!=='POST') return send(405,{error:'Method not allowed'});
    if(Date.now()-windowStart>60000){windowStart=Date.now();requests=0;}
    if(++requests>30) return send(429,{mode:'local',error:'Try local help'});
    try {
      let body='';
      for await(const chunk of req){body+=chunk;if(body.length>1024) return send(413,{error:'Request too large'});}
      const data=JSON.parse(body);
      // Strict allowlist: reject all extra fields; never accept raw questions,
      // session context, exercise IDs, targets, transcripts or recordings.
      if(!data || Object.keys(data).length!==1 || typeof data.topic!=='string' || !Object.hasOwn(catalog,data.topic)) return send(400,{error:'Expected a help topic only'});
      if(!configured || data.topic==='privacy') return send(200,{mode:'local',replyId:data.topic});
      const response=await fetchImpl(endpoint,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({topic:data.topic,allowedReplyIds:[data.topic]}),signal:AbortSignal.timeout(6000)});
      if(!response.ok) throw new Error('Adapter failed');
      const text=await response.text();
      if(text.length>4096) throw new Error('Invalid adapter response');
      const result=JSON.parse(text);
      // Raw model text never reaches the user, even on a successful response.
      if(result.replyId!==data.topic) throw new Error('Unapproved reply');
      return send(200,{mode:'ai',replyId:data.topic});
    } catch {return send(503,{mode:'local',error:'Optional AI unavailable. Use local help.'});}
  });
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) createHelpServer().listen(8090,'0.0.0.0');
