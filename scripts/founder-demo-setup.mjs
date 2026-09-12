import { generateKeyPairSync,randomBytes,randomUUID } from 'node:crypto';
import { writeFileSync,existsSync,readFileSync,mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { Pool } from 'pg';
const require=createRequire(import.meta.url);
const {TokenService}=require('../dist/auth/token.service.js');
const {parseRuntimeConfig}=require('../dist/config/runtime-config.js');
const connectionString='postgresql://founder_test@127.0.0.1:55441/nf04_demo';
const admin=new Pool({connectionString:connectionString.replace('/nf04_demo','/postgres')});
try{if(!(await admin.query("SELECT 1 FROM pg_database WHERE datname='nf04_demo'")).rowCount)await admin.query('CREATE DATABASE nf04_demo');}
finally{await admin.end();}
const migration=spawnSync(process.execPath,['node_modules/tsx/dist/cli.mjs','src/database/migrate.ts'],
 {env:{...process.env,DATABASE_URL:connectionString},stdio:'inherit',windowsHide:true});
if(migration.status!==0)throw Error('Migration failed');
mkdirSync('tmp',{recursive:true});
const existing=existsSync('tmp/founder-demo.json')?JSON.parse(readFileSync('tmp/founder-demo.json','utf8')):null;
const owner=existing?.owner??randomUUID(),second=existing?.second??randomUUID(),candidate=existing?.candidate??randomUUID();
const keys=generateKeyPairSync('ed25519');
const env={
 NODE_ENV:'development',APP_ENV:'development',DATABASE_ENVIRONMENT:'development',PORT:'3044',HOST:'127.0.0.1',
 DATABASE_URL:connectionString,JWT_ISSUER:'https://synthetic.nexact.invalid',JWT_AUDIENCE:'nexact-platform',
 JWT_KEY_ID:'nf04-demo',JWT_PRIVATE_KEY_BASE64:keys.privateKey.export({format:'der',type:'pkcs8'}).toString('base64'),
 JWT_PUBLIC_KEY_BASE64:keys.publicKey.export({format:'der',type:'spki'}).toString('base64'),
 PASSWORD_PEPPER:randomBytes(48).toString('base64url'),
 FOUNDERS_REVIEWER_IDS:owner,FOUNDERS_ADMISSION_IDS:owner,FOUNDERS_OWNER_IDS:owner,FOUNDERS_SENSITIVE_IDS:second,
 FOUNDERS_VERIFIED_PERSON_IDS:candidate
};
writeFileSync('.env.founder-demo',Object.entries(env).map(([k,v])=>k+'='+v).join('\n')+'\n',{mode:0o600});
const tokens=new TokenService(parseRuntimeConfig(env));
const db=new Pool({connectionString});
const credentials={owner,second,candidate};
try{
 for(const [role,id]of Object.entries({owner,second,candidate})){
  await db.query(`INSERT INTO users(id,email_normalized,password_hash,status,created_at,updated_at)
   VALUES($1,$2,$3,'active',clock_timestamp(),clock_timestamp()) ON CONFLICT(id) DO NOTHING`,
   [id,id+'@nf04.invalid','synthetic-disabled-password']);
  const sid=randomUUID();
  await db.query(`INSERT INTO sessions(id,user_id,refresh_token_hash,token_family_id,created_at,last_seen_at,expires_at)
   VALUES($1,$2,$3,$4,clock_timestamp(),clock_timestamp(),clock_timestamp()+interval '8 hours')`,
   [sid,id,randomBytes(32).toString('hex'),randomUUID()]);
  credentials[role+'_token']=tokens.issueAccessToken(id,sid);
 }
 writeFileSync('tmp/founder-demo.json',JSON.stringify(credentials,null,2),{mode:0o600});
 console.log('Synthetic demo ready; no membership seeded. Private tokens: tmp/founder-demo.json. Start with node --env-file=.env.founder-demo dist/main.js');
}finally{await db.end();}
