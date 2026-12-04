import assert from "node:assert/strict";
import {readFileSync,existsSync,statSync} from "node:fs";
import {join} from "node:path";
const read=name=>readFileSync(join(import.meta.dirname,name),"utf8");
const html=read("index.html"), app=read("app.js"), experience=read("experience.js"), model=read("model.js"), serviceWorker=read("sw.js");
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),duplicateIds=ids.filter((id,i)=>ids.indexOf(id)!==i);
assert.deepEqual(duplicateIds,[],"IDs HTML duplicados");
for(const id of ["scenario","run","reset","formControls","view-simulate","view-control","view-plant","view-iot","view-sensors","view-history","view-alarms","view-settings"])assert.ok(ids.includes(id),"Falta control: "+id);
for(const view of [...html.matchAll(/data-view="([^"]+)"/g)].map(m=>m[1]))assert.ok(ids.includes("view-"+view),"Navegación sin vista: "+view);
for(const ref of [...html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)].map(m=>m[1]))assert.ok(existsSync(join(import.meta.dirname,ref)),"Recurso HTML ausente: "+ref);
for(const name of ["panorama-01","panorama-02","panorama-03","panorama-04","panorama-05","panorama-06","panorama-07","planta-general","planta-aerea","iot-mapa","iot-realista"]){
 const path=join(import.meta.dirname,"assets",name+".webp");
 assert.ok(existsSync(path),"Falta imagen "+name);
 assert.ok(statSync(path).size>5000,"Imagen vacía "+name);
 assert.ok(serviceWorker.includes("./assets/"+name+".webp"),"Imagen no precargada en PWA: "+name);
}
for(const f of ["app.js","experience.js","experience.css","home-guide.js","home-guide.css","monitoring.js","monitoring.css","model.js","components.js","plant3d.js","reports.js","style.css","index.html"])assert.ok(serviceWorker.includes("./"+f),"Archivo no precargado: "+f);
assert.ok(experience.includes('closest("button[data-explain]")'),"La ayuda no restringe los clics a botones explícitos");
assert.ok(!experience.includes("el.dataset.explain=t;"),"El contenedor de formulario aún activa la ayuda");
assert.ok(experience.includes("closeEdu(false)"),"El panel no se cierra sin robar foco");
assert.ok(app.includes('a.code==="COMMUNICATION_LOSS"'),"Las comunicaciones no respetan el motor");
assert.ok(model.includes("runRegressionTests"),"Falta suite de regresión");
for(const term of [/\bUNAD\b/i,/Proyecto de Ingeniería/i,/\basignatura\b/i])assert.doesNotMatch(html,term);
console.log("AUDITORÍA ESTÁTICA: IDs únicos, rutas, 11 imágenes WebP, PWA, eventos, navegaciones y política de simulación: OK");

const guide=read("home-guide.js");
for(const key of ["ipse.gov.co","minvivienda.gov.co","iea.org","quality","Desalinización para dummies","La problemática que se aborda"])assert.ok(guide.includes(key),"Falta contenido/fuente: "+key);
assert.ok(experience.includes("heroNext")&&experience.includes("heroPrev"),"Faltan controles manuales del carrusel");
assert.ok(guide.includes("aria-modal"),"El diálogo educativo carece de semántica accesible");
console.log("AUDITORÍA DE DIVULGACIÓN: fuentes, paneles y carrusel: OK");
