import assert from "node:assert/strict";
import {historySeries,demoSeries,summary,csv,svgChart,WINDOWS,CHARTS} from "./monitoring.js";
import {simulate,DEFAULTS} from "./model.js";
const now=Date.UTC(2026,11,4,13);
for(const period of Object.keys(WINDOWS)){
 const series=demoSeries(period,now),s=summary(series);
 assert.equal(series.source,"demo");assert.equal(series.bins.length,period==="day"?24:period==="week"?7:period==="month"?30:12);
 assert.ok(s.runs>0 && s.produced>=s.accepted && s.solar>=0 && s.consumption>=0);
 assert.ok(Math.abs(s.produced-s.accepted-s.diverted)<.02,"Conservación de permeado");
 for(const [id] of Object.entries(CHARTS)){
  const svg=svgChart(series,id);
  assert.match(svg,/xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(svg,/PROYECCIÓN SINTÉTICA/);
  assert.doesNotMatch(svg,/NaN|Infinity/);
 }
 const text=csv(series);assert.equal(text.split("\r\n").length,series.bins.length+1);
 console.log("PASS informe ilustrativo "+period+" · "+series.bins.length+" intervalos y "+Object.keys(CHARTS).length+" gráficas");
}
const input={...DEFAULTS,duration:1};const result=simulate(input);
const entry={date:new Date(now-3600000).toISOString(),mode:"INDEPENDIENTE",result,inputs:input};
for(const period of Object.keys(WINDOWS)){
 const series=historySeries([entry],period,now);const s=summary(series);
 assert.equal(s.runs,1);assert.equal(s.covered,1);
 assert.equal(s.solar,Number(result.usefulPower.toFixed(3)));
}
const noHistory=historySeries([],"year",now);
assert.equal(summary(noHistory).runs,0);assert.equal(summary(noHistory).covered,0);
assert.ok(noHistory.bins.every(b=>b.runs===0 && b.accepted===0),"No rellenar datos faltantes");
assert.equal(historySeries([{date:"no-date",result}], "day",now).audit.invalid,1);
assert.equal(historySeries([{date:new Date(now-3600000).toISOString(),result:{...result,balanced:false,requiredPower:12,usefulPower:2}}],"day",now).audit.unbalanced,1);
assert.throws(()=>demoSeries("decade",now),/Período desconocido/);
console.log("PASS auditoría, trazabilidad, ausencia de datos y ventanas temporales");
