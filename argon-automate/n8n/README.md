# Flujo n8n — "Cliente nuevo"

Cuando alguien envía el formulario de la landing, n8n recibe los datos por webhook
y manda **inmediatamente** un correo con el asunto `🔔 Cliente nuevo: <empresa>` y la
información organizada en una tabla.

```
[Webhook POST /cliente-nuevo]  ->  [Enviar correo "Cliente nuevo"]
```

## 1. Importar el flujo

1. Abre n8n → menú `⋮` (arriba a la derecha) → **Import from File**.
2. Selecciona `cliente-nuevo-workflow.json`.

## 2. Configurar la credencial de correo (SMTP)

El nodo **Enviar correo** usa SMTP. Para Gmail:

1. En tu cuenta de Google activa la **verificación en 2 pasos**.
2. Crea una **Contraseña de aplicación**: https://myaccount.google.com/apppasswords
3. En n8n → el nodo de correo → **Credential** → *Create New* → SMTP:
   - **Host:** `smtp.gmail.com`
   - **Port:** `465`  ·  **SSL/TLS:** activado
   - **User:** `mariluarevalotoro@gmail.com`
   - **Password:** la contraseña de aplicación (16 letras, sin espacios)
4. Si quieres recibir los avisos en otro correo, cambia el campo **To** del nodo.

## 3. Activar y copiar la URL

1. Activa el workflow (toggle **Active**, arriba a la derecha).
2. En el nodo Webhook copia la **Production URL**
   (algo como `https://TU-N8N/webhook/cliente-nuevo`).
3. Pégala en `.env.local` del proyecto:
   ```
   NEXT_PUBLIC_N8N_WEBHOOK_URL=https://TU-N8N/webhook/cliente-nuevo
   ```
4. Reinicia el dev server (`npm run dev`) para que tome la variable.

## Probar

- En n8n pulsa **Listen for test event** y usa la URL `/webhook-test/cliente-nuevo`
  en `.env.local`, o simplemente envía el formulario con el workflow **activo**.
- Deberías recibir el correo "Cliente nuevo" en segundos.

## Datos que llegan al webhook (`$json.body`)

| Campo       | Origen en el formulario           |
|-------------|-----------------------------------|
| `empresa`   | Nombre de la empresa              |
| `correo`    | Correo de la empresa              |
| `actividad` | ¿A qué se dedica tu empresa?      |
| `sector`    | Sector (o el texto de "Otro…")    |
| `solucion`  | ¿Qué solución te interesa?        |
| `mensaje`   | ¿Qué te gustaría mejorar? (opc.)  |
| `enviadoEn` | Fecha/hora ISO del envío          |
