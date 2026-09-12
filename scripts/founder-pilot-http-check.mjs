// Read-only candidate smoke; tokens come from the existing secret channel, never command arguments.
const base=process.env.PILOT_URL;
if(!base||new URL(base).protocol!=='https:'||process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('Verified HTTPS PILOT_URL required');
if(!process.env.PILOT_REVIEW_TOKEN||!process.env.PILOT_UNPRIVILEGED_TOKEN)throw Error('Real candidate test-session tokens required through secure environment');
const checks={};
async function get(path,token){
 return fetch(base.replace(/\/$/,'')+'/v1'+path,{headers:token?{Authorization:'Bearer '+token}:{},redirect:'error',signal:AbortSignal.timeout(15000)});
}
checks.health=(await get('/health/ready')).status===200;
checks.admin_shell=(await get('/founders/admin')).status===200;
checks.unauthenticated_401=(await get('/admin/founders')).status===401;
checks.unprivileged_403=(await get('/admin/founders',process.env.PILOT_UNPRIVILEGED_TOKEN)).status===403;
const response=await get('/admin/founders/capacity',process.env.PILOT_REVIEW_TOKEN);
checks.authorized=response.status===200;
if(response.status===200){const c=await response.json();checks.empty_and_paused=c.integrity===true&&c.committed===0&&c.active_holds===0&&c.available===100&&c.applications_enabled===false&&c.admissions_enabled===false;}
console.log(JSON.stringify({checks,status:Object.values(checks).every(Boolean)?'PASS':'FAIL'},null,2));
if(!Object.values(checks).every(Boolean))process.exitCode=1;
