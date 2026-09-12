import { describe,it,expect } from 'vitest';
import Fastify from 'fastify';
import { trustedProxy } from '../src/config/trusted-proxy';
describe('Trusted proxy boundary',()=>{
 it('rejects unrestricted proxy configuration',()=>{
  for(const value of ['true','*','0.0.0.0/0','::/0','127.0.0.1/33','host.invalid'])expect(()=>trustedProxy(value)).toThrow();
 });
 it('does not trust spoofed forwarding by default',async()=>{
  const app=Fastify({trustProxy:trustedProxy()});app.get('/',r=>({ip:r.ip}));
  try{const r=await app.inject({url:'/',remoteAddress:'203.0.113.10',headers:{'x-forwarded-for':'1.2.3.4'}});
   expect(r.json<{ip:string}>().ip).toBe('203.0.113.10');}finally{await app.close();}
 });
 it('trusts forwarding only from configured ingress',async()=>{
  const app=Fastify({trustProxy:trustedProxy('10.0.0.1/32')});app.get('/',r=>({ip:r.ip}));
  try{
   const allowed=await app.inject({url:'/',remoteAddress:'10.0.0.1',headers:{'x-forwarded-for':'1.2.3.4'}});
   expect(allowed.json<{ip:string}>().ip).toBe('1.2.3.4');
   const denied=await app.inject({url:'/',remoteAddress:'203.0.113.10',headers:{'x-forwarded-for':'1.2.3.4'}});
   expect(denied.json<{ip:string}>().ip).toBe('203.0.113.10');
  }finally{await app.close();}
 });
});
