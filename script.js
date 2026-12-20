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

// Neural / AI particle canvas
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
    const n = Math.min(90, Math.floor((w * h) / 22000));
    pts = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - .5) * .35,
      vy: (Math.random() - .5) * .35,
      c: colors[i % colors.length],
      r: (Math.random() * 1.6 + 1)
    }));
  }

  function tick() {
    t += 0.008;
    ctx.clearRect(0, 0, w, h);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const R = 155 * dpr;
    for (const p of pts) {
      p.x += p.vx + Math.sin(t + p.y * 0.002) * 0.08;
      p.y += p.vy + Math.cos(t + p.x * 0.002) * 0.08;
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
          const a = (1 - d / R) * 0.22;
          ctx.strokeStyle = `rgba(${pts[i].c},${a})`;
          ctx.lineWidth = dpr * 0.7;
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
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const target = +en.target.dataset.count, t0 = performance.now(), dur = 1500;
      (function step(t) {
        const k = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
        en.target.textContent = fa(Math.round(target * eased));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: .4 });
  els.forEach(e => io.observe(e));
})();

// Reveal on scroll
(function () {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach(i => i.classList.add('visible')); return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
  }, { threshold: .12 });
  items.forEach(i => io.observe(i));
})();

// Contact form: real POST to /api/contact (Resend)
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const btn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const payload = {
      name: (fd.get('name') || '').toString().trim(),
      org: (fd.get('org') || '').toString().trim(),
      contact: (fd.get('contact') || '').toString().trim(),
      message: (fd.get('message') || '').toString().trim(),
    };

    if (btn) { btn.disabled = true; btn.textContent = 'در حال ارسال...'; }
    if (status) { status.className = 'form-status'; status.textContent = ''; }

    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok) {
        if (status) { status.className = 'form-status ok'; status.textContent = 'پیام شما ارسال شد. تا یک روز کاری با شما تماس می‌گیریم.'; }
        form.reset();
      } else {
        throw new Error(data.error || 'send_failed');
      }
    } catch (err) {
      // fallback to mailto if API not configured
      const subject = encodeURIComponent('درخواست جلسه - گروه توسعه آریا');
      const body = encodeURIComponent(`نام: ${payload.name}\nسازمان: ${payload.org || '-'}\nراه تماس: ${payload.contact}\n\nپیام:\n${payload.message || '-'}`);
      if (status) {
        status.className = 'form-status err';
        status.innerHTML = 'ارسال خودکار در دسترس نبود. <a href="mailto:hello@ariadevgroup.ir?subject=' + subject + '&body=' + body + '" style="color:#7CFFCB">ارسال از طریق ایمیل</a>';
      }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'ارسال پیام'; }
    }
  });
})();
