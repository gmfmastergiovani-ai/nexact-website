import { Pool } from 'pg';
const connectionString=process.env.DATABASE_URL;
if(!connectionString)throw Error('DATABASE_URL required');
const u=new URL(connectionString);
if(!['127.0.0.1','localhost'].includes(u.hostname)||u.pathname!=='/nf04_test'||u.port!=='55441')
 throw Error('Refusing: only loopback:55441/nf04_test is allowed');
const root=new URL(connectionString);root.pathname='/postgres';
const pool=new Pool({connectionString:root.href});
try{
 const exists=await pool.query("SELECT 1 FROM pg_database WHERE datname='nf04_test'");
 if(!exists.rowCount)await pool.query('CREATE DATABASE nf04_test');
 console.log('Isolated nf04_test database ready');
}finally{await pool.end();}
