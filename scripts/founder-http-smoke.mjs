import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const c=JSON.parse(readFileSync('tmp/founder-demo.json','utf8'));
const base='http://127.0.0.1:3044/v1';
let passed=0;
async function req(path,body,role='owner',key=randomUUID(),expected=body===undefined?200:201){
 const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{...(role?{Authorization:'Bearer '+c[role+'_token']}:{}),'Content-Type':'application/json','Idempotency-Key':key},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const result=await r.json();assert.equal(r.status,expected,JSON.stringify(result));return result;
}
await req('/admin/founders',undefined,null,undefined,401);passed++;
await req('/admin/founders',undefined,'candidate',undefined,403);passed++;
await req('/admin/founders/configuration',{applications_enabled:true,admissions_enabled:true});
const a=await req('/admin/founders/applications',{subject_id:c.candidate});
await req('/admin/founders/reviews',{application_id:a.application_id,outcome:'ELIGIBLE',policy_version:'synthetic-v1',requirements_satisfied:true,reason:'Synthetic test only',expected_version:0});
const h=await req('/admin/founders/holds',{});
const input={application_id:a.application_id,hold_id:h.id};
await req('/admin/founders/admissions',{...input,ordinal:99},'owner',undefined,422);passed++;
const key=randomUUID();const m=await req('/admin/founders/admissions',input,'owner',key);
assert.equal(m.number,1);passed++;
assert.deepEqual(await req('/admin/founders/admissions',input,'owner',key),m);passed++;
assert.equal((await req('/founders/me',undefined,'candidate'))[0].id,m.membership_id);passed++;
for(const [action,state,version]of [['SUSPEND','SUSPENDED',0],['RESTORE','ACTIVE',1]]){
 const p=await req('/admin/founders/transitions',{membership_id:m.membership_id,action,reason:'Synthetic lifecycle test',expected_version:version});
 const result=await req('/admin/founders/approvals/'+p.action_id,{},'second');assert.equal(result.state,state);passed++;
}
const cap=await req('/admin/founders/capacity');assert.equal(cap.committed,1);assert.equal(cap.available,99);assert.equal(cap.integrity,true);passed++;
const list=await req('/admin/founders');assert.ok(list.audit.some(e=>e.action==='founders.admitted'));passed++;
await req('/admin/founders/configuration',{applications_enabled:false,admissions_enabled:false});
console.log(`HTTP E2E: ${passed} PASS / 0 FAIL / 0 SKIP; synthetic 001; admissions paused.`);
