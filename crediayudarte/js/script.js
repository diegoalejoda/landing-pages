// CrediAyudarte — Landing Page
// Menú móvil + sombra de header al hacer scroll

document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      nav.classList.toggle('is-open');
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => nav.classList.remove('is-open'));
    });
  }

  const header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
    });
  }
});

// ===================== Animaciones al hacer scroll =====================
document.addEventListener('DOMContentLoaded', () => {
  const revealSelectors = [
    '.section-head',
    '.plan-card',
    '.benefit',
    '.highlight',
    '.service-card',
    '.simulator__intro',
    '.sim-table',
    '.testimonial-card',
    '.social__content',
    '.social__embed',
    '.cta',
    '.lead-form-intro',
    '.lead-form-card',
  ].join(', ');

  const revealEls = document.querySelectorAll(revealSelectors);

  if (!('IntersectionObserver' in window) || !revealEls.length) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const groups = new Map();
  revealEls.forEach((el) => {
    el.classList.add('reveal');
    const parent = el.parentElement;
    const index = groups.get(parent) || 0;
    el.style.transitionDelay = `${Math.min(index, 4) * 0.1}s`;
    groups.set(parent, index + 1);
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach((el) => observer.observe(el));
});

// ===================== Formulario de captura de leads =====================
// Flujo activo en n8n: guarda cada envío como fila en Google Sheets.
const SHEET_WEBHOOK_URL = 'https://flujos.crediayudarte.co/webhook/landing-form-sheet';
// Flujo de scoring con IA (actualmente inactivo): se envía en paralelo sin bloquear el formulario.
const LEAD_WEBHOOK_URL = 'https://flujos.crediayudarte.co/webhook/landing-lead-score';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('leadForm');
  if (!form) return;

  const submitBtn = document.getElementById('leadFormSubmit');
  const feedback = document.getElementById('leadFormFeedback');
  const fields = {
    nombre: form.querySelector('#leadNombre'),
    telefono: form.querySelector('#leadTelefono'),
  };

  function clearErrors() {
    form.querySelectorAll('.form-group').forEach((g) => g.classList.remove('has-error'));
    form.querySelectorAll('.form-error').forEach((e) => { e.textContent = ''; });
  }

  function setError(name, message) {
    const errorEl = form.querySelector(`[data-error-for="${name}"]`);
    if (errorEl) errorEl.textContent = message;
    const group = errorEl ? errorEl.closest('.form-group') : null;
    if (group) group.classList.add('has-error');
  }

  function getRadioValue(name) {
    const checked = form.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : '';
  }

  function showFeedback(type, message) {
    feedback.textContent = '';
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttributeNS('http://www.w3.org/1999/xlink', 'href', type === 'success' ? '#icon-check-circle' : '#icon-alert-circle');
    icon.appendChild(use);
    feedback.appendChild(icon);
    feedback.appendChild(document.createTextNode(message));
    feedback.className = 'form-feedback is-visible ' + (type === 'success' ? 'is-success' : 'is-error');
  }

  function hideFeedback() {
    feedback.className = 'form-feedback';
    feedback.textContent = '';
  }

  function validate() {
    let valid = true;
    clearErrors();
    hideFeedback();

    const nombre = fields.nombre.value.trim();
    if (!nombre) { setError('leadNombre', 'Por favor ingresa tu nombre.'); valid = false; }

    const telefono = fields.telefono.value.trim();
    const telefonoDigits = telefono.replace(/\D/g, '');
    if (!telefono) {
      setError('leadTelefono', 'Por favor ingresa tu número de WhatsApp.');
      valid = false;
    } else if (telefonoDigits.length < 10) {
      setError('leadTelefono', 'Ingresa un número válido (mínimo 10 dígitos).');
      valid = false;
    }

    const perfil = getRadioValue('perfil');
    if (!perfil) { setError('perfil', 'Selecciona tu situación laboral.'); valid = false; }

    const vidaCrediticia = getRadioValue('vida_crediticia');
    if (!vidaCrediticia) { setError('vida_crediticia', 'Selecciona tu estado en centrales de riesgo.'); valid = false; }

    return { valid, nombre, telefonoDigits, perfil, vidaCrediticia };
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const result = validate();
    if (!result.valid) return;

    const payload = {
      nombre: result.nombre,
      telefono: result.telefonoDigits,
      perfil: result.perfil,
      vida_crediticia: result.vidaCrediticia,
      origen: 'landing-page',
      fecha: new Date().toISOString(),
    };

    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;
    hideFeedback();

    // Envío al flujo de scoring con IA (en paralelo, sin bloquear el envío principal)
    fetch(LEAD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});

    try {
      const response = await fetch(SHEET_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Respuesta no exitosa: ' + response.status);

      showFeedback('success', '¡Gracias! Hemos recibido tu solicitud. Un asesor te contactará muy pronto por WhatsApp.');
      form.reset();
    } catch (err) {
      showFeedback('error', 'Hubo un problema al enviar tu solicitud. Por favor intenta de nuevo o escríbenos directamente por WhatsApp.');
    } finally {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  });
});
