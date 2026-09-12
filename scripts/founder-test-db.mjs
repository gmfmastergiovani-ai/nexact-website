import { Pool } from 'pg';
const connectionString=process.env.DATABASE_URL;
if(!connectionString)throw Error('DATABASE_URL required');
const u=new URL(connectionString);
const database=u.pathname.slice(1);
const local=['127.0.0.1','localhost'].includes(u.hostname)&&u.port==='55441'&&database==='nf04_test';
const shared=Boolean(process.env.PILOT_ENVIRONMENT_ID)&&
 process.env.FOUNDERS_TEST_DATABASE_CONFIRMATION==='DESTROY_ISOLATED_FOUNDERS_TEST_DATABASE'&&
 database.endsWith('_founders_test')&&database.length>'_founders_test'.length;
if(!local&&!shared)throw Error('Refusing: target must be local nf04_test or an explicitly confirmed isolated *_founders_test database');
const root=new URL(connectionString);root.pathname='/postgres';
const pool=new Pool({connectionString:root.href});
try{
 const exists=await pool.query('SELECT 1 FROM pg_database WHERE datname=$1',[database]);
 if(!exists.rowCount)await pool.query(`CREATE DATABASE "${database.replaceAll('"','""')}"`);
 console.log(`Isolated ${database} database ready`);
}finally{await pool.end();}
