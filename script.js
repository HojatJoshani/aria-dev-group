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

// Neural-network canvas in the hero
(function () {
  const canvas = document.getElementById('net');
  if (!canvas) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, pts = [], raf;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = Math.floor(canvas.offsetWidth * dpr);
    h = canvas.height = Math.floor(canvas.offsetHeight * dpr);
    const n = Math.min(70, Math.floor(w * h / 26000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const R = 150 * dpr;
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.hypot(dx, dy);
        if (d < R) {
          ctx.strokeStyle = `rgba(55,210,178,${(1 - d / R) * .18})`;
          ctx.lineWidth = dpr * .7;
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(91,140,255,.5)';
      ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 1.6 * dpr, 0, 7); ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }

  resize(); tick();
  addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); tick(); });
})();

// Persian-digit counter for the stats
(function () {
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.textContent = fa(e.dataset.count)); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const target = +en.target.dataset.count, t0 = performance.now(), dur = 1400;
      (function step(t) {
        const k = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
        en.target.textContent = fa(Math.round(target * eased));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: .5 });
  els.forEach(e => io.observe(e));
})();

// Contact form: mailto fallback (works without backend)
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = (fd.get('name') || '').toString().trim();
    const org = (fd.get('org') || '').toString().trim();
    const contact = (fd.get('contact') || '').toString().trim();
    const msg = (fd.get('msg') || '').toString().trim();
    const subject = encodeURIComponent('درخواست جلسه - گروه توسعه آریا');
    const body = encodeURIComponent(
      'نام: ' + name + '\n' +
      'سازمان: ' + (org || '-') + '\n' +
      'راه تماس: ' + contact + '\n\n' +
      'پیام:\n' + (msg || '-')
    );
    // Open user's mail client with prefilled message (no data sent to server)
    window.location.href = 'mailto:hello@ariadevgroup.ir?subject=' + subject + '&body=' + body;
    const ok = form.querySelector('.form-ok');
    if (ok) {
      ok.hidden = false;
      ok.textContent = 'برنامه ایمیل شما باز شد. اگر باز نشد، مستقیم به hello@ariadevgroup.ir بنویسید.';
    }
  });
})();
