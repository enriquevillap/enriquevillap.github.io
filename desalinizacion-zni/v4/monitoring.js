/* AquaSeven V4 · UNAD: analítica reproducible. Ninguna serie representa medición física. */
import {simulate,DEFAULTS,MODEL_VERSION} from "./model.js";
export const WINDOWS={day:"Diario · 24 horas",week:"Últimos 7 días",month:"Últimos 30 días",year:"Anual · 12 meses"};
export const CHARTS={
 water:{name:"Balance hídrico",keys:["produced","accepted","diverted"],labels:["Permeado producido","Permeado aceptado","Permeado desviado"],unit:"m³"},
 energy:{name:"Generación y demanda eléctrica",keys:["solar","consumption"],labels:["Energía FV utilizable","Energía requerida"],unit:"kWh"},
 quality:{name:"Calidad del permeado",keys:["salinity"],labels:["Salinidad del permeado"],unit:"g/L"},
 pressure:{name:"Presión de operación",keys:["pressure"],labels:["Presión TMP"],unit:"bar"},
 irradiance:{name:"Recurso solar",keys:["irradiance"],labels:["Irradiancia calculada"],unit:"W/m²"},
 sec:{name:"Consumo específico de energía",keys:["sec"],labels:["Demanda / volumen aceptado"],unit:"kWh/m³"},
 events:{name:"Frecuencia y alarmas",keys:["runs","alarms"],labels:["Ciclos","Alarmas"],unit:"cantidad"}
};
const num=v=>Number.isFinite(Number(v))?Number(v):0;
const rd=(v,d=4)=>Number(v.toFixed(d));
// Colombia usa UTC-05 sin horario de verano; las ventanas y etiquetas se anclan a Bogotá.
const OFFSET=5*3600000;
const local=d=>new Date(d.getTime()-OFFSET);
const dates=(window,now)=>{
 const n=local(new Date(now)),y=n.getUTCFullYear(),m=n.getUTCMonth(),d=n.getUTCDate();
 if(window==="day")return Array.from({length:24},(_,i)=>new Date(Date.UTC(y,m,d,i)+OFFSET));
 if(window==="year")return Array.from({length:12},(_,i)=>new Date(Date.UTC(y,m-11+i,1)+OFFSET));
 const count=window==="week"?7:30,base=Date.UTC(y,m,d)+OFFSET;
 return Array.from({length:count},(_,i)=>new Date(base-(count-i-1)*86400000));
};
const key=(d,w)=>{const x=local(d).toISOString();return w==="day"?x.slice(0,13):w==="year"?x.slice(0,7):x.slice(0,10)};
const label=(d,w)=>w==="day"?local(d).toISOString().slice(11,16):local(d).toLocaleDateString("es-CO",w==="year"?{month:"short",timeZone:"UTC"}:{month:"short",day:"2-digit",timeZone:"UTC"});
const fresh=(d,w)=>({key:key(d,w),label:label(d,w),runs:0,produced:0,accepted:0,diverted:0,solar:0,consumption:0,salinity:0,pressure:0,irradiance:0,qualityN:0,pressureN:0,irradianceN:0,alarms:0,states:{}});
function add(b,r,h){
 b.runs++;b.produced+=num(r.permeate)*h;b.accepted+=num(r.productAccepted)*h;b.diverted+=num(r.divertedPermeate)*h;
 b.solar+=num(r.usefulPower)*h;b.consumption+=num(r.requiredPower)*h;
 if(num(r.permeate)>0){b.salinity+=num(r.permeateSalinity);b.qualityN++}
 if(Number.isFinite(Number(r.tmp))){b.pressure+=num(r.tmp);b.pressureN++}
 if(Number.isFinite(Number(r.irradiance))){b.irradiance+=num(r.irradiance);b.irradianceN++}
 b.alarms+=Array.isArray(r.alarms)?r.alarms.length:0;
 const state=String(r.state||"UNKNOWN");b.states[state]=(b.states[state]||0)+1;
}
const finish=b=>({...b,produced:rd(b.produced),accepted:rd(b.accepted),diverted:rd(b.diverted),solar:rd(b.solar),consumption:rd(b.consumption),salinity:b.qualityN?rd(b.salinity/b.qualityN,3):null,pressure:b.pressureN?rd(b.pressure/b.pressureN,2):null,irradiance:b.irradianceN?rd(b.irradiance/b.irradianceN,1):null,sec:b.accepted>0?rd(b.consumption/b.accepted,3):null});
function seriesShell(w,now,source){
 if(!WINDOWS[w])throw Error("Período desconocido");
 const begins=dates(w,now),map=new Map(begins.map(d=>[key(d,w),fresh(d,w)]));
 return {begins,map,series:{source,window:w,period:WINDOWS[w],modelVersion:MODEL_VERSION,createdAt:new Date(now).toISOString(),audit:{invalid:0,unbalanced:0,energy:0,independent:0,sequential:0},bins:[]}};
}
function seal(shell){shell.series.bins=[...shell.map.values()].map(finish);return shell.series}
export function historySeries(history,w="week",now=Date.now()){
 if(!Array.isArray(history))throw TypeError("Se requiere un historial");
 const shell=seriesShell(w,now,"history"),start=shell.begins[0].getTime();
 for(const e of history){
  const ts=Date.parse(e?.date);
  if(!Number.isFinite(ts)||!e?.result||typeof e.result!=="object"){shell.series.audit.invalid++;continue}
  if(ts<start||ts>now)continue;
  const b=shell.map.get(key(new Date(ts),w));if(!b)continue;
  const r=e.result;const duration=num(r.duration);
  if(!Number.isFinite(Number(r.duration))||duration<=0)shell.series.audit.invalid++;
  if(r.balanced===false||r.saltBalanced===false)shell.series.audit.unbalanced++;
  if(num(r.requiredPower)>num(r.usefulPower)+.00002)shell.series.audit.energy++;
  if(e.mode==="SECUENCIAL")shell.series.audit.sequential++;else shell.series.audit.independent++;
  add(b,r,Math.max(0,duration));
 }
 return seal(shell);
}
function inputAt(t){
 const d=local(new Date(t)),hour=d.getUTCHours(),day=Math.floor((t-OFFSET)/86400000);
 const solar=Math.max(0,Math.sin(Math.PI*(hour-6)/12))*980*(.87+.1*Math.sin(day*.071));
 return {...DEFAULTS,irradiance:solar,feedSalinity:35+.7*Math.cos(day*.087),temperature:25+1.6*Math.sin(day*.031),duration:1};
}
export function demoSeries(w="week",now=Date.now()){
 const shell=seriesShell(w,now,"demo");
 for(let i=0;i<shell.begins.length;i++){
  const start=shell.begins[i].getTime(),end=w==="day"?start+3600000:i+1<shell.begins.length?shell.begins[i+1].getTime():w==="year"?Date.UTC(local(shell.begins[i]).getUTCFullYear(),local(shell.begins[i]).getUTCMonth()+1,1)+OFFSET:start+86400000;
  const b=shell.map.get(key(shell.begins[i],w));
  for(let t=start;t<end;t+=3600000)add(b,simulate(inputAt(t)),1);
 }
 return seal(shell);
}
export function summary(series){
 const sum={runs:0,produced:0,accepted:0,diverted:0,solar:0,consumption:0,alarms:0};
 const states={};let covered=0;
 for(const b of series.bins){if(b.runs)covered++;for(const k of Object.keys(sum))sum[k]+=b[k];for(const [k,v]of Object.entries(b.states))states[k]=(states[k]||0)+v}
 return {...Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,rd(v,3)])),states,covered,slots:series.bins.length,sec:sum.accepted>0?rd(sum.consumption/sum.accepted,3):null};
}
export function csv(series){
 const fields=["key","runs","produced","accepted","diverted","solar","consumption","salinity","pressure","alarms"],q=v=>'"'+String(v??"").replaceAll('"','""')+'"';
 return [fields.join(";"),...series.bins.map(b=>fields.map(k=>q(b[k])).join(";"))].join("\r\n");
}
const colors=["#16acbb","#1a71a1","#e3a651"],esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
export function svgChart(series,id){
 const c=CHARTS[id];if(!c)throw Error("Gráfico inválido");const bins=series.bins,N=bins.length,W=940,H=360,L=60,T=85,WW=850,HH=220;
 let vals=c.keys.map(k=>bins.map(b=>num(b[k])));if(c.norm){const m=Math.max(1,...vals.flat());vals=vals.map(a=>a.map(v=>v/m*100))}
 const max=Math.max(1,...vals.flat())*1.16,X=i=>L+(i+.5)*WW/N,Y=n=>T+HH-n/max*HH;
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 360" width="940" height="360" role="img" aria-label="'+esc(c.name)+'"><rect width="940" height="360" fill="#fff"/><text x="25" y="31" font-size="21" font-weight="bold" font-family="Arial" fill="#0c5c74">'+esc(c.name)+'</text><text x="25" y="52" font-size="12" font-family="Arial" fill="#567987">'+esc(series.period+" · "+(series.source==="demo"?"PROYECCIÓN SINTÉTICA":"HISTORIAL GUARDADO"))+'</text>';
 for(let i=0;i<=4;i++){const v=i*max/4,y=Y(v);s+='<line x1="'+L+'" y1="'+y+'" x2="910" y2="'+y+'" stroke="#e0eff1" stroke-dasharray="5 4"/><text x="54" y="'+(y+4)+'" font-family="Arial" text-anchor="end" font-size="12" fill="#68848f">'+rd(v,1)+'</text>'}
 c.keys.forEach((k,j)=>{const points=vals[j],col=colors[j],bw=Math.min(18,WW/N/(c.keys.length+1));
  if(id==="water"||id==="events"){points.forEach((v,i)=>s+='<rect x="'+(X(i)+(j-(c.keys.length-1)/2)*bw-bw*.43)+'" y="'+Y(v)+'" width="'+bw*.85+'" height="'+(T+HH-Y(v))+'" fill="'+col+'" rx="2"/>')}
  else{s+='<path fill="none" stroke="'+col+'" stroke-width="3" d="'+points.map((v,i)=>(i?"L":"M")+X(i)+","+Y(v)).join(" ")+'"/>';if(N<=30)points.forEach((v,i)=>s+='<circle fill="'+col+'" r="3" cx="'+X(i)+'" cy="'+Y(v)+'"/>')}
  s+='<rect x="'+(60+j*270)+'" y="69" width="12" height="6" fill="'+col+'"/><text x="'+(77+j*270)+'" y="76" font-size="11" font-family="Arial" fill="#38697a">'+esc(c.labels[j])+'</text>';
 });
 const step=Math.max(1,Math.ceil(N/11));bins.forEach((b,i)=>{if(i%step===0||i===N-1)s+='<text x="'+X(i)+'" y="328" font-family="Arial" font-size="11" text-anchor="middle" fill="#607e89">'+esc(b.label)+'</text>'});
 return s+'<text x="25" y="351" font-size="11" font-family="Arial" fill="#647f89">'+esc(c.unit+(c.norm?" · series normalizadas para comparación":""))+'</text><text x="916" y="351" font-size="11" font-family="Arial" text-anchor="end" fill="#647f89">AquaSeven · '+esc(MODEL_VERSION)+'</text></svg>';
}
function download(name,blob){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1800)}
export function downloadSvg(data,name){download(name+".svg",new Blob([data],{type:"image/svg+xml;charset=utf-8"}))}
export async function downloadPng(data,name){
 const url=URL.createObjectURL(new Blob([data],{type:"image/svg+xml;charset=utf-8"}));
 try{const img=new Image();await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=url});const canvas=document.createElement("canvas");canvas.width=1880;canvas.height=720;const context=canvas.getContext("2d");context.drawImage(img,0,0,1880,720);const blob=await new Promise(ok=>canvas.toBlob(ok,"image/png"));if(!blob)throw Error("No se pudo generar PNG");download(name+".png",blob)}finally{URL.revokeObjectURL(url)}
}
const formatted=(n,d=2)=>Number(n).toLocaleString("es-CO",{minimumFractionDigits:d,maximumFractionDigits:d});
export function mountMonitoring(historyGetter){
 const host=document.getElementById("monitoringMount");
 if(!host)throw Error("Falta contenedor de monitoreo");
 host.innerHTML='<div class="monitor-toolbar"><label for="monitorSource">Origen</label><select id="monitorSource"><option value="demo">Proyección sintética ilustrativa</option><option value="history">Historial de ejecuciones del navegador</option></select><label for="monitorWindow">Período</label><select id="monitorWindow">'+Object.entries(WINDOWS).map(([k,v])=>'<option value="'+k+'"'+(k==="week"?" selected":"")+'>'+v+'</option>').join("")+'</select><button id="monitorDownloadCsv" type="button" class="btn outline small">Descargar datos CSV</button></div><p id="monitorDisclaimer" role="status" class="monitor-disclaimer"></p><div id="monitorTotals" class="monitor-totals"></div><div id="monitorPlots" class="monitor-plots">'+Object.entries(CHARTS).map(([k,v])=>'<article class="monitor-plot"><div class="monitor-plot-head"><h3>'+esc(v.name)+'</h3><div><button data-plot-svg="'+k+'" type="button">SVG</button><button data-plot-png="'+k+'" type="button">PNG</button></div></div><div id="monitorPlot-'+k+'" class="monitor-graphic"></div></article>').join("")+'</div><article class="monitor-audit"><h3>Auditoría de integridad y cobertura</h3><p>No se deduce continuidad operacional de ejecuciones individuales. Los períodos sin registros se conservan vacíos.</p><div id="monitorChecks"></div></article>';
 let current=null,cache={},lastStamp="";
 function render(){
  const src=document.getElementById("monitorSource").value,w=document.getElementById("monitorWindow").value;
  const stamp=new Date().toISOString().slice(0,10);
  if(stamp!==lastStamp){cache={};lastStamp=stamp}
  current=src==="demo"?(cache[w]??(cache[w]=demoSeries(w))):historySeries(historyGetter(),w);
  const sum=summary(current),demo=src==="demo";
  document.getElementById("monitorDisclaimer").textContent=demo?"PROYECCIÓN MATEMÁTICA ILUSTRATIVA (horario Colombia): no es telemetría, historial medido ni climatología de San Andrés.":"HISTORIAL LOCAL (horario Colombia): solo registra ejecuciones efectuadas por el usuario; no existe monitoreo automático permanente."+(sum.runs?"":" No hay datos en este período.");
  const tiles=[["Ciclos/ejecuciones",formatted(sum.runs,0)],["Permeado aceptado",formatted(sum.accepted,3)+" m³"],["Energía FV calculada",formatted(sum.solar,2)+" kWh"],["Consumo calculado",formatted(sum.consumption,2)+" kWh"],["SEC acumulado",sum.sec===null?"No calculable":formatted(sum.sec,2)+" kWh/m³"],["Alertas",formatted(sum.alarms,0)]];
  document.getElementById("monitorTotals").innerHTML=tiles.map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join("");
  for(const k of Object.keys(CHARTS))document.getElementById("monitorPlot-"+k).innerHTML=svgChart(current,k);
  const checks=[["Cobertura temporal",sum.covered+" / "+sum.slots],["Balances aceptado + desviado",Math.abs(sum.accepted+sum.diverted-sum.produced)<.02?"Consistentes":"REVISAR"],["Registros no válidos",current.audit.invalid],["Balances observados inválidos",current.audit.unbalanced],["Violaciones energéticas",current.audit.energy],["Ejecuciones independientes",current.audit.independent],["Ejecuciones secuenciales",current.audit.sequential]];
  document.getElementById("monitorChecks").innerHTML=checks.map(([k,v])=>'<div><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join("");
 }
 for(const k of ["monitorSource","monitorWindow"])document.getElementById(k).addEventListener("change",render);
 document.getElementById("monitorDownloadCsv").onclick=()=>download("aquaseven-"+current.source+"-"+current.window+".csv",new Blob(["\ufeff"+csv(current)],{type:"text/csv;charset=utf-8"}));
 host.addEventListener("click",async e=>{const b=e.target.closest("[data-plot-svg],[data-plot-png]");if(!b||!current)return;const chart=b.dataset.plotSvg||b.dataset.plotPng,data=svgChart(current,chart),name="aquaseven-"+current.source+"-"+current.window+"-"+chart;if(b.dataset.plotSvg)downloadSvg(data,name);else{b.disabled=true;try{await downloadPng(data,name)}catch(err){alert("Error al generar PNG: "+err.message)}finally{b.disabled=false}}});
 render();return {render};
}
