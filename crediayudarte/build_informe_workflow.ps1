# Construye y crea (INACTIVO) el workflow "Informe diario clientes Crediayudarte" via API REST de n8n.
# No modifica flujo_crediayudarte. No envia mensajes. Numero destino = placeholder.

$ErrorActionPreference = "Stop"
$base = "https://flujos.crediayudarte.co"
$key  = $env:N8N_API_KEY
if (-not $key) { throw "Set `$env:N8N_API_KEY before running this script." }
$h = @{ "X-N8N-API-KEY" = $key; "Content-Type" = "application/json" }

# ---------- jsCode de cada nodo Code (literal, no interpolar) ----------
$codeVentana = @'
// Define la ventana de tiempo segun el corte (hora Colombia America/Bogota)
const now = DateTime.now().setZone('America/Bogota');
const h = now.hour + now.minute / 60;
const inicioDia = now.startOf('day');
let corte, desde;
if (h < 12) {            // ~8:00 AM -> apertura del dia
  corte = '8:00 AM';
  desde = inicioDia;
} else if (h < 17) {     // ~3:00 PM -> nuevos desde el corte de la manana
  corte = '3:00 PM';
  desde = inicioDia.set({ hour: 8, minute: 0, second: 0, millisecond: 0 });
} else {                 // ~7:30 PM -> cierre del dia completo
  corte = '7:30 PM';
  desde = inicioDia;
}
const hasta = now;
return [{ json: {
  corte: corte,
  fecha: now.toFormat('yyyy-LL-dd'),
  desde: desde.toUTC().toISO(),
  hasta: hasta.toUTC().toISO(),
  inicioDia: inicioDia.toUTC().toISO(),
  ahora: now.toUTC().toISO()
} }];
'@

$codeDedupe = @'
// Deduplica clientes por numero y arma metadatos para los siguientes nodos
const rows = $input.all().map(i => i.json);
const seen = new Set();
const clientes = [];
for (const r of rows) {
  const num = (r.numero || '').toString().trim();
  if (!num || seen.has(num)) continue;
  seen.add(num);
  clientes.push(r);
}
const v = $('Definir ventana').first().json;
return [{ json: {
  clientes: clientes,
  numeros: clientes.map(c => c.numero).join(','),
  total: clientes.length,
  corte: v.corte,
  fecha: v.fecha,
  inicioDia: v.inicioDia,
  ahora: v.ahora
} }];
'@

$codeAplanar = @'
// Colapsa las filas de documentos en un solo item junto con los clientes ya deduplicados
const docs = $input.all().map(i => i.json);
const base = $('Deduplicar clientes').first().json;
return [{ json: Object.assign({}, base, { documentos: docs }) }];
'@

$codeInforme = @'
// Une clientes + documentos + notas por numero, clasifica y arma el mensaje final
const notas = $input.all().map(i => i.json);
const base = $('Aplanar documentos').first().json;
const clientes = base.clientes || [];
const documentos = base.documentos || [];

const docsByNum = {};
for (const d of documentos) {
  const n = (d.numero || '').toString().trim();
  if (!n) continue;
  (docsByNum[n] = docsByNum[n] || []).push(d);
}
const notasByNum = {};
for (const nt of notas) {
  const n = (nt.numero || '').toString().trim();
  if (!n) continue;
  (notasByNum[n] = notasByNum[n] || []).push(nt);
}

let conDoc = 0, sinDoc = 0, mal = 0, pens = 0, gob = 0, otros = 0, incompletos = 0;
const lineas = [];
let idx = 0;
for (const c of clientes) {
  idx++;
  const numero = (c.numero || '').toString().trim();
  const nombre = ((c.nombres || '') + ' ' + (c.apellidos || '')).trim() || '(sin nombre)';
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
  if (tipoRaw === 'pensionado') pens++;
  else if (tipoRaw === 'empleado') gob++;
  else otros++;

  const faltaNombre = !((c.nombres || '').toString().trim());
  const faltaTipo = !tipoRaw;
  if (faltaNombre || faltaTipo) incompletos++;

  const notasCli = (notasByNum[numero] || [])
    .map(x => (x.notas || '').toString().trim()).filter(Boolean).join(' | ') || '-';
  const tipoTxt = tipoRaw === 'pensionado' ? 'Pensionado'
    : (tipoRaw === 'empleado' ? 'Empleado gobierno' : 'Sin definir');

  lineas.push(
    idx + '. ' + numero + ' - ' + nombre + '\n' +
    '   Tipo: ' + tipoTxt + '\n' +
    '   Edad: ' + (edad || '-') + '\n' +
    '   Vida crediticia: ' + (vida || '-') + '\n' +
    '   Pagaduria/Entidad: ' + (pagaduria || '-') + ' / ' + (entidad || '-') + '\n' +
    '   Antiguedad: ' + (antiguedad || '-') + '\n' +
    '   Contrato: ' + (contrato || '-') + '\n' +
    '   Documento: ' + (link || 'No envio') + '\n' +
    '   Notas: ' + notasCli
  );
}

const total = clientes.length;
const resumen =
  'INFORME CLIENTES CREDIAYUDARTE\n' +
  'Fecha: ' + base.fecha + '\n' +
  'Corte: ' + base.corte + '\n\n' +
  'RESUMEN:\n' +
  'Total clientes: ' + total + '\n' +
  'Con documento: ' + conDoc + '\n' +
  'Sin documento: ' + sinDoc + '\n' +
  'Mal reportados: ' + mal + '\n' +
  'Pensionados: ' + pens + '\n' +
  'Empleados gobierno: ' + gob + '\n' +
  'Contrato / otros: ' + otros + '\n' +
  'Incompletos: ' + incompletos + '\n\n' +
  'CLIENTES:';

const mensaje = total
  ? (resumen + '\n' + lineas.join('\n\n'))
  : (resumen + '\n(Sin clientes nuevos en este corte)');

return [{ json: {
  mensaje: mensaje, total: total, conDoc: conDoc, sinDoc: sinDoc, mal: mal,
  pens: pens, gob: gob, otros: otros, incompletos: incompletos,
  corte: base.corte, fecha: base.fecha
} }];
'@

# ---------- Codifica los jsCode como literales JSON ----------
$encVentana = $codeVentana | ConvertTo-Json
$encDedupe  = $codeDedupe  | ConvertTo-Json
$encAplanar = $codeAplanar | ConvertTo-Json
$encInforme = $codeInforme | ConvertTo-Json

# ---------- Plantilla del workflow (estructura escrita a mano = anidamiento correcto) ----------
$template = @'
{
  "name": "Informe diario clientes Crediayudarte",
  "nodes": [
    {
      "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 8, "triggerAtMinute": 0 } ] } },
      "id": "a1111111-1111-1111-1111-111111111111",
      "name": "Disparador 8:00 AM",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1.2,
      "position": [0, 0]
    },
    {
      "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 15, "triggerAtMinute": 0 } ] } },
      "id": "a2222222-2222-2222-2222-222222222222",
      "name": "Disparador 3:00 PM",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1.2,
      "position": [0, 200]
    },
    {
      "parameters": { "rule": { "interval": [ { "field": "days", "triggerAtHour": 19, "triggerAtMinute": 30 } ] } },
      "id": "a3333333-3333-3333-3333-333333333333",
      "name": "Disparador 7:30 PM",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1.2,
      "position": [0, 400]
    },
    {
      "parameters": { "jsCode": __JSCODE_VENTANA__ },
      "id": "b1111111-1111-1111-1111-111111111111",
      "name": "Definir ventana",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [240, 200]
    },
    {
      "parameters": {
        "operation": "getAll",
        "tableId": "clientes",
        "returnAll": true,
        "filters": { "conditions": [
          { "keyName": "created_at", "condition": "gte", "keyValue": "={{ $json.desde }}" },
          { "keyName": "created_at", "condition": "lt", "keyValue": "={{ $json.hasta }}" }
        ] }
      },
      "id": "c1111111-1111-1111-1111-111111111111",
      "name": "Obtener clientes",
      "type": "n8n-nodes-base.supabase",
      "typeVersion": 1,
      "position": [460, 200],
      "credentials": { "supabaseApi": { "id": "Fak2mEdDH9Ru5qS7", "name": "Supabase account" } }
    },
    {
      "parameters": { "jsCode": __JSCODE_DEDUPE__ },
      "id": "b2222222-2222-2222-2222-222222222222",
      "name": "Deduplicar clientes",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [680, 200]
    },
    {
      "parameters": {
        "operation": "getAll",
        "tableId": "documentos",
        "returnAll": true,
        "filters": { "conditions": [
          { "keyName": "created_at", "condition": "gte", "keyValue": "={{ $json.inicioDia }}" },
          { "keyName": "created_at", "condition": "lt", "keyValue": "={{ $json.ahora }}" }
        ] }
      },
      "id": "c2222222-2222-2222-2222-222222222222",
      "name": "Obtener documentos",
      "type": "n8n-nodes-base.supabase",
      "typeVersion": 1,
      "position": [900, 200],
      "credentials": { "supabaseApi": { "id": "Fak2mEdDH9Ru5qS7", "name": "Supabase account" } }
    },
    {
      "parameters": { "jsCode": __JSCODE_APLANAR__ },
      "id": "b3333333-3333-3333-3333-333333333333",
      "name": "Aplanar documentos",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1120, 200]
    },
    {
      "parameters": {
        "operation": "getAll",
        "tableId": "notas",
        "returnAll": true,
        "filters": { "conditions": [
          { "keyName": "created_at", "condition": "gte", "keyValue": "={{ $json.inicioDia }}" },
          { "keyName": "created_at", "condition": "lt", "keyValue": "={{ $json.ahora }}" }
        ] }
      },
      "id": "c3333333-3333-3333-3333-333333333333",
      "name": "Obtener notas",
      "type": "n8n-nodes-base.supabase",
      "typeVersion": 1,
      "position": [1340, 200],
      "credentials": { "supabaseApi": { "id": "Fak2mEdDH9Ru5qS7", "name": "Supabase account" } }
    },
    {
      "parameters": { "jsCode": __JSCODE_INFORME__ },
      "id": "b4444444-4444-4444-4444-444444444444",
      "name": "Construir informe",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1560, 200]
    },
    {
      "parameters": {
        "assignments": { "assignments": [
          { "id": "d1111111-1111-1111-1111-111111111111", "name": "numero_prueba", "value": "57XXXXXXXXXX", "type": "string" },
          { "id": "d2222222-2222-2222-2222-222222222222", "name": "mensaje", "value": "={{ $json.mensaje }}", "type": "string" }
        ] },
        "options": {}
      },
      "id": "b5555555-5555-5555-5555-555555555555",
      "name": "Configuracion (numero prueba)",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.4,
      "position": [1780, 200]
    },
    {
      "parameters": {
        "operation": "send",
        "phoneNumberId": "1040298929172633",
        "recipientPhoneNumber": "={{ $json.numero_prueba }}",
        "textBody": "={{ $json.mensaje }}",
        "additionalFields": {}
      },
      "id": "e1111111-1111-1111-1111-111111111111",
      "name": "Enviar WhatsApp (PRUEBA)",
      "type": "n8n-nodes-base.whatsApp",
      "typeVersion": 1.1,
      "position": [2000, 200],
      "credentials": { "whatsAppApi": { "id": "rHI2rwLaYBn3xecy", "name": "WhatsApp account" } }
    }
  ],
  "connections": {
    "Disparador 8:00 AM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Disparador 3:00 PM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Disparador 7:30 PM": { "main": [ [ { "node": "Definir ventana", "type": "main", "index": 0 } ] ] },
    "Definir ventana": { "main": [ [ { "node": "Obtener clientes", "type": "main", "index": 0 } ] ] },
    "Obtener clientes": { "main": [ [ { "node": "Deduplicar clientes", "type": "main", "index": 0 } ] ] },
    "Deduplicar clientes": { "main": [ [ { "node": "Obtener documentos", "type": "main", "index": 0 } ] ] },
    "Obtener documentos": { "main": [ [ { "node": "Aplanar documentos", "type": "main", "index": 0 } ] ] },
    "Aplanar documentos": { "main": [ [ { "node": "Obtener notas", "type": "main", "index": 0 } ] ] },
    "Obtener notas": { "main": [ [ { "node": "Construir informe", "type": "main", "index": 0 } ] ] },
    "Construir informe": { "main": [ [ { "node": "Configuracion (numero prueba)", "type": "main", "index": 0 } ] ] },
    "Configuracion (numero prueba)": { "main": [ [ { "node": "Enviar WhatsApp (PRUEBA)", "type": "main", "index": 0 } ] ] }
  },
  "settings": { "executionOrder": "v1", "timezone": "America/Bogota" }
}
'@

$template = $template.Replace('__JSCODE_VENTANA__', $encVentana)
$template = $template.Replace('__JSCODE_DEDUPE__',  $encDedupe)
$template = $template.Replace('__JSCODE_APLANAR__', $encAplanar)
$template = $template.Replace('__JSCODE_INFORME__', $encInforme)

# Guardar payload para revision
$payloadPath = "c:\Users\PC\Desktop\claude code diego\informe_workflow_payload.json"
$template | Out-File -FilePath $payloadPath -Encoding utf8

# Auto-validacion: debe parsear como JSON
$parsed = $template | ConvertFrom-Json
Write-Output ("JSON valido. Nodos en payload: " + $parsed.nodes.Count)

# Crear (INACTIVO por defecto)
$resp = Invoke-RestMethod -Uri "$base/api/v1/workflows" -Headers $h -Method Post -Body ([System.Text.Encoding]::UTF8.GetBytes($template)) -TimeoutSec 60
Write-Output ("CREADO id=" + $resp.id + " active=" + $resp.active + " name=" + $resp.name)
$resp.id | Out-File -FilePath "c:\Users\PC\Desktop\claude code diego\informe_workflow_id.txt" -Encoding utf8
