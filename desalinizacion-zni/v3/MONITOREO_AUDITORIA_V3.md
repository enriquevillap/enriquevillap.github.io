# AquaSeven V3 — Informe de alcance y auditoría de analítica (2026-12-04)

## Fuentes y alcance
- Código fuente: `desalinizacion-zni/v3/{app.js,model.js,reports.js,monitoring.js}`.
- Documento de referencia suministrado: `Etapa5_Grupo112_Informe_V01.docx`, Grupo 112, Proyecto de Ingeniería I, diciembre 2026. Es contexto técnico, no evidencia de mediciones en V3.
- Comparador funcional consultado: https://ocean-whisperer-iot.lovable.app/ ; muestra producción temporal y energía estimada bajo parámetros distintos a AquaSeven.

## Diagnóstico
El V3 previo ya mostraba tendencias de las últimas ejecuciones, tablas y CSV/JSON. El reporte `aggregateHistory` agrupaba fechas de ejecución y carecía de vistas anual/mensual y exportaciones de gráficos. El historial solo crece cuando el usuario ejecuta escenarios. Por ello **no existe telemetría continua de 365 días** en el navegador y no se debe representar la ausencia de datos como 0 producción observada.

## Solución
- Módulo desacoplado `monitoring.js`, importado sin modificar `model.js`.
- Dos fuentes **excluyentes**: (1) historial realmente ejecutado por el usuario, con huecos sin observaciones; (2) serie didáctica determinista calculada para cada hora con `simulate`, sin incorporarla al historial.
- Períodos: 24 horas (barras horarias), 7 días (por día), 30 días (por día), 12 meses (por mes), con anclaje a horario colombiano UTC-05.
- Gráficas: permeado producido/aceptado/desviado, generación-demanda de energía, salinidad de permeado, presión TMP, irradiancia, consumo específico de energía y frecuencia de estados/alertas.
- Exportación de cada gráfica como SVG vectorial o PNG rasterizado, y la serie subyacente como CSV.
- Auditoría: cobertura temporal, concordancia de volumen (permeado = aceptado + desviado), registros inválidos, balances y energía fuera de restricciones, desagregación independiente/secuencial.
- Se preservan gráficos y exportaciones del módulo de historial anterior, sensores, vista 3D, IoT, PWA y motor.

## Correspondencia con el informe de referencia
- Figuras 14-15: dispersión potencia-permeado y SEC por ciclos. El módulo incluye balances de potencia/energía y SEC agregado; **no reproduce una dispersión experimental con exactamente las observaciones del informe**.
- Figuras 16-17: cambios de caudal y salinidad con irradiancia. El módulo incluye tendencias simultáneas y recurso solar.
- Figuras 18-21: presión, recuperación y calidad al variar salinidad y temperatura. Se incorporaron curvas de presión y salinidad; **no se ha replicado el barrido experimental detallado de ese prototipo**.
- Figura 22: operación de un día tipo. Se incorpora perfil de 24 horas calculado bajo supuesto solar, diferente del perfil documentado.
- Figuras 29-31: estados, irradiancia y potencia, caudal. Se incorporan frecuencia de eventos y balances.
- Figura 34: presión, caudales, salinidad y latencia. Se incorporan las tres primeras familias; latencia permanece en la red de sensores y la simulación.
- Figura 35: reportes comparados; se incorporan indicadores, resúmenes y exportación de gráficos.

## Advertencias metodológicas
- Los datos de la proyección temporal son **sintéticos e ilustrativos**, no constituyen predicciones meteorológicas, producción de una planta real, potabilidad ni una validación hidroenergética experimental.
- El historial del navegador está limitado a 1.000 ejecuciones. No debe usarse como sistema histórico industrial ni inferirse su continuidad temporal.
- La suma de experimentos independientes no es producción continua real. El balance energético nuevo usa `requiredPower` (demanda) y `usefulPower` (oferta fotovoltaica), ambos multiplicados por `duration` para el reporte virtual; es distinto del total histórico anterior `usableEnergy`, que permanece por compatibilidad.
- El índice de consumo energético SEC agregado se marca como no calculable si no existe permeado aceptado.
- Aceptación de software: pruebas del motor, pruebas unitarias de las cuatro ventanas, validación estática y Playwright de controles, SVG, PNG y CSV; no sustituye ensayos de hardware.

## Matriz de liberación
| Prueba | Criterio |
|---|---|
| Series diarias/semanales/mensuales/anuales | 24, 7, 30 y 12 intervalos |
| Cero registros históricos | No crea ejecuciones ni falsifica lecturas |
| Aislamiento | La proyección no se escribe en localStorage |
| Integridad | Volumen producido = aceptado + desviado |
| Auditoría | Reporta registros inválidos y violaciones |
| Exportación | Descarga SVG, PNG y CSV |
| PWA | Incluye los dos módulos nuevos en la caché |
| Regresión | No altera el motor ni V1/V2 |
