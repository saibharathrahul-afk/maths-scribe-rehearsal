import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHelpServer} from './saathi.mjs';
async function withServer(options,run){const server=createHelpServer(options);await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await run(`http://127.0.0.1:${server.address().port}/api/saathi`);}finally{await new Promise(r=>server.close(r));}}
const post=(url,data)=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
test('missing or invalid credentials keep local help and reject private context',async()=>{
  await withServer({endpoint:'invalid',key:''},async url=>{
    assert.equal((await(await fetch(url)).json()).adapterConfigured,false);
    assert.deepEqual(await(await post(url,{topic:'start'})).json(),{mode:'local',replyId:'start'});
    assert.equal((await post(url,{topic:'fraction',target:'PRIVATE'})).status,400);
    assert.equal((await post(url,{topic:'unknown'})).status,400);
  });
});
test('configured adapter gets only approved topics and raw output cannot escape',async()=>{
  let received;
  await withServer({endpoint:'https://adapter.invalid',key:'test-private-key',fetchImpl:async(url,options)=>{received=JSON.parse(options.body);return new Response(JSON.stringify({replyId:'fraction',text:'LEAKED TARGET'}));}},async url=>{
    assert.deepEqual(await(await post(url,{topic:'fraction'})).json(),{mode:'ai',replyId:'fraction'});
    assert.deepEqual(received,{topic:'fraction',allowedReplyIds:['fraction']});
  });
});
test('wrong reply IDs, credentials and network failures fall back without provider body',async()=>{
  for(const fetchImpl of [async()=>new Response('{"replyId":"private-target"}'),async()=>new Response('SECRET',{status:401}),async()=>{throw new Error('SECRET');}]) {
    await withServer({endpoint:'https://adapter.invalid',key:'test-key',fetchImpl},async url=>{
      const r=await post(url,{topic:'audio'});assert.equal(r.status,503);assert(!(await r.text()).includes('SECRET'));
    });
  }
});
