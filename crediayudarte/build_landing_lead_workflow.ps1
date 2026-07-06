# Construye y crea (INACTIVO) el workflow "Landing CrediAyudarte - Captura y Scoring de Leads" via API REST de n8n.
# No modifica flujo_crediayudarte. No envia WhatsApps reales (numero destino = placeholder).

$ErrorActionPreference = "Stop"
$base = "https://flujos.crediayudarte.co"
$key  = $env:N8N_API_KEY
if (-not $key) { throw "Set `$env:N8N_API_KEY before running this script." }
$h = @{ "X-N8N-API-KEY" = $key; "Content-Type" = "application/json" }

# ---------- jsCode de cada nodo Code (literal, no interpolar) ----------
$codeNormalizar = @'
const body = $input.first().json.body || $input.first().json;

const nombre = (body.nombre || '').toString().trim();
const telefonoRaw = (body.telefono || '').toString().trim();
const perfil = (body.perfil || '').toString().trim();
const vidaCrediticia = (body.vida_crediticia || '').toString().trim();

const cel = telefonoRaw.replace(/\D/g, '');
const telefono = cel.length === 10 ? ('57' + cel) : cel;
const whatsapp = telefono ? ('https://wa.me/' + telefono) : '';

const datosParaIA =
  'Nombre: ' + (nombre || '(sin nombre)') + '\n' +
  'Telefono: ' + (telefono || '-') + '\n' +
  'Tipo de perfil: ' + (perfil || '-') + '\n' +
  'Estado en centrales de riesgo: ' + (vidaCrediticia || '-');

return [{ json: {
  nombre: nombre,
  telefono: telefono,
  whatsapp: whatsapp,
  perfil: perfil,
  vida_crediticia: vidaCrediticia,
  datosParaIA: datosParaIA
} }];
'@

$codeParsear = @'
const datos = $('Normalizar datos').first().json;
const rawOutput = ($json.output || '').toString();

let score = 50;
let prioridad = 'media';
let resumen = 'No se pudo determinar el detalle del analisis automaticamente.';

try {
  const match = rawOutput.match(/\{[\s\S]*\}/);
  const jsonText = match ? match[0] : rawOutput;
  const parsed = JSON.parse(jsonText);

  if (typeof parsed.score === 'number' && parsed.score >= 1 && parsed.score <= 100) {
    score = Math.round(parsed.score);
  }
  if (['alta', 'media', 'baja'].includes((parsed.prioridad || '').toString().toLowerCase())) {
    prioridad = parsed.prioridad.toString().toLowerCase();
  } else {
    prioridad = score >= 70 ? 'alta' : (score >= 40 ? 'media' : 'baja');
  }
  if (parsed.resumen) {
    resumen = parsed.resumen.toString().slice(0, 500);
  }
} catch (e) {
  if (datos.vida_crediticia === 'Bien reportado') {
    score = 75; prioridad = 'alta';
    resumen = 'Lead bien reportado (fallback automatico): candidato a Credito con Libranza, requiere revision manual del analisis IA.';
  } else if (datos.vida_crediticia === 'Mal reportado') {
    score = 40; prioridad = 'media';
    resumen = 'Lead mal reportado (fallback automatico): candidato a Credito para Reportados, requiere revision manual del analisis IA.';
  } else {
    score = 50; prioridad = 'media';
    resumen = 'No se pudo determinar el analisis automaticamente; requiere revision manual.';
  }
}

return [{ json: Object.assign({}, datos, {
  score: score,
  prioridad: prioridad,
  resumen: resumen
}) }];
'@

# ---------- System prompt del AI Agent (literal, no interpolar) ----------
$systemPrompt = @'
Eres el motor de calificacion de leads (scoring de viabilidad crediticia) para CrediAyudarte, una empresa de asesoria financiera en Colombia especializada en pensionados y empleados publicos.

CONTEXTO DE NEGOCIO:
- CrediAyudarte ofrece principalmente "Credito con Libranza" (descuento directo de nomina o mesada pensional) a una tasa preferencial de 1.35% mensual (16.2% E.A.). Este producto es el de MAYOR viabilidad y rentabilidad para la empresa, y aplica idealmente a personas "Pensionado" o "Empleado publico" que esten "Bien reportado" en centrales de riesgo (no tienen reportes negativos). Estos son los leads MAS VALIOSOS.
- CrediAyudarte tambien ofrece "Credito para Reportados" y planes de "Saneamiento de Credito en Mora" para personas "Mal reportado" en centrales de riesgo. Este producto SI es viable y la empresa SI puede ayudar a estas personas, pero el proceso es mas largo, la tasa depende de evaluacion caso por caso, y la probabilidad de conversion/cierre rapido es menor. Estos leads NO son invalidos ni deben recibir puntajes muy bajos (no menores a ~25-30 en general), pero su viabilidad de cierre rapido es menor que la de un lead "Bien reportado".
- Los dos perfiles aceptados son "Empleado publico" y "Pensionado" - ambos son perfiles objetivo validos para CrediAyudarte (ambos tienen ingresos estables via nomina/mesada que permiten descuento por libranza). No penalices a uno frente al otro de forma significativa.

TU TAREA:
Recibes los datos de un lead capturado en la pagina web (nombre, telefono, tipo de perfil, estado en centrales de riesgo). Debes:
1. Asignar un SCORE de 1 a 100 que represente la VIABILIDAD CREDITICIA y probabilidad de que CrediAyudarte pueda ofrecerle un producto y cerrar el negocio rapidamente.
2. Asignar una PRIORIDAD: "alta" (score >= 70), "media" (score 40-69), o "baja" (score < 40).
3. Escribir un RESUMEN breve (1-2 frases, en espanol, dirigido al equipo de ventas) explicando el porque del score y que producto recomendar (Libranza vs. Credito para Reportados / Saneamiento).

GUIA DE SCORING (orientativa, usa tu criterio):
- Pensionado o Empleado publico + Bien reportado -> score alto, tipicamente 75-95. Producto recomendado: Credito con Libranza al 1.35% mensual.
- Pensionado o Empleado publico + Mal reportado -> score medio-bajo, tipicamente 30-55. Producto recomendado: Credito para Reportados / Saneamiento de Credito en Mora. Aclara que requiere evaluacion adicional.
- Si falta informacion clave (nombre o telefono vacios/invalidos), reduce el score moderadamente y mencionalo en el resumen.

FORMATO DE SALIDA - IMPORTANTE:
Responde UNICAMENTE con un objeto JSON valido, sin texto adicional, sin markdown, sin bloques de codigo, con EXACTAMENTE esta forma:
{"score": <numero entero entre 1 y 100>, "prioridad": "<alta|media|baja>", "resumen": "<texto breve>"}

No agregues explicaciones fuera del JSON. No uses comillas simples. No agregues saltos de linea dentro del JSON.
'@

# ---------- Codifica jsCode / systemMessage como literales JSON ----------
$encNormalizar = $codeNormalizar | ConvertTo-Json
$encParsear    = $codeParsear    | ConvertTo-Json
$encSystemPrompt = $systemPrompt | ConvertTo-Json

# ---------- Plantilla del workflow (estructura escrita a mano = anidamiento correcto) ----------
$template = @'
{
  "name": "Landing CrediAyudarte - Captura y Scoring de Leads",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "landing-lead-score",
        "responseMode": "responseNode",
        "options": {}
      },
      "id": "w1111111-1111-1111-1111-111111111111",
      "name": "Recibir lead",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2,
      "position": [0, 0],
      "webhookId": "landing-lead-score"
    },
    {
      "parameters": { "jsCode": __JSCODE_NORMALIZAR__ },
      "id": "w2222222-2222-2222-2222-222222222222",
      "name": "Normalizar datos",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [240, 0]
    },
    {
      "parameters": {
        "promptType": "define",
        "text": "={{ $json.datosParaIA }}",
        "options": { "systemMessage": __SYSTEM_PROMPT__ }
      },
      "id": "w3333333-3333-3333-3333-333333333333",
      "name": "Calificar lead",
      "type": "@n8n/n8n-nodes-langchain.agent",
      "typeVersion": 3.1,
      "position": [460, 0]
    },
    {
      "parameters": {
        "model": { "__rl": true, "value": "gpt-4o-mini", "mode": "list", "cachedResultName": "gpt-4o-mini" },
        "options": {}
      },
      "id": "w4444444-4444-4444-4444-444444444444",
      "name": "Modelo OpenAI",
      "type": "@n8n/n8n-nodes-langchain.lmChatOpenAi",
      "typeVersion": 1.3,
      "position": [460, 220],
      "credentials": { "openAiApi": { "id": "M7BEyepdULsuOR58", "name": "OpenAi account" } }
    },
    {
      "parameters": { "jsCode": __JSCODE_PARSEAR__ },
      "id": "w5555555-5555-5555-5555-555555555555",
      "name": "Parsear JSON Robusto",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [680, 0]
    },
    {
      "parameters": {
        "tableId": "leads_landing",
        "fieldsUi": {
          "fieldValues": [
            { "fieldId": "nombre", "fieldValue": "={{ $json.nombre }}" },
            { "fieldId": "telefono", "fieldValue": "={{ $json.telefono }}" },
            { "fieldId": "perfil", "fieldValue": "={{ $json.perfil }}" },
            { "fieldId": "vida_crediticia", "fieldValue": "={{ $json.vida_crediticia }}" },
            { "fieldId": "score", "fieldValue": "={{ $json.score }}" },
            { "fieldId": "prioridad", "fieldValue": "={{ $json.prioridad }}" },
            { "fieldId": "resumen", "fieldValue": "={{ $json.resumen }}" }
          ]
        }
      },
      "id": "w6666666-6666-6666-6666-666666666666",
      "name": "Guardar lead en Supabase",
      "type": "n8n-nodes-base.supabase",
      "typeVersion": 1,
      "position": [900, 0],
      "credentials": { "supabaseApi": { "id": "Fak2mEdDH9Ru5qS7", "name": "Supabase account" } }
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ JSON.stringify({ ok: true, message: \"Solicitud recibida\" }) }}",
        "options": {
          "responseHeaders": {
            "entries": [
              { "name": "Access-Control-Allow-Origin", "value": "*" },
              { "name": "Access-Control-Allow-Methods", "value": "POST, OPTIONS" },
              { "name": "Access-Control-Allow-Headers", "value": "Content-Type" }
            ]
          }
        }
      },
      "id": "w9999999-9999-9999-9999-999999999999",
      "name": "Responder a la landing",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.1,
      "position": [1120, 0]
    },
    {
      "parameters": {
        "conditions": {
          "options": { "caseSensitive": true, "leftValue": "", "typeValidation": "loose", "version": 2 },
          "combinator": "or",
          "conditions": [
            {
              "id": "cond-score",
              "leftValue": "={{ $('Parsear JSON Robusto').first().json.score }}",
              "rightValue": 70,
              "operator": { "type": "number", "operation": "gte" }
            },
            {
              "id": "cond-prioridad",
              "leftValue": "={{ $('Parsear JSON Robusto').first().json.prioridad }}",
              "rightValue": "alta",
              "operator": { "type": "string", "operation": "equals" }
            }
          ]
        },
        "options": {}
      },
      "id": "w7777777-7777-7777-7777-777777777777",
      "name": "Lead prioritario?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2.2,
      "position": [1340, 0]
    },
    {
      "parameters": {
        "operation": "send",
        "phoneNumberId": "1040298929172633",
        "recipientPhoneNumber": "57XXXXXXXXXX",
        "textBody": "={{ '🔥 *NUEVO LEAD PRIORITARIO - CrediAyudarte*\\n\\n*Nombre:* ' + $('Parsear JSON Robusto').first().json.nombre + '\\n*Telefono:* ' + $('Parsear JSON Robusto').first().json.telefono + '\\n*WhatsApp:* ' + $('Parsear JSON Robusto').first().json.whatsapp + '\\n*Perfil:* ' + $('Parsear JSON Robusto').first().json.perfil + '\\n*Estado centrales de riesgo:* ' + $('Parsear JSON Robusto').first().json.vida_crediticia + '\\n*Score:* ' + $('Parsear JSON Robusto').first().json.score + '/100\\n*Prioridad:* ' + $('Parsear JSON Robusto').first().json.prioridad + '\\n\\n*Resumen IA:* ' + $('Parsear JSON Robusto').first().json.resumen }}",
        "additionalFields": {}
      },
      "id": "w8888888-8888-8888-8888-888888888888",
      "name": "Alertar equipo de ventas",
      "type": "n8n-nodes-base.whatsApp",
      "typeVersion": 1.1,
      "position": [1560, 160],
      "credentials": { "whatsAppApi": { "id": "rHI2rwLaYBn3xecy", "name": "WhatsApp account" } }
    }
  ],
  "connections": {
    "Recibir lead": { "main": [ [ { "node": "Normalizar datos", "type": "main", "index": 0 } ] ] },
    "Normalizar datos": { "main": [ [ { "node": "Calificar lead", "type": "main", "index": 0 } ] ] },
    "Modelo OpenAI": { "ai_languageModel": [ [ { "node": "Calificar lead", "type": "ai_languageModel", "index": 0 } ] ] },
    "Calificar lead": { "main": [ [ { "node": "Parsear JSON Robusto", "type": "main", "index": 0 } ] ] },
    "Parsear JSON Robusto": { "main": [ [ { "node": "Guardar lead en Supabase", "type": "main", "index": 0 } ] ] },
    "Guardar lead en Supabase": { "main": [ [ { "node": "Responder a la landing", "type": "main", "index": 0 } ] ] },
    "Responder a la landing": { "main": [ [ { "node": "Lead prioritario?", "type": "main", "index": 0 } ] ] },
    "Lead prioritario?": { "main": [ [ { "node": "Alertar equipo de ventas", "type": "main", "index": 0 } ], [] ] }
  },
  "settings": { "executionOrder": "v1", "timezone": "America/Bogota" }
}
'@

$template = $template.Replace('__JSCODE_NORMALIZAR__', $encNormalizar)
$template = $template.Replace('__JSCODE_PARSEAR__', $encParsear)
$template = $template.Replace('__SYSTEM_PROMPT__', $encSystemPrompt)

# Guardar payload para revision
$payloadPath = "c:\Users\PC\Desktop\claude code diego\landing_lead_workflow_payload.json"
$template | Out-File -FilePath $payloadPath -Encoding utf8

# Auto-validacion: debe parsear como JSON
$parsed = $template | ConvertFrom-Json
Write-Output ("JSON valido. Nodos en payload: " + $parsed.nodes.Count)

# Crear (INACTIVO por defecto)
$resp = Invoke-RestMethod -Uri "$base/api/v1/workflows" -Headers $h -Method Post -Body ([System.Text.Encoding]::UTF8.GetBytes($template)) -TimeoutSec 60
Write-Output ("CREADO id=" + $resp.id + " active=" + $resp.active + " name=" + $resp.name)
$resp.id | Out-File -FilePath "c:\Users\PC\Desktop\claude code diego\landing_lead_workflow_id.txt" -Encoding utf8
