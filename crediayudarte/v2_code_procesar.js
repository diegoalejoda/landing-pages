// Procesa la salida del agente Daniel:
// 1) Separa el mensaje al cliente del bloque [[TICKET]]{...}[[/TICKET]]
// 2) Valida el ticket de forma determinista (no se manda a cocina si falta algo)
// 3) Genera un hash para evitar tickets duplicados
const out = $json.output ?? $json.text ?? $json.response ?? '';
let raw = String(out);

let ticketJson = null;
let customer = raw;
const m = raw.match(/\[\[TICKET\]\]([\s\S]*?)\[\[\/TICKET\]\]/i);
if (m) {
  customer = raw.replace(m[0], '');
  let tRaw = m[1].replace(/```json/gi, '').replace(/```/g, '').trim();
  try { ticketJson = JSON.parse(tRaw); } catch (e) { ticketJson = null; }
}
// limpia cualquier marcador residual que el modelo pudiera dejar
customer = customer.replace(/\[\[[^\]]*\]\]/g, '').trim();
if (!customer) customer = 'Listo ✅';

const has = v => v !== null && v !== undefined && String(v).trim() !== '';
const num = v => {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number') return v;
  return Number(String(v).replace(/[^\d.-]/g, '')) || 0;
};
const cop = v => '$' + num(v).toLocaleString('es-CO');

let ready = false, ticketText = '', missing = [];
if (ticketJson) {
  const c = ticketJson.cliente || {}, e = ticketJson.entrega || {}, p = ticketJson.pedido || {}, pay = ticketJson.pago || {};
  if (!has(c.nombre)) missing.push('nombre del cliente');
  if (!has(c.numero)) missing.push('número del cliente');
  if (!Array.isArray(p.items) || p.items.length === 0) missing.push('productos');
  if (!num(p.subtotal)) missing.push('subtotal');
  if (!num(p.total)) missing.push('total');
  if (!has(e.tipo)) missing.push('tipo de entrega');
  const tipo = String(e.tipo || '').toUpperCase();
  if (tipo.includes('DOMICILIO')) {
    if (!has(e.direccion)) missing.push('dirección');
    if (!has(e.barrio)) missing.push('barrio');
    if (!has(e.referencia)) missing.push('referencia');
    if (num(p.domicilio) === 0) missing.push('valor del domicilio');
  }
  if (tipo.includes('RECOGIDA') || tipo.includes('LOCAL')) {
    if (!has(e.hora_recogida)) missing.push('hora de recogida');
  }
  if (!has(pay.metodo)) missing.push('método de pago');
  const metodo = String(pay.metodo || '').toUpperCase();
  const total = num(p.total), nequi = num(pay.nequi_enviado), efe = num(pay.efectivo_pendiente);
  if (metodo === 'NEQUI' || metodo === 'TRANSFERENCIA') {
    if (pay.comprobante_validado !== true) missing.push('comprobante validado');
    if (nequi < total) missing.push('pago Nequi insuficiente');
  }
  if (metodo === 'MIXTO') {
    if (pay.comprobante_validado !== true) missing.push('comprobante validado');
    if (nequi <= 0) missing.push('valor enviado por Nequi');
    if (nequi + efe < total) missing.push('pago mixto incompleto');
  }
  ready = ticketJson.listo_para_cocina === true && missing.length === 0;
  if (ready) {
    const items = (p.items || []).map(i =>
      `- ${i.cantidad || 1} x ${i.producto || i.nombre || 'Producto'}` +
      (i.modificadores ? ` (${i.modificadores})` : '') +
      (i.valor_total ? ` - ${cop(i.valor_total)}` : '')
    ).join('\n');
    const entregaTxt = tipo.includes('DOMICILIO')
      ? `Entrega: Domicilio\nDirección: ${e.direccion}\nBarrio: ${e.barrio}\nReferencia: ${e.referencia}`
      : `Entrega: Recoge en local\nHora llegada: ${e.hora_recogida}`;
    const pagoTxt = metodo === 'MIXTO'
      ? `Método: Mixto\nNequi enviado: ${cop(nequi)}\nEfectivo pendiente: ${cop(efe)}`
      : (metodo === 'NEQUI' || metodo === 'TRANSFERENCIA')
        ? `Método: Nequi\nNequi enviado: ${cop(nequi)}` + (nequi > total ? `\nSobrante: ${cop(nequi - total)} - entregar cambio` : '')
        : `Método: Efectivo\nValor a cobrar: ${cop(total)}`;
    ticketText = `🧾 NUEVO PEDIDO - BURGER HOUSE 24\n\nCliente: ${c.nombre}\nNúmero: ${c.numero}\n\n${entregaTxt}\n\nPedido:\n${items}\n\nSubtotal: ${cop(p.subtotal)}\nDomicilio: ${cop(p.domicilio)}\nTotal: ${cop(p.total)}\n\nPago:\n${pagoTxt}\n\nEstado: AUTORIZADO PARA COCINA`;
  }
}

// hash simple para deduplicar tickets idénticos
const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return String(h); };
const ticketHash = ready ? hash(ticketText) : '';
const numero = String($('datos').item.json.numero || '').replace(/\D/g, '');

return [{ json: { customer, ready, ticketText, ticketHash, numero, motivo: missing.join(', ') } }];
