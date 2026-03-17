/**
 * CARDADOR ABOGADOS — main.js
 */
(function () {
  'use strict';

  /* ── HEADER SCROLL ─────────────────────── */
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* ── MENÚ MÓVIL ────────────────────────── */
  const burger = document.getElementById('hamburger');
  const nav    = document.getElementById('nav');

  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.classList.toggle('open', open);
  });

  document.querySelectorAll('.nav a').forEach(a =>
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      burger.classList.remove('open');
    })
  );

  /* ── SMOOTH SCROLL ─────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      window.scrollTo({
        top: t.getBoundingClientRect().top + window.scrollY - (header.offsetHeight + 12),
        behavior: 'smooth'
      });
    });
  });

  /* ── SCROLL REVEAL ─────────────────────── */
  const revealTargets = document.querySelectorAll(
    '.prob, .svc, .step, .tc1, .tc2, .tc3, .clink, .about__wrap'
  );

  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger dentro de un padre común
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const idx = siblings.indexOf(el);
    if (idx > 0) el.style.transitionDelay = `${idx * 60}ms`;
  });

  const ro = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        ro.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  revealTargets.forEach(el => ro.observe(el));

  /* ── CONTADORES ────────────────────────── */
  document.querySelectorAll('[data-target]').forEach(el => {
    const target = +el.dataset.target;
    let started = false;

    const co = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) {
        started = true;
        const dur = 1400, step = 16;
        const inc = target / (dur / step);
        let v = 0;
        const t = setInterval(() => {
          v = Math.min(v + inc, target);
          el.textContent = Math.round(v);
          if (v >= target) clearInterval(t);
        }, step);
        co.disconnect();
      }
    }, { threshold: 0.5 });

    co.observe(el);
  });

  /* ── WA BUBBLE ─────────────────────────── */
  const waFloat = document.getElementById('waFloat');
  if (waFloat) {
    setTimeout(() => waFloat.classList.add('visible'), 2800);
  }

  /* ── MOBAR — ocultar en sección contacto ── */
  const mobar   = document.getElementById('mobar');
  const contact = document.getElementById('contacto');

  if (mobar && contact) {
    window.addEventListener('scroll', () => {
      const r = contact.getBoundingClientRect();
      const visible = r.top < window.innerHeight && r.bottom > 0;
      mobar.style.opacity = visible ? '0' : '1';
      mobar.style.pointerEvents = visible ? 'none' : 'auto';
    }, { passive: true });
  }

  /* ── FORMULARIO ────────────────────────── */
  const form      = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const btnTxt    = document.getElementById('btnTxt');
  const btnSpin   = document.getElementById('btnSpin');
  const formOk    = document.getElementById('formOk');

  if (!form) return;

  const rules = {
    nombre:    v => v.trim().length >= 2   ? '' : 'Escribe tu nombre',
    telefono:  v => /^[\d\s+\-()]{7,15}$/.test(v.trim()) ? '' : 'Introduce un teléfono válido',
    servicio:  v => v ? '' : 'Selecciona el área',
    privacidad: (_, el) => el.checked ? '' : 'Debes aceptar la política de privacidad',
  };

  // Limpiar errores en tiempo real
  Object.keys(rules).forEach(name => {
    const el = form.elements[name];
    if (!el) return;
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
      el.classList.remove('error');
      const errEl = document.getElementById('err-' + name);
      if (errEl) errEl.textContent = '';
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    Object.entries(rules).forEach(([name, fn]) => {
      const el   = form.elements[name];
      const msg  = fn(el?.value || '', el);
      const errEl = document.getElementById('err-' + name);
      if (msg) {
        valid = false;
        if (el) el.classList.add('error');
        if (errEl) errEl.textContent = msg;
      }
    });

    if (!valid) {
      form.querySelector('.error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Estado cargando
    submitBtn.disabled = true;
    btnTxt.style.display  = 'none';
    btnSpin.style.display = 'inline';

    // === INTEGRACIÓN REAL ===
    // Opción A — Formspree (gratuito, configurar en 2 min):
    // fetch('https://formspree.io/f/TU_ID_AQUI', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     nombre:   form.nombre.value,
    //     telefono: form.telefono.value,
    //     servicio: form.servicio.value,
    //     urgencia: form.urgencia.value,
    //     mensaje:  form.mensaje.value,
    //   })
    // }).then(r => r.ok ? showOk() : showErr())
    //   .catch(showErr);
    //
    // Opción B — EmailJS:
    // emailjs.send('SERVICE', 'TEMPLATE', { ...datos })
    //   .then(showOk).catch(showErr);
    // ========================

    // Demo: simular envío (quitar en producción)
    setTimeout(showOk, 1100);
  });

  function showOk() {
    const area = form.servicio.options[form.servicio.selectedIndex]?.text || '';
    const urgencia = form.urgencia.options[form.urgencia.selectedIndex]?.text || '';
    const nombre = form.nombre.value.trim();
    const tel    = form.telefono.value.trim();
    const msg = encodeURIComponent(
      `Hola Francisco, acabo de enviar el formulario de consulta.\n` +
      `Nombre: ${nombre}\nTeléfono: ${tel}\nÁrea: ${area}\nUrgencia: ${urgencia}`
    );

    const waBtn = formOk.querySelector('a.btn--brand');
    if (waBtn) waBtn.href = `https://wa.me/34722615658?text=${msg}`;

    form.style.display   = 'none';
    formOk.style.display = 'block';
    formOk.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function showErr() {
    submitBtn.disabled    = false;
    btnTxt.style.display  = 'inline';
    btnSpin.style.display = 'none';
    alert('Error al enviar. Llámanos directamente: 722 615 658');
  }

})();
