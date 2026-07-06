# Deployment Runbook — BiiO MVP

Stack: **Supabase** (Postgres + Auth + Storage + Edge Functions) + **Cloudflare Pages** (frontend) + **Wompi Web Checkout** (pagos).
Costo fijo: Supabase Pro $25/mo + Cloudflare Pages $0 ≈ **$26/mo**.

> ⚠️ **Ruta crítica:** la aprobación del comercio en Wompi toma días o semanas. Crea la cuenta y sube los documentos **hoy** (ver Fase 0 del [plan de integración Wompi](./2026-06-11-wompi-integration-plan.md)). Todo el desarrollo funciona contra el sandbox.

---

## 1. Supabase

1. Crea el proyecto en [supabase.com](https://supabase.com) (plan Pro, región `us-east-1` o la más cercana).
2. Vincula el repo local y aplica las migraciones:

   ```bash
   supabase login
   supabase link --project-ref <PROJECT_REF>
   supabase db push          # aplica supabase/migrations/0001..0003
   ```

   Esto crea el esquema completo, las políticas RLS, el bucket `trainer-docs`, el cubo inicial, las tarifas (Prime $80.000 / Core $70.000 / Flow $50.000), la asignación de tiers por hora y los 18 festivos de 2026.

3. **Auth:** en Dashboard → Authentication → Providers → Email: desactiva "Confirm email" para el MVP (los entrenadores quedan operativos al registrarse; reactívalo si hay abuso).

4. **Bootstrap del admin:** regístrate en la app como entrenador con el correo del equipo y luego, en SQL Editor:

   ```sql
   update profiles set role = 'admin', trainer_status = 'approved' where email = 'tu-correo@biio.co';
   ```

5. **Edge functions** (los pagos NO funcionan sin esto):

   ```bash
   supabase functions deploy wompi-webhook --no-verify-jwt
   supabase functions deploy create-booking
   supabase functions deploy create-reservation
   supabase functions deploy cancel-booking
   supabase functions deploy request-review
   ```

   `wompi-webhook` lleva `--no-verify-jwt` porque Wompi llama sin token; la función verifica la firma `X-Event-Checksum` por su cuenta. `create-reservation` debe poder ser llamada por usuarios anónimos: Supabase exige por defecto el header `Authorization` con el anon key, que supabase-js envía automáticamente — no necesita `--no-verify-jwt`.

6. **Secrets de las funciones** (sandbox primero, producción al go-live):

   ```bash
   supabase secrets set WOMPI_EVENTS_SECRET=<events secret del dashboard Wompi>
   supabase secrets set WOMPI_INTEGRITY_SECRET=<integrity secret del dashboard Wompi>
   ```

## 2. Cloudflare Pages

1. Sube el repo a GitHub/GitLab y conéctalo en Cloudflare Pages → Create project.
2. Configuración de build:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - El archivo `public/_redirects` ya enruta el SPA (`/* /index.html 200`).
3. Variables de entorno (Production y Preview):
   - `VITE_SUPABASE_URL` = `https://<PROJECT_REF>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = anon key (Dashboard → Settings → API)
   - `VITE_WOMPI_PUBLIC_KEY` = `pub_test_…` (sandbox) → `pub_prod_…` (go-live)
4. Dominio: agrega el dominio propio en Custom Domains (HTTPS automático).

## 3. Wompi

1. **Cuenta y verificación** (Fase 0 del plan): RUT, cámara de comercio, cédula del representante legal, cuenta bancaria de la empresa (Bancolombia recomendado).
2. **Branding:** sube el logo PNG (fondo transparente) en "Información del comercio" — aparece en el checkout y en los correos de comprobante.
3. **Llaves:** copia public key, events secret e integrity secret de cada ambiente (sandbox y producción son independientes).
4. **Webhook:** registra la URL de eventos en cada ambiente:

   ```
   https://<PROJECT_REF>.supabase.co/functions/v1/wompi-webhook
   ```

5. **Métodos de pago habilitados:** PSE, Nequi, tarjetas, Botón Bancolombia. Verifica la tabla de comisiones vigente antes de fijar precios.

## 4. Pruebas en sandbox (antes del go-live)

Con las llaves `pub_test_…` configuradas:

- [ ] Reserva de cupo de estudiante con tarjeta de prueba **APPROVED** → cupo confirmado, fila en `payments`, roster del entrenador actualizado, payout incrementado.
- [ ] Tarjeta **DECLINED** → reserva liberada, cupo disponible de nuevo.
- [ ] PSE banco de pruebas y Nequi sandbox.
- [ ] Reserva del cubo (entrenador) aprobada → slot bloqueado en el calendario, clase publicada.
- [ ] Carrera de hold: dos navegadores compitiendo por el último cupo/slot → solo uno confirma.
- [ ] Checkout abandonado (cerrar el navegador tras pagar) → el webhook confirma igual.
- [ ] Reenvío de eventos desde el dashboard de Wompi → sin efectos duplicados (idempotencia).
- [ ] Cancelación de entrenador con estudiantes pagos → penalidad correcta y solicitudes de reembolso creadas.

## 5. Go-live

- [ ] Comercio Wompi aprobado → cambiar `VITE_WOMPI_PUBLIC_KEY` a `pub_prod_…` en Cloudflare y los secrets de producción en Supabase (`supabase secrets set …`).
- [ ] Registrar la URL del webhook en el ambiente de **producción** de Wompi.
- [ ] Transacción real de $1.000 COP por **cada** método de pago (PSE, Nequi, tarjeta) y verificación end-to-end.
- [ ] Verificar que el correo de comprobante llega con el logo/nombre de BiiO.
- [ ] Confirmar con el admin la asignación de tiers de las horas 7:00, 19:00 y 21:00 (no aparecen en el flyer de tarifas; valores semilla: 7→Core, 19→Prime, 21→Flow — editables en Admin → Calendario y tarifas).
- [ ] Actualizar los números de WhatsApp en la tabla `app_config`.
- [ ] Abogado: términos de responsabilidad validados. Contador: tratamiento tributario de los fondos de estudiantes en tránsito (decisión 6).

## Limitaciones conocidas del MVP (aceptadas en el PRD)

- Reembolsos y payouts son **manuales** (dashboard Wompi / transferencia bancaria); la app los registra y los marca.
- El código del candado se pega manualmente en cada reserva (Admin → Reservas). La app lo revela al entrenador 1 hora antes (regla aplicada en la UI; un entrenador técnico podría leer su propio registro antes — riesgo aceptado con persona en sitio).
- El enlace de reseña se genera en la app y se comparte por correo/WhatsApp manualmente (sin servicio de email transaccional en el MVP).
- Notificaciones solo in-app + comprobantes de Wompi.
- Si Wompi aprueba un pago después de expirado el hold de 15 min y el cupo/slot ya fue tomado, el registro queda `needs_review` y el admin reembolsa manualmente (notificación automática al admin).

## Operación diaria del admin

1. **Solicitudes** de entrenadores → revisar documentos, editar perfil público, aprobar.
2. **Reservas** → pegar códigos de candado del día (app del proveedor del candado → campo en la reserva).
3. **Pagos a entrenadores** → transferir los payouts vencidos (clase + 24h) y marcarlos.
4. **Reembolsos** → ejecutar en el dashboard de Wompi y marcar procesado.
5. **Reseñas** → moderar comentarios.
