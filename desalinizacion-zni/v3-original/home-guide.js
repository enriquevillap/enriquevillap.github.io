// Aula visual de AquaSeven. Todas las escenas y variables del proyecto son sintéticas.
const $=id=>document.getElementById(id);
const urls={
 ipse:"https://ipse.gov.co/blog/2025/05/15/columna-del-director-zonas-no-interconectadas-la-urgencia-de-una-transicion-energetica-con-monitoreo-inteligente/",
 water:"https://www.minvivienda.gov.co/sala-de-prensa/avances-en-acceso-al-agua-vivienda-y-mejoramiento-en-zonas-rurales-claves-en-la-reduccion-del-indice-de-pobreza-multidimensional",
 iea:"https://www.iea.org/commentaries/wired-for-water-how-electrification-is-transforming-desalination",
 quality:"https://minvivienda.gov.co/viceministerio-de-agua-y-saneamiento-basico/gestion-institucional/calidad-del-agua-para-consumo-humano"
};
const source=(id,name)=>'<a class="guide-source" href="'+urls[id]+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a>';
const pict=(file,alt)=>'<img class="guide-scene" src="./assets/'+file+'" alt="'+alt+'" loading="lazy">';
const modules=[
 ["Panorama general","Resume el estado virtual, el agua calculada y la energía disponible."],
 ["Cabina de control","Reúne los principales medidores de agua, energía, tanque y estados."],
 ["Planta inmersiva 3D","Permite explorar equipos, vista exterior y mapa ilustrativo aéreo."],
 ["Arquitectura IoT","Representa sensores, comunicaciones y paquetes de datos ficticios."],
 ["Red de sensores","Explica las doce variables virtuales y sus tendencias."],
 ["Simulación","Permite elegir escenarios, cambiar datos y ejecutar cálculos."],
 ["Alarmas y eventos","Registra alertas que aparecen al superar umbrales."],
 ["Analítica y reportes","Muestra resultados históricos locales y permite exportarlos."],
 ["Configuración","Permite modificar umbrales del modelo y ejecutar pruebas."]
];
const steps=[
 ["Captación","Se recoge agua salina de un entorno marino.","≈"],
 ["Filtración","Se retienen partículas antes de la membrana.","▥"],
 ["Bombeo","La presión impulsa el agua hacia las membranas.","◉"],
 ["Ósmosis inversa","La membrana separa gran parte de las sales.","▤"],
 ["Permeado","El agua con menos sales se almacena si cumple el criterio virtual.","▣"],
 ["Salmuera","El rechazo salino requiere manejo y control ambiental.","↝"]
];
const card=(n,name,txt)=>'<article class="guide-module"><span class="guide-number">'+String(n).padStart(2,"0")+'</span><div><h4>'+name+'</h4><p>'+txt+'</p></div></article>';
const lead=(file,alt,title,paragraph)=>'<div class="guide-lead">'+pict(file,alt)+'<div><h3>'+title+'</h3><p>'+paragraph+'</p></div></div>';
const caveat='<p class="guide-caveat">Todos los indicadores de la planta son sintéticos: no existe planta física conectada, agua de consumo certificada ni comprobación experimental de beneficios ambientales.</p>';
function overview(){
 return lead("panorama-03.webp","Ilustración ficticia de un complejo sostenible frente al mar","Un laboratorio virtual de agua, energía e inteligencia operativa","AquaSeven calcula cómo podría comportarse una instalación conceptual de desalinización solar con sensores y controles virtuales. Puedes experimentar sin manipular una planta real.")+
 '<h3 class="guide-section">Conoce los nueve módulos</h3><div class="guide-modules">'+modules.map((m,i)=>card(i+1,m[0],m[1])).join("")+'</div>'+
 '<div class="guide-next"><strong>Por dónde empezar</strong><p>Primero comprende cómo se separan las sales; luego explora la planta, ejecuta escenarios y compara indicadores y alarmas.</p><button class="guide-action" type="button" data-guide-target="simulate">Ir al laboratorio de escenarios</button></div>'+caveat;
}
function dummies(){
 const boxes=steps.map((s,i)=>'<div class="guide-step"><div class="guide-step-icon">'+s[2]+'</div><strong>'+(i+1)+'. '+s[0]+'</strong><p>'+s[1]+'</p></div>').join("");
 return lead("planta-general.webp","Imagen digital ficticia de una instalación costera de desalinización","¿Cómo convertir agua salada en agua con menos sales?","Piensa en una separación: entra agua salina, una bomba genera presión y una membrana deja pasar gran parte del agua, pero retiene una proporción importante de las sales. El agua tratada se denomina permeado; el rechazo se denomina salmuera.")+
 '<h3 class="guide-section">El recorrido del agua: seis pasos</h3><div class="guide-steps" role="group" aria-label="Seis etapas del proceso de desalinización">'+boxes+'</div>'+
 '<h3 class="guide-section">Una entrada y dos salidas</h3>'+
 '<div class="guide-illustration"><svg viewBox="0 0 600 176" role="img" aria-label="Ejemplo ilustrativo de 100 litros de agua marina: 35 litros de permeado y 65 litros de salmuera">'+
 '<rect x="8" y="52" width="160" height="77" rx="13" fill="#d4f2fa"/><text x="88" y="83" fill="#16667a" text-anchor="middle" font-weight="bold" font-size="17">100 L</text><text x="88" y="105" fill="#16667a" text-anchor="middle" font-size="12">agua de mar</text>'+
 '<path d="M170 90 H251" stroke="#189eae" stroke-width="7"/><path d="M245 78 L262 90 L245 102" fill="none" stroke="#189eae" stroke-width="5"/>'+
 '<rect x="263" y="50" width="122" height="80" rx="13" fill="#e1f9ee" stroke="#27a89b" stroke-width="2"/><text x="324" y="83" fill="#176c70" font-size="15" text-anchor="middle">Ósmosis</text><text x="324" y="103" fill="#176c70" font-size="15" text-anchor="middle">inversa</text>'+
 '<path d="M385 73 H472" stroke="#27b7bd" stroke-width="6"/><path d="M472 73 l-12 -8 v16 Z" fill="#27b7bd"/><path d="M385 116 H472" stroke="#cba76c" stroke-width="6"/><path d="M472 116 l-12 -8 v16 Z" fill="#cba76c"/>'+
 '<text x="530" y="63" text-anchor="middle" fill="#16829a" font-size="19" font-weight="bold">35 L</text><text x="530" y="83" text-anchor="middle" fill="#16829a" font-size="12">permeado</text><text x="530" y="119" text-anchor="middle" fill="#927243" font-size="19" font-weight="bold">65 L</text><text x="530" y="138" text-anchor="middle" fill="#927243" font-size="12">salmuera</text></svg><p>Ejemplo didáctico de recuperación del 35 %. No equivale a la medición de una planta real.</p></div>'+
 '<div class="guide-compare"><article><h4>¿De dónde viene la energía?</h4><p>Los paneles solares alimentan virtualmente la bomba y otras cargas. A menor irradiancia, puede ser necesario reducir la producción.</p><p><strong>Ejemplo del modelo:</strong> 800 W/m² × 10 m² × 20 % × 90 % = 1,44 kW de potencia utilizable.</p></article><article><h4>¿Qué significa ENERGY_LIMIT?</h4><p>En el ejemplo nominal, la demanda de diseño es de 1,47 kW. Como supera los 1,44 kW disponibles, el simulador reduce la carga. No es una falla de una planta real.</p></article></div>'+
 '<div class="guide-next"><strong>Comprueba lo aprendido</strong><p>Abre Simulación, selecciona «Baja irradiancia» y ejecuta. Después selecciona «Alta salinidad». Compara los caudales, estados y alarmas.</p><button class="guide-action" type="button" data-guide-target="simulate">Probar escenarios</button></div>'+
 '<p class="guide-caveat">La desalinización no demuestra potabilidad: el agua destinada a consumo requiere verificaciones sanitarias y los tratamientos exigibles. '+source("quality","Requisitos oficiales de calidad del agua")+'</p>';
}
function statistic(label,number,detail,src,srcname,bar){
 return '<article class="guide-stat"><small>'+label+'</small><strong>'+number+'</strong>'+(bar?'<div class="guide-bar" role="img" aria-label="'+bar[2]+'"><span style="width:'+bar[0]+'%;background:#bf9960"></span><span style="width:'+bar[1]+'%;background:#27b6aa"></span></div>':'')+'<p>'+detail+'</p>'+source(src,srcname)+'</article>';
}
function problem(){
 return lead("panorama-02.webp","Escena ficticia de infraestructura solar y protección de ecosistemas costeros","Agua y energía no siempre llegan juntas","Las comunidades de zonas no interconectadas (ZNI) están fuera del Sistema Interconectado Nacional. En algunas localidades también existen retos de acceso a agua de calidad y de continuidad energética. Son problemas diferentes que pueden coincidir.")+
 '<h3 class="guide-section">Qué indican las fuentes oficiales</h3>'+
 '<div class="guide-stats">'+
 statistic("IPSE · CORTE MARZO DE 2025","1.664","Localidades identificadas en las ZNI. No representa el número de plantas de desalinización.","ipse","IPSE, 2025")+
 statistic("IPSE · CAPACIDAD INSTALADA, MARZO 2025","78 %","Capacidad diésel frente a 22 % de fuentes renovables no convencionales. No representa la energía generada ni el consumo de AquaSeven.","ipse","IPSE, 2025",[78,22,"78 por ciento capacidad instalada diésel, 22 por ciento capacidad de renovables no convencionales"])+
 statistic("MINVIVIENDA Y DANE · 2025","30,7 %","Hogares rurales sin acceso a fuente de agua mejorada. Indicador rural nacional, no específico de ZNI.","water","Minvivienda, 2026",[30.7,69.3,"30,7 por ciento sin fuente de agua mejorada, 69,3 por ciento restante"])+
 statistic("AGENCIA INTERNACIONAL DE ENERGÍA · 2026","2,5–6","kWh/m³, rango de referencia para desalinización marina por ósmosis inversa. No es una medición de AquaSeven.","iea","IEA, 2026")+
 '</div><h3 class="guide-section">¿Por qué un modelo solar e IoT?</h3>'+
 '<div class="guide-compare"><article><h4>Una planta convencional</h4><p>Puede operar con suministro eléctrico de red, diésel o fuentes renovables, y tener distintos niveles de automatización. Su configuración depende de la ubicación, tamaño y condiciones reales.</p></article><article class="guide-highlight"><h4>El concepto que explora AquaSeven</h4><p>Combina simulación de energía solar, membranas, tanque, alertas y arquitectura IoT, considerando cambios de irradiancia, bombas y comunicación. Busca estudiar alternativas para contextos con infraestructura limitada.</p></article></div>'+
 '<h3 class="guide-section">Beneficios potenciales, no verificados en campo</h3><div class="guide-modules">'+
 card(1,"Autonomía energética parcial","La energía solar podría reducir dependencia de combustibles bajo un diseño adecuado; puede requerir baterías o respaldo.")+
 card(2,"Adaptación a perturbaciones","El modelo permite ensayar qué sucede cuando baja la irradiancia, aumenta la salinidad o falla la comunicación.")+
 card(3,"Supervisión remota futura","Una implementación IoT real permitiría registrar información y emitir alertas, con soluciones para conectividad intermitente.")+
 card(4,"Responsabilidad marina","Una planta real debe evaluar captación, salmuera y efectos potenciales sobre arrecifes y otros ecosistemas.")+
 '</div><div class="guide-next"><strong>Lo que AquaSeven sí verifica</strong><p>Balances matemáticos y respuestas virtuales en escenarios definidos. No se han demostrado costos menores, reducción real de diésel, acceso efectivo a agua potable ni efectos positivos sobre los corales.</p><button class="guide-action" data-guide-target="iot" type="button">Explorar arquitectura IoT</button></div>'+
 '<p class="guide-caveat">Las cifras provienen de fuentes oficiales con períodos y poblaciones diferentes. No pueden sumarse entre sí ni extrapolarse como resultados del proyecto. '+source("quality","Normativa sobre agua para consumo humano")+'</p>';
}
const pages={about:{title:"¿Qué es AquaSeven?",caption:"Introducción a la plataforma y sus módulos",content:overview},dummies:{title:"Desalinización para dummies",caption:"Una guía visual para comenzar desde cero",content:dummies},problem:{title:"La problemática que se aborda",caption:"Agua, energía y comunidades alejadas",content:problem}};
let opened=null,focusBack=null,onNavigate=null;
function close(){if(!opened)return;opened=null;$("guideOverlay").hidden=true;document.body.classList.remove("guide-open");if(focusBack&&focusBack.isConnected)focusBack.focus();focusBack=null}
function open(key){const p=pages[key];if(!p)return;if(!opened)focusBack=document.activeElement;opened=key;$("guideTitle").textContent=p.title;$("guideCaption").textContent=p.caption;$("guideBody").innerHTML=p.content();$("guideOverlay").hidden=false;document.body.classList.add("guide-open");$("guideSheet").scrollTop=0;$("guideClose").focus()}
export function setupHomeGuide({navigate}={}){
 onNavigate=navigate;
 const wrapper=document.createElement("div");wrapper.id="guideOverlay";wrapper.className="guide-overlay";wrapper.hidden=true;
 wrapper.innerHTML='<div class="guide-backdrop" data-guide-dismiss></div><section id="guideSheet" class="guide-sheet" role="dialog" aria-modal="true" aria-labelledby="guideTitle" aria-describedby="guideCaption"><header class="guide-head"><div><span class="guide-kicker">AQUASEVEN · APRENDIZAJE VISUAL</span><h2 id="guideTitle"></h2><p id="guideCaption"></p></div><button type="button" id="guideClose" aria-label="Cerrar explicación">✕</button></header><main class="guide-body" id="guideBody"></main></section>';
 document.body.append(wrapper);
 $("guideClose").onclick=close;
 wrapper.addEventListener("click",e=>{if(e.target.closest("[data-guide-dismiss]"))close();const t=e.target.closest("[data-guide-target]");if(t){const v=t.dataset.guideTarget;close();onNavigate?.(v)}});
 document.addEventListener("click",e=>{const t=e.target.closest("button[data-guide-open]");if(t)open(t.dataset.guideOpen)});
 document.addEventListener("keydown",e=>{if(!opened)return;if(e.key==="Escape"){close();return}if(e.key!=="Tab")return;const controls=[...$("guideSheet").querySelectorAll('button:not([disabled]),a[href]')].filter(n=>n.getClientRects().length);if(!controls.length)return;const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
 return {open,close};
}
