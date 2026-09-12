// Static shell only. Every data/command request is authenticated and authorized on the backend.
export const adminHtml=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>NEXACT Founders — Admin MVP</title><body><h1>NEXACT Founders — Admin MVP</h1>
<p>Operação controlada. Nenhuma candidatura pública ou oferta comercial ativa.</p>
<label>Access token da Plataforma <input id="token" type="password" autocomplete="off" size="48"></label>
<button id="clear">Limpar token</button><button id="refresh">Atualizar painel</button>
<h2>Comando</h2><label>Operação <select id="operation">
<option>applications</option><option>reviews</option><option>holds</option><option>extensions</option><option>releases</option>
<option>admissions</option><option>transitions</option><option>approvals</option><option>configuration</option></select></label>
<p><label>Action ID (aprovação) <input id="action"></label></p>
<p><label>Idempotency key <input id="key" size="42"></label> <button id="newkey">Nova intenção</button></p>
<p><label>Dados JSON<br><textarea id="payload" rows="10" cols="65"></textarea></label></p>
<button id="execute">Executar comando</button>
<p>Para retry, mantenha chave e dados. Para ação sensível, use outro ator na aprovação.</p>
<h2>Resultado</h2><pre id="result" aria-live="polite"></pre>
<h2>Capacidade interna</h2><pre id="capacity"></pre>
<h2>Candidaturas, fila, HOLDs, Founders, ações pendentes e auditoria</h2><pre id="data"></pre>
<script src="/v1/founders/admin.js"></script></body></html>`;
export const adminJs=`
const el=id=>document.getElementById(id);
const samples={
 applications:{subject_id:"UUID do usuário Plataforma verificado"},
 reviews:{application_id:"UUID",outcome:"ELIGIBLE",policy_version:"pilot-v1",requirements_satisfied:true,reason:"Requisitos verificados",expected_version:0},
 holds:{},extensions:{hold_id:"UUID",hours:24,reason:"Recuperação autorizada",expected_version:0},
 releases:{hold_id:"UUID",reason:"Desistência"},admissions:{application_id:"UUID",hold_id:"UUID"},
 transitions:{membership_id:"UUID",action:"SUSPEND",reason:"Revisão administrativa",expected_version:0},
 approvals:{},configuration:{applications_enabled:true,admissions_enabled:true}
};
const newKey=()=>el("key").value=crypto.randomUUID();
const sample=()=>{el("payload").value=JSON.stringify(samples[el("operation").value],null,2);newKey();};
async function request(path,body){
 const response=await fetch("/v1/admin/founders"+path,{method:body===undefined?"GET":"POST",headers:{
 Authorization:"Bearer "+el("token").value.trim(),"Content-Type":"application/json","Idempotency-Key":el("key").value},
 ...(body===undefined?{}:{body:JSON.stringify(body)})});
 const data=await response.json();if(!response.ok)throw Error(JSON.stringify(data,null,2));return data;
}
el("refresh").onclick=async()=>{try{
 el("capacity").textContent=JSON.stringify(await request("/capacity"),null,2);
 el("data").textContent=JSON.stringify(await request(""),null,2);
}catch(e){el("result").textContent=e.message;}};
el("execute").onclick=async()=>{try{
 const op=el("operation").value;const path="/"+op+(op==="approvals"?"/"+encodeURIComponent(el("action").value):"");
 el("result").textContent=JSON.stringify(await request(path,JSON.parse(el("payload").value)),null,2);
}catch(e){el("result").textContent=e.message;}};
el("operation").onchange=sample;el("newkey").onclick=newKey;
el("clear").onclick=()=>{el("token").value="";el("data").textContent="";el("capacity").textContent="";el("result").textContent="";};
sample();
`;
