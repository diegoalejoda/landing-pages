# Actualiza (PUT) el workflow "Informe diario clientes Crediayudarte" (id OLLgZlLqqflEqs85).
# Cambios: ventanas de tiempo fijas + filtro de seguridad por ventana + AI Agent (gpt-4o-mini) que redacta el informe.
# Sigue INACTIVO. No envia mensajes (numero placeholder).

$ErrorActionPreference = "Stop"
$base = "https://flujos.crediayudarte.co"
$id   = "OLLgZlLqqflEqs85"
$key  = (Get-Content "c:\Users\PC\Desktop\claude code diego\.mcp.json" -Raw | ConvertFrom-Json).mcpServers.'n8n-builder'.env.N8N_API_KEY
$h = @{ "X-N8N-API-KEY" = $key; "Content-Type" = "application/json" }

# ---------- jsCode ----------
$codeVentana = @'
// Ventanas FIJAS por corte (hora Colombia). 7 cortes. NO usa "ahora" como limite.
const now = DateTime.now().setZone('America/Bogota');
const h = now.hour + now.minute / 60;
const hoy = now.startOf('day');
const ayer = hoy.minus({ days: 1 });
const at = (hh, mm) => hoy.set({ hour: hh, minute: mm || 0, second: 0, millisecond: 0 });
let corte, desde, hasta, descripcion;
if (h < 9) {                  // ~8:00 AM
  corte = '8:00 AM';   descripcion = 'desde ayer 7:30 PM hasta hoy 8:00 AM';
  desde = ayer.set({ hour: 19, minute: 30, second: 0, millisecond: 0 }); hasta = at(8, 0);
} else if (h < 11) {          // ~10:00 AM
  corte = '10:00 AM';  descripcion = 'desde 8:00 AM hasta 10:00 AM';
  desde = at(8, 0);  hasta = at(10, 0);
} else if (h < 13) {          // ~12:00 PM
  corte = '12:00 PM';  descripcion = 'desde 10:00 AM hasta 12:00 PM';
  desde = at(10, 0); hasta = at(12, 0);
} else if (h < 15) {          // ~2:00 PM
  corte = '2:00 PM';   descripcion = 'desde 12:00 PM hasta 2:00 PM';
  desde = at(12, 0); hasta = at(14, 0);
} else if (h < 17) {          // ~4:00 PM
  corte = '4:00 PM';   descripcion = 'desde 2:00 PM hasta 4:00 PM';
  desde = at(14, 0); hasta = at(16, 0);
} else if (h < 18.75) {       // ~6:00 PM
  corte = '6:00 PM';   descripcion = 'desde 4:00 PM hasta 6:00 PM';
  desde = at(16, 0); hasta = at(18, 0);
} else {                      // ~7:30 PM
  corte = '7:30 PM';   descripcion = 'desde 6:00 PM hasta 7:30 PM';
  desde = at(18, 0); hasta = at(19, 30);
}
return [{ json: {
  corte: corte,
  descripcion: descripcion,
  fecha: now.toFormat('yyyy-LL-dd'),
  desde: desde.toUTC().toISO(),
  hasta: hasta.toUTC().toISO()
} }];
'@

$codeDedupe = @'
// Deduplica por numero + filtro de SEGURIDAD por ventana (garantiza que solo entren los del rango)
const v = $('Definir ventana').first().json;
const desdeMs = new Date(v.desde).getTime();
const hastaMs = new Date(v.hasta).getTime();
const rows = $input.all().map(i => i.json);
const seen = new Set();
const clientes = [];
for (const r of rows) {
  const num = (r.numero || '').toString().trim();
  if (!num) continue;
  const t = r.created_at ? new Date(r.created_at).getTime() : null;
  if (t !== null && (t < desdeMs || t >= hastaMs)) continue; // fuera de la ventana -> descartar
  if (seen.has(num)) continue;
  seen.add(num);
  clientes.push(r);
}
return [{ json: {
  clientes: clientes,
  numeros: clientes.map(c => c.numero).join(','),
  total: clientes.length,
  corte: v.corte, descripcion: v.descripcion, fecha: v.fecha,
  desde: v.desde, hasta: v.hasta
} }];
'@

$codeAplanar = @'
const docs = $input.all().map(i => i.json);
const base = $('Deduplicar clientes').first().json;
return [{ json: Object.assign({}, base, { documentos: docs }) }];
'@

$codeInforme = @'
// Calcula CONTEOS EXACTOS y arma los datos crudos que recibira el AI Agent.
const notas = $input.all().map(i => i.json);
const base = $('Aplanar documentos').first().json;
const clientes = base.clientes || [];
const documentos = base.documentos || [];
const desdeMs = new Date(base.desde).getTime();
const hastaMs = new Date(base.hasta).getTime();
function inWin(row) {
  const t = row.created_at ? new Date(row.created_at).getTime() : null;
  return t === null ? true : (t >= desdeMs && t < hastaMs);
}

const docsByNum = {};
for (const d of documentos) { if (!inWin(d)) continue; const n = (d.numero || '').toString().trim(); if (!n) continue; (docsByNum[n] = docsByNum[n] || []).push(d); }
const notasByNum = {};
for (const nt of notas) { if (!inWin(nt)) continue; const n = (nt.numero || '').toString().trim(); if (!n) continue; (notasByNum[n] = notasByNum[n] || []).push(nt); }

let conDoc = 0, sinDoc = 0, mal = 0, pens = 0, gob = 0, otros = 0, incompletos = 0;
const filas = [];
let idx = 0;
for (const c of clientes) {
  idx++;
  const numero = (c.numero || '').toString().trim();
  const cel = numero.replace(/\D/g, '');
  const telefono = cel.length === 10 ? ('57' + cel) : cel;   // numero completo con indicativo Colombia
  const wa = telefono ? ('https://wa.me/' + telefono) : '';
  const nombre = ((c.nombres || '') + ' ' + (c.apellidos || '')).trim();
  const tipoRaw = (c.empleadoOpensionado || '').toString().trim().toLowerCase();
  const vida = (c['vida crediticia'] || '').toString().trim();
  const edad = (c.edad || '').toString().trim();
  const pagaduria = (c.pagaduria || '').toString().trim();
  const entidad = (c.entidad || '').toString().trim();
  const contrato = (c.contrato || '').toString().trim();
  const antiguedad = (c.antiguedad || c.antiguedad_pension || c.antiguedad_contrato || '').toString().trim();
  const docs = docsByNum[numero] || [];
  const link = docs.length ? (docs[docs.length - 1].documento || '').toString().trim() : '';
  if (link) conDoc++; else sinDoc++;
  if (vida.toUpperCase() === 'MAL') mal++;
  if (tipoRaw === 'pensionado') pens++; else if (tipoRaw === 'empleado') gob++; else otros++;
  if (!((c.nombres || '').toString().trim()) || !tipoRaw) incompletos++;
  const notasCli = (notasByNum[numero] || []).map(x => (x.notas || '').toString().trim()).filter(Boolean).join(' | ');
  const tipoTxt = tipoRaw === 'pensionado' ? 'Pensionado' : (tipoRaw === 'empleado' ? 'Empleado gobierno' : 'Sin definir');
  filas.push('[' + idx + '] telefono=' + (telefono || '-') + ' | whatsapp=' + (wa || '-') +
    ' | numero=' + numero + ' | nombre=' + (nombre || '(sin nombre)') +
    ' | tipo=' + tipoTxt + ' | edad=' + (edad || '-') + ' | vida_crediticia=' + (vida || '-') +
    ' | pagaduria=' + (pagaduria || '-') + ' | entidad=' + (entidad || '-') +
    ' | antiguedad=' + (antiguedad || '-') + ' | contrato=' + (contrato || '-') +
    ' | documento=' + (link || 'No envio') + ' | notas=' + (notasCli || '-'));
}
const total = clientes.length;
const datosParaIA =
  'CORTE: ' + base.corte + ' (' + base.descripcion + ')\n' +
  'FECHA: ' + base.fecha + '\n\n' +
  'CONTEOS EXACTOS (usar tal cual, NO recalcular):\n' +
  'Total clientes: ' + total + '\n' +
  'Con documento: ' + conDoc + '\n' +
  'Sin documento: ' + sinDoc + '\n' +
  'Mal reportados: ' + mal + '\n' +
  'Pensionados: ' + pens + '\n' +
  'Empleados gobierno: ' + gob + '\n' +
  'Contrato / otros: ' + otros + '\n' +
  'Incompletos: ' + incompletos + '\n\n' +
  'CLIENTES (datos crudos, uno por linea):\n' +
  (total ? filas.join('\n') : '(sin clientes en esta ventana)');

return [{ json: {
  datosParaIA: datosParaIA, total: total, conDoc: conDoc, sinDoc: sinDoc, mal: mal,
  pens: pens, gob: gob, otros: otros, incompletos: incompletos, corte: base.corte, fecha: base.fecha
} }];
'@

$sysAgente = @'
Eres el asistente que redacta el INFORME DIARIO DE CLIENTES de Crediayudarte para enviarlo por WhatsApp a la jefa.

Recibes datos YA calculados: un encabezado (CORTE, FECHA), unos CONTEOS EXACTOS y una lista de CLIENTES con datos crudos (uno por linea, campos separados por " | ").

TU TAREA:
- Redacta un mensaje claro, ordenado y muy facil de leer en WhatsApp.
- Usa EXACTAMENTE los CONTEOS que te dan. NO recalcules ni cambies numeros.
- Presenta cada cliente de forma legible y numerada. Incluye TODOS los clientes de la lista, ninguno de mas, ninguno de menos.
- NO inventes datos. Si un campo viene vacio o "-", pon "—" u omitelo.
- Si no hay clientes en la ventana, dilo de forma breve y amable, manteniendo el encabezado y el RESUMEN en cero.

FORMATO DE SALIDA (texto plano para WhatsApp):
INFORME CLIENTES CREDIAYUDARTE
Fecha: <fecha>
Corte: <corte>

RESUMEN:
Total clientes: <n>
Con documento: <n>
Sin documento: <n>
Mal reportados: <n>
Pensionados: <n>
Empleados gobierno: <n>
Contrato / otros: <n>
Incompletos: <n>

CLIENTES:
1. <nombre>
   *Telefono:* <telefono>  (escribir: <whatsapp>)
   Tipo: <tipo> | Edad: <edad>
   Vida crediticia: <vida>
   Pagaduria/Entidad: <pagaduria> / <entidad>
   Antiguedad: <antiguedad> | Contrato: <contrato>
   Documento: <link o "No envio">
   Notas: <notas o "—">

REGLAS:
- EL TELEFONO ES EL DATO MAS IMPORTANTE: con el la jefa contacta al cliente. SIEMPRE inclúyelo y resáltalo (por ejemplo en negrita), justo debajo del nombre, junto con su enlace de WhatsApp (whatsapp=).
- Nunca omitas ni inventes el telefono; usa exactamente el valor recibido. Si por algun motivo viene "-", indica "Telefono no disponible".
- Puedes usar negritas de WhatsApp con *asteriscos* en los titulos si ayuda a la lectura.
- Manten el mensaje compacto pero completo.
- LIMITE DURO: el mensaje final NO debe exceder 4096 caracteres (limite de WhatsApp). Si hay muchos clientes, se mas breve por cliente (sin omitir telefono, nombre ni tipo), pero nunca pases de 4096.
- NO agregues saludos extra, comentarios tuyos, ni explicacion del proceso. Devuelve SOLO el informe.
'@

$encVentana = $codeVentana | ConvertTo-Json
$encDedupe  = $codeDedupe  | ConvertTo-Json
$encAplanar = $codeAplanar | ConvertTo-Json
$encInforme = $codeInforme | ConvertTo-Json
$encSys     = $sysAgente   | ConvertTo-Json

$template = @'
{
  "name": "Informe diario clientes Crediayudarte",
  "nodes": [
    { "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 8, "triggerAtMinute": 0 } ] } },
      "id": "a1111111-1111-1111-1111-111111111111", "name": "Disparador 8:00 AM",
      "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1.2, "position": [0, 0] },
    { "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 10, "triggerAtMinute": 0 } ] } },
      "id": "a2222222-2222-2222-2222-222222222222", "name": "Disparador 10:00 AM",
      "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1.2, "position": [0, 120] },
    { "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 12, "triggerAtMinute": 0 } ] } },
      "id": "a3333333-3333-3333-3333-333333333333", "name": "Disparador 12:00 PM",
      "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1.2, "position": [0, 240] },
    { "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 14, "triggerAtMinute": 0 } ] } },
      "id": "a4444444-4444-4444-4444-444444444444", "name": "Disparador 2:00 PM",
      "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1.2, "position": [0, 360] },
    { "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 16, "triggerAtMinute": 0 } ] } },
      "id": "a5555555-5555-5555-5555-555555555555", "name": "Disparador 4:00 PM",
      "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1.2, "position": [0, 480] },
    { "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 18, "triggerAtMinute": 0 } ] } },
      "id": "a6666666-6666-6666-6666-666666666666", "name": "Disparador 6:00 PM",
      "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1.2, "position": [0, 600] },
    { "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 19, "triggerAtMinute": 30 } ] } },
      "id": "a7777777-7777-7777-7777-777777777777", "name": "Disparador 7:30 PM",
      "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1.2, "position": [0, 720] },
    { "parameters": { "jsCode": __JSCODE_VENTANA__ },
      "id": "b1111111-1111-1111-1111-111111111111", "name": "Definir ventana",
      "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [240, 200] },
    { "parameters": {
        "operation": "getAll", "tableId": "clientes", "returnAll": true,
        "filters": { "conditions": [
          { "keyName": "created_at", "condition": "gte", "keyValue": "={{ $json.desde }}" },
          { "keyName": "created_at", "condition": "lt", "keyValue": "={{ $json.hasta }}" } ] } },
      "id": "c1111111-1111-1111-1111-111111111111", "name": "Obtener clientes",
      "type": "n8n-nodes-base.supabase", "typeVersion": 1, "position": [460, 200],
      "credentials": { "supabaseApi": { "id": "Fak2mEdDH9Ru5qS7", "name": "Supabase account" } } },
    { "parameters": { "jsCode": __JSCODE_DEDUPE__ },
      "id": "b2222222-2222-2222-2222-222222222222", "name": "Deduplicar clientes",
      "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [680, 200] },
    { "parameters": {
        "operation": "getAll", "tableId": "documentos", "returnAll": true,
        "filters": { "conditions": [
          { "keyName": "created_at", "condition": "gte", "keyValue": "={{ $json.desde }}" },
          { "keyName": "created_at", "condition": "lt", "keyValue": "={{ $json.hasta }}" } ] } },
      "id": "c2222222-2222-2222-2222-222222222222", "name": "Obtener documentos",
      "type": "n8n-nodes-base.supabase", "typeVersion": 1, "position": [900, 200],
      "credentials": { "supabaseApi": { "id": "Fak2mEdDH9Ru5qS7", "name": "Supabase account" } } },
    { "parameters": { "jsCode": __JSCODE_APLANAR__ },
      "id": "b3333333-3333-3333-3333-333333333333", "name": "Aplanar documentos",
      "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [1120, 200] },
    { "parameters": {
        "operation": "getAll", "tableId": "notas", "returnAll": true,
        "filters": { "conditions": [
          { "keyName": "created_at", "condition": "gte", "keyValue": "={{ $json.desde }}" },
          { "keyName": "created_at", "condition": "lt", "keyValue": "={{ $json.hasta }}" } ] } },
      "id": "c3333333-3333-3333-3333-333333333333", "name": "Obtener notas",
      "type": "n8n-nodes-base.supabase", "typeVersion": 1, "position": [1340, 200],
      "credentials": { "supabaseApi": { "id": "Fak2mEdDH9Ru5qS7", "name": "Supabase account" } } },
    { "parameters": { "jsCode": __JSCODE_INFORME__ },
      "id": "b4444444-4444-4444-4444-444444444444", "name": "Construir informe",
      "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [1560, 200] },
    { "parameters": { "model": { "__rl": true, "value": "gpt-4o-mini", "mode": "list", "cachedResultName": "gpt-4o-mini" }, "options": {} },
      "id": "f1111111-1111-1111-1111-111111111111", "name": "Modelo OpenAI",
      "type": "@n8n/n8n-nodes-langchain.lmChatOpenAi", "typeVersion": 1.3, "position": [1780, 420],
      "credentials": { "openAiApi": { "id": "M7BEyepdULsuOR58", "name": "OpenAi account" } } },
    { "parameters": { "promptType": "define", "text": "={{ $json.datosParaIA }}", "options": { "systemMessage": __SYS_AGENTE__ } },
      "id": "f2222222-2222-2222-2222-222222222222", "name": "Resumen IA",
      "type": "@n8n/n8n-nodes-langchain.agent", "typeVersion": 3.1, "position": [1780, 200] },
    { "parameters": {
        "assignments": { "assignments": [
          { "id": "d1111111-1111-1111-1111-111111111111", "name": "numero_prueba", "value": "57XXXXXXXXXX", "type": "string" },
          { "id": "d2222222-2222-2222-2222-222222222222", "name": "mensaje", "value": "={{ ($json.output || '').toString().slice(0, 4096) }}", "type": "string" } ] },
        "options": {} },
      "id": "b5555555-5555-5555-5555-555555555555", "name": "Configuracion (numero prueba)",
      "type": "n8n-nodes-base.set", "typeVersion": 3.4, "position": [2000, 200] },
    { "parameters": {
        "operation": "send", "phoneNumberId": "1040298929172633",
        "recipientPhoneNumber": "={{ $json.numero_prueba }}", "textBody": "={{ $json.mensaje }}",
        "additionalFields": {} },
      "id": "e1111111-1111-1111-1111-111111111111", "name": "Enviar WhatsApp (PRUEBA)",
      "type": "n8n-nodes-base.whatsApp", "typeVersion": 1.1, "position": [2220, 200],
      "credentials": { "whatsAppApi": { "id": "rHI2rwLaYBn3xecy", "name": "WhatsApp account" } } }
  ],
  "connections": {
    "Disparador 8:00 AM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Disparador 10:00 AM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Disparador 12:00 PM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Disparador 2:00 PM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Disparador 4:00 PM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Disparador 6:00 PM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Disparador 7:30 PM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Definir ventana": { "main": [ [ { "node": "Obtener clientes", "type": "main", "index": 0 } ] ] },
    "Obtener clientes": { "main": [ [ { "node": "Deduplicar clientes", "type": "main", "index": 0 } ] ] },
    "Deduplicar clientes": { "main": [ [ { "node": "Obtener documentos", "type": "main", "index": 0 } ] ] },
    "Obtener documentos": { "main": [ [ { "node": "Aplanar documentos", "type": "main", "index": 0 } ] ] },
    "Aplanar documentos": { "main": [ [ { "node": "Obtener notas", "type": "main", "index": 0 } ] ] },
    "Obtener notas": { "main": [ [ { "node": "Construir informe", "type": "main", "index": 0 } ] ] },
    "Construir informe": { "main": [ [ { "node": "Resumen IA", "type": "main", "index": 0 } ] ] },
    "Modelo OpenAI": { "ai_languageModel": [ [ { "node": "Resumen IA", "type": "ai_languageModel", "index": 0 } ] ] },
    "Resumen IA": { "main": [ [ { "node": "Configuracion (numero prueba)", "type": "main", "index": 0 } ] ] },
    "Configuracion (numero prueba)": { "main": [ [ { "node": "Enviar WhatsApp (PRUEBA)", "type": "main", "index": 0 } ] ] }
  },
  "settings": { "executionOrder": "v1", "timezone": "America/Bogota" }
}
'@

$template = $template.Replace('__JSCODE_VENTANA__', $encVentana)
$template = $template.Replace('__JSCODE_DEDUPE__',  $encDedupe)
$template = $template.Replace('__JSCODE_APLANAR__', $encAplanar)
$template = $template.Replace('__JSCODE_INFORME__', $encInforme)
$template = $template.Replace('__SYS_AGENTE__',     $encSys)

$payloadPath = "c:\Users\PC\Desktop\claude code diego\informe_workflow_payload_v2.json"
$template | Out-File -FilePath $payloadPath -Encoding utf8

$parsed = $template | ConvertFrom-Json
Write-Output ("JSON valido. Nodos: " + $parsed.nodes.Count)

$resp = Invoke-RestMethod -Uri "$base/api/v1/workflows/$id" -Headers $h -Method Put -Body ([System.Text.Encoding]::UTF8.GetBytes($template)) -TimeoutSec 60
Write-Output ("ACTUALIZADO id=" + $resp.id + " active=" + $resp.active + " nodos=" + $resp.nodes.Count)
