$ErrorActionPreference='Stop'
$b='c:\Users\PC\Desktop\claude code diego'
$prompt = Get-Content "$b\v2_prompt_daniel.txt" -Raw -Encoding utf8
$codeJs = Get-Content "$b\v2_code_procesar.js" -Raw -Encoding utf8
$src = Get-Content "$b\hamburgueseria_workflow.json" -Raw -Encoding utf8 | ConvertFrom-Json
$bn=@{}; foreach($n in $src.nodes){ $bn[$n.name]=$n }
function Cl($o){ ($o|ConvertTo-Json -Depth 40|ConvertFrom-Json) }
function Nid(){ [guid]::NewGuid().ToString() }
$keep=@('WhatsApp Trigger2','IF - Solo WhatsApp Burger','Ignorar evento no Burger','datos','If','Redis','Switch','push mensaje','Wait','Redis1','If2','Redis2','Code in JavaScript','Edit Fields5','No Operation, do nothing','Download media1','Descargar audio WB','Transcribe a recording','Edit Fields','Download media','Descargar imagen WB','Analyze image','Edit Fields2','Download media2','Descargar Documento WB','Editar_message_documentos','Edit Fields3','Redis Chat Memory','Calculator','Send message','Send message1')
$nodes=[System.Collections.ArrayList]@(); foreach($k in $keep){ [void]$nodes.Add($bn[$k]) }
function Nd($n){ $nodes|Where-Object{ $_.name -eq $n } }
$x=Nd 'Edit Fields2'; $x.parameters.assignments.assignments=@([pscustomobject]@{id=Nid;name='message';type='string';value="={{ '[IMAGEN_ANALIZADA] ' + (`$json[0]?.content?.[0]?.text || '') }}"})
$x=Nd 'Editar_message_documentos'; $x.parameters.assignments.assignments=@([pscustomobject]@{id=Nid;name='message';type='string';value="=[DOCUMENTO] El cliente envió un archivo: {{ `$('WhatsApp Trigger2').item.json.messages?.[0]?.document?.filename || 'sin nombre' }}"})
$x=Nd 'Send message'; $x.parameters.recipientPhoneNumber="={{ `$json.numero }}"; $x.parameters.textBody="={{ `$json.customer }}"
$x=Nd 'Send message1'; $x.parameters.recipientPhoneNumber='573176703835'; $x.parameters.textBody="={{ `$('procesar_respuesta').item.json.ticketText }}"
$v=Cl $bn['Edit Fields']; $v.id=Nid; $v.name='Edit Fields video'; $v.position=@(-400,1200); $v.parameters.assignments.assignments=@([pscustomobject]@{id=Nid;name='message';type='string';value='=[VIDEO] El cliente envió un video.'}); [void]$nodes.Add($v)
$m=Cl $bn['OpenAI Chat Model']; $m.id=Nid; $m.name='Modelo Daniel'; $m.position=@(700,700); [void]$nodes.Add($m)
$d=Cl $bn['venta']; $d.id=Nid; $d.name='Daniel'; $d.position=@(700,400); $d.parameters.text="={{ `$('Edit Fields3').item.json.message.messageContent }}"; $d.parameters.options.systemMessage='__PROMPT__'; [void]$nodes.Add($d)
(Nd 'Redis Chat Memory').position=@(900,700); (Nd 'Calculator').position=@(1100,700)
$pr=Cl $bn['Code in JavaScript']; $pr.id=Nid; $pr.name='procesar_respuesta'; $pr.position=@(1050,400); $pr.parameters.jsCode='__CODE__'; [void]$nodes.Add($pr)
$vision=(Nd 'Analyze image').parameters.text; (Nd 'Analyze image').parameters.text='__VISION__'
$rg=Cl $bn['Redis1']; $rg.id=Nid; $rg.name='Redis get ticket'; $rg.position=@(1450,520); $rg.parameters.operation='get'; $rg.parameters.propertyName='lastTicketHash'; $rg.parameters.key="={{ 'ticket:sent:burgerhouse24:' + `$json.numero }}"; [void]$nodes.Add($rg)
$ic=Cl $bn['If1']; $ic.id=Nid; $ic.name='If enviar a cocina'; $ic.position=@(1650,520); $ic.parameters.conditions.conditions=@([pscustomobject]@{id=Nid;leftValue="={{ `$('procesar_respuesta').item.json.ready }}";rightValue='';operator=[pscustomobject]@{type='boolean';operation='true';singleValue=$true}},[pscustomobject]@{id=Nid;leftValue="={{ `$('procesar_respuesta').item.json.ticketHash }}";rightValue="={{ `$json.lastTicketHash }}";operator=[pscustomobject]@{type='string';operation='notEquals';name='filter.operator.notEquals'}}); $ic.parameters.conditions.combinator='and'; $ic.parameters.conditions.options.typeValidation='loose'; $ic.parameters.looseTypeValidation=$true; [void]$nodes.Add($ic)
$rs=Cl $bn['Redis1']; $rs.id=Nid; $rs.name='Redis set ticket'; $rs.position=@(2050,440); $rs.parameters=[pscustomobject]@{operation='set';key="={{ 'ticket:sent:burgerhouse24:' + `$('procesar_respuesta').item.json.numero }}";value="={{ `$('procesar_respuesta').item.json.ticketHash }}";keyType='automatic';expire=$true;ttl=21600}; [void]$nodes.Add($rs)
$edges=@('WhatsApp Trigger2|main|0|IF - Solo WhatsApp Burger','IF - Solo WhatsApp Burger|main|0|datos','IF - Solo WhatsApp Burger|main|1|Ignorar evento no Burger','datos|main|0|If','If|main|0|Redis','If|main|1|Switch','Switch|main|0|Download media1','Switch|main|1|Download media','Switch|main|2|push mensaje','Switch|main|3|Download media2','Switch|main|4|Edit Fields video','Download media1|main|0|Descargar audio WB','Descargar audio WB|main|0|Transcribe a recording','Transcribe a recording|main|0|Edit Fields','Edit Fields|main|0|Edit Fields3','Download media|main|0|Descargar imagen WB','Descargar imagen WB|main|0|Analyze image','Analyze image|main|0|Edit Fields2','Edit Fields2|main|0|Edit Fields3','push mensaje|main|0|Wait','Wait|main|0|Redis1','Redis1|main|0|If2','If2|main|0|Redis2','If2|main|1|No Operation, do nothing','Redis2|main|0|Code in JavaScript','Code in JavaScript|main|0|Edit Fields5','Edit Fields5|main|0|Edit Fields3','Download media2|main|0|Descargar Documento WB','Descargar Documento WB|main|0|Editar_message_documentos','Editar_message_documentos|main|0|Edit Fields3','Edit Fields video|main|0|Edit Fields3','Edit Fields3|main|0|Daniel','Modelo Daniel|ai_languageModel|0|Daniel','Redis Chat Memory|ai_memory|0|Daniel','Calculator|ai_tool|0|Daniel','Daniel|main|0|procesar_respuesta','procesar_respuesta|main|0|Send message','procesar_respuesta|main|0|Redis get ticket','Redis get ticket|main|0|If enviar a cocina','If enviar a cocina|main|0|Send message1','Send message1|main|0|Redis set ticket')
$conn=[ordered]@{}
foreach($e in $edges){ $p=$e -split '\|'; $s=$p[0];$t=$p[1];$oi=[int]$p[2];$tg=$p[3]; if(-not $conn.Contains($s)){ $conn[$s]=@{} }; if(-not $conn[$s].ContainsKey($t)){ $conn[$s][$t]=New-Object System.Collections.ArrayList }; while($conn[$s][$t].Count -le $oi){ [void]$conn[$s][$t].Add((New-Object System.Collections.ArrayList)) }; [void]$conn[$s][$t][$oi].Add([pscustomobject]@{node=$tg;type=$t;index=0}) }
$body=[ordered]@{name='hamburgueseria v2 (optimizada)';nodes=@($nodes);connections=$conn;settings=@{executionOrder='v1'}}
$json=$body|ConvertTo-Json -Depth 30
Add-Type -AssemblyName System.Web.Extensions
$ser=New-Object System.Web.Script.Serialization.JavaScriptSerializer
$ser.MaxJsonLength=[int]::MaxValue
$json=$json.Replace('"__PROMPT__"',$ser.Serialize($prompt)).Replace('"__CODE__"',$ser.Serialize($codeJs)).Replace('"__VISION__"',$ser.Serialize($vision))
# validar antes de enviar
$null = $json | ConvertFrom-Json
[System.IO.File]::WriteAllText("$b\v2_workflow_body.json",$json,(New-Object System.Text.UTF8Encoding($false)))
$key=$env:N8N_API_KEY
if (-not $key) { throw "Set `$env:N8N_API_KEY before running this script." }
$h=@{'X-N8N-API-KEY'=$key;'Content-Type'='application/json'}
try {
  $created=Invoke-RestMethod -Uri 'https://flujos.crediayudarte.co/api/v1/workflows' -Headers $h -Method POST -Body ([System.Text.Encoding]::UTF8.GetBytes($json)) -TimeoutSec 60
  "CREADO id=$($created.id) name=$($created.name) nodes=$($nodes.Count)" | Out-File "$b\v2_result.txt" -Encoding utf8
} catch {
  $resp=$_.Exception.Response
  if($resp){ $sr=New-Object System.IO.StreamReader($resp.GetResponseStream()); ("STATUS "+[int]$resp.StatusCode+" :: "+$sr.ReadToEnd()) | Out-File "$b\v2_result.txt" -Encoding utf8 }
  else { ("ERR "+$_.Exception.Message) | Out-File "$b\v2_result.txt" -Encoding utf8 }
}
