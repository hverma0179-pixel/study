import test from 'node:test';
import assert from 'node:assert/strict';
import { askCloudflare } from '../src/process.js';

test('Cloudflare response formats and quota messages',async()=>{
  const original=globalThis.fetch;
  const oldId=process.env.CLOUDFLARE_ACCOUNT_ID,oldToken=process.env.CLOUDFLARE_API_TOKEN;
  process.env.CLOUDFLARE_ACCOUNT_ID='example';
  process.env.CLOUDFLARE_API_TOKEN='example';
  const topics=[{title:'Energy',bullets:['Energy can be transferred.'],questions:[]}];
  const context={grade:'10',board:'MP Board',subject:'Science',language:'English'};
  try{
    globalThis.fetch=async(_url,options)=>{
      const body=JSON.parse(options.body);
      assert.equal(body.response_format.type,'json_schema');
      return Response.json({success:true,result:{response:topics && JSON.stringify({topics})}});
    };
    assert.deepEqual(await askCloudflare('Energy can be transferred.',context),topics);
    globalThis.fetch=async()=>new Response('',{status:429});
    await assert.rejects(()=>askCloudflare('Energy',context),/quota/);
  }finally{
    globalThis.fetch=original;
    if(oldId===undefined)delete process.env.CLOUDFLARE_ACCOUNT_ID;else process.env.CLOUDFLARE_ACCOUNT_ID=oldId;
    if(oldToken===undefined)delete process.env.CLOUDFLARE_API_TOKEN;else process.env.CLOUDFLARE_API_TOKEN=oldToken;
  }
});
