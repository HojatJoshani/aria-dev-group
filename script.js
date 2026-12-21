// Mobile menu
(function () {
  const btn = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  if (!btn || !links) return;
  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }));
})();

// Neural / AI particle canvas on hero
(function () {
  const canvas = document.getElementById('net');
  if (!canvas) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, pts = [], raf, t = 0;
  const colors = ['124,255,203', '69,227,255', '169,124,255'];

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = Math.floor(canvas.offsetWidth * dpr);
    h = canvas.height = Math.floor(canvas.offsetHeight * dpr);
    const n = Math.min(100, Math.floor((w * h) / 24000));
    pts = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - .5) * .4,
      vy: (Math.random() - .5) * .4,
      c: colors[i % colors.length],
      r: (Math.random() * 1.8 + 1)
    }));
  }

  function tick() {
    t += 0.008;
    ctx.clearRect(0, 0, w, h);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const R = 150 * dpr;
    for (const p of pts) {
      p.x += p.vx + Math.sin(t + p.y * 0.002) * 0.1;
      p.y += p.vy + Math.cos(t + p.x * 0.002) * 0.1;
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      if (p.y > h + 20) p.y = -20;
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const d = Math.hypot(dx, dy);
        if (d < R) {
          const a = (1 - d / R) * 0.2;
          ctx.strokeStyle = `rgba(${pts[i].c},${a})`;
          ctx.lineWidth = dpr * 0.6;
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
      ctx.fillStyle = `rgba(${pts[i].c},0.75)`;
      ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, pts[i].r * dpr, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }

  resize(); tick();
  addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); tick(); });
})();

// Persian-digit counter
(function () {
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.textContent = fa(e.dataset.count)); return; }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.textContent = fa(el.dataset.count);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  els.forEach(e => obs.observe(e));
})();

// Reveal on scroll
(function () {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
})();

// Header blur on scroll
(function () {
  const header = document.getElementById('header');
  if (!header) return;
  addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.style.background = 'rgba(3,5,10,.85)';
    } else {
      header.style.background = 'rgba(3,5,10,.6)';
    }
  });
})();

// Contact form handler
(function () {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  const btn = document.getElementById('submitBtn');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    note.textContent = '';
    btn.disabled = true;
    btn.textContent = 'ارسال در حال انجام…';

    const formData = new FormData(form);
    const body = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        note.innerHTML = 'پیام شما با موفقیت ارسال شد. در ۱ تا ۲ روز کاری پاسخ می‌دهیم.';
        note.style.color = '#7CFFCB';
        form.reset();
      } else if (data.error === 'email_not_configured') {
        // Fallback: open mailto
        note.innerHTML = 'پരConfiguration ایمیل فعلاً فعال نیست. می‌توانید مستقیماً ایمیل بزنید.';
        note.style.color = '#ff7ad9';
        const mailto = `mailto:hello@ariadevgroup.ir?subject=پیام از سایت آریا&body=نام: ${body.name}%0Aراه تماس: ${body.contact}%0Aپیام: ${body.message}`;
        setTimeout(() => { location.href = mailto; }, 800);
      } else {
        note.innerHTML = 'خطا در ارسال. لطفاً دوباره تلاش کنید.';
        note.style.color = '#ff7ad9';
      }
    } catch (err) {
      note.innerHTML = 'خطا در اتصال به سرور. لطفاً دوباره تلاش کنید.';
      note.style.color = '#ff7ad9';
    } finally {
      btn.disabled = false;
      btn.textContent = 'ارسال پیام';
    }
  });
})();
