// ======= SETTINGS: fill these in =======
var CONFIG = {
  registerUrl: '',
  registerEndpoint: '', // where the registration form is sent (multipart POST, e.g. Formspree). Falls back to formEndpoint.
       // where the "Registration" button goes, e.g. 'https://forms.gle/...'
  formEndpoint: 'https://formsubmit.co/ajax/deukleinztech@outlook.com',     // optional: a URL that accepts a JSON POST (Formspree, your own API...)
  contactEmail: 'deukleinztech@outlook.com',     // fallback: opens the visitor's email app addressed to this email
  agentUrl: 'https://deukleinz-agent.onrender.com'   // the AI assistant shown in the chat button
};
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

/* ---- mobile menu ---- */
var burger = $('#burger'), nav = $('#nav');
function menu(open) { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu(false); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); closeLb(); } });

/* ---- images: show real picture if it exists, else the generated art ---- */
$$('.media img.asset').forEach(function (im) {
  function ok() { if (im.naturalWidth > 0) im.parentNode.classList.add('has'); }
  if (im.complete) ok(); else im.addEventListener('load', ok);
});

/* ---- cursor glow + card tilt (pointer actions only) ---- */
var glow = $('.glow');
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  addEventListener('pointermove', function (e) { glow.classList.add('on'); glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; }, { passive: true });
  if (!reduce) $$('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.classList.add('live'); el.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('live'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
}

/* ---- tabs (About) ---- */
$$('[role=tablist]').forEach(function (list) {
  var tabs = $$('[role=tab]', list);
  function pick(t) {
    list.setAttribute('data-i', tabs.indexOf(t));
    tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
    t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') pick(tabs[(i + 1) % tabs.length]);
      if (e.key === 'ArrowLeft') pick(tabs[(i + tabs.length - 1) % tabs.length]);
    });
  });
});

/* ---- flyer lightbox ---- */
var lb = $('#lb');
function closeLb() { if (lb && !lb.hidden) lb.hidden = true; }
$$('.flyer.zoom').forEach(function (b) {
  b.addEventListener('click', function () {
    var im = $('img', b); if (!b.firstElementChild.classList.contains('has')) return;
    $('img', lb).src = im.src; lb.hidden = false; $('button', lb).focus();
  });
});
if (lb) lb.addEventListener('click', closeLb);

/* ---- registration button ---- */
var rb = $('#regBtn');
if (rb) {
  if (CONFIG.registerUrl) { rb.href = CONFIG.registerUrl; rb.target = '_blank'; }
}

/* ---- contact form ---- */
var f = $('#contactForm');
if (f) f.addEventListener('submit', function (e) {
  e.preventDefault();
  var note = $('#formNote'), d = { name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim() }, bad = [];
  ['name', 'email', 'message'].forEach(function (k) { f[k].removeAttribute('aria-invalid'); });
  if (!d.name) bad.push('name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) bad.push('email');
  if (!d.message) bad.push('message');
  note.className = 'note';
  if (bad.length) { bad.forEach(function (k) { f[k].setAttribute('aria-invalid', 'true'); }); note.textContent = 'Check your ' + bad.join(' and ') + ' and try again.'; f[bad[0]].focus(); return; }
  function done() { note.textContent = 'Message sent. We will reply soon.'; note.className = 'note ok'; f.reset(); var b = $('button[type=submit]', f); b.classList.add('sent'); b.firstElementChild.textContent = 'Sent'; setTimeout(function () { b.classList.remove('sent'); b.firstElementChild.textContent = 'Send message'; }, 3000); }
  if (CONFIG.formEndpoint) {
    note.textContent = 'Sending...';
    fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(Object.assign({ _subject: 'Website message from ' + d.name, _captcha: 'false' }, d)) })
      .then(function (r) { if (!r.ok) throw 0; done(); })
      .catch(function () { if (CONFIG.contactEmail) { location.href = 'mailto:' + CONFIG.contactEmail + '?subject=' + encodeURIComponent('Website message from ' + d.name) + '&body=' + encodeURIComponent(d.message + '\n\n' + d.name + ' (' + d.email + ')'); note.textContent = 'Opening your email app...'; } else note.textContent = 'Could not send. Check your connection and try again.'; });
  } else if (CONFIG.contactEmail) {
    location.href = 'mailto:' + CONFIG.contactEmail + '?subject=' + encodeURIComponent('Website message from ' + d.name) + '&body=' + encodeURIComponent(d.message + '\n\n' + d.name + ' (' + d.email + ')');
    note.textContent = 'Opening your email app...';
  } else note.textContent = 'The form is not connected yet. Set contactEmail or formEndpoint in script.js.';
});

/* ---- hero: a live talent network. Clients and talent drift; every few seconds one pair connects. ---- */
var cv = $('#net');
if (cv) (function () {
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, nodes = [], mouse = { x: -999, y: -999 }, match = null, nextMatch = 0, run = true;
  var GOLD = '242,195,91', COP = '226,115,59';
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(70, Math.max(28, W * H / 16000))); nodes = [];
    for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, t: i % 3 === 0 ? 'c' : 't', r: 1.6 + Math.random() * 2 });
  }
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    var i, j, a, b, d, link = Math.min(150, W / 6);
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      if (!reduce) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1; }
      var mx = a.x - mouse.x, my = a.y - mouse.y, md = Math.sqrt(mx * mx + my * my);
      if (md < 130 && !reduce) { a.x += mx / md * 1.2; a.y += my / md * 1.2; }
    }
    for (i = 0; i < nodes.length; i++) for (j = i + 1; j < nodes.length; j++) {
      a = nodes[i]; b = nodes[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < link) { ctx.strokeStyle = 'rgba(255,236,214,' + (0.16 * (1 - d / link)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i]; var col = a.t === 'c' ? COP : GOLD;
      ctx.fillStyle = 'rgba(' + col + ',.95)'; ctx.shadowColor = 'rgba(' + col + ',.9)'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (!reduce && t > nextMatch && !match) {
      var cs = nodes.filter(function (n) { return n.t === 'c'; }), ts = nodes.filter(function (n) { return n.t === 't'; });
      match = { c: cs[Math.random() * cs.length | 0], t: ts[Math.random() * ts.length | 0], s: t }; nextMatch = t + 2600;
    }
    if (match) {
      var p = (t - match.s) / 1700;
      if (p >= 1) match = null; else {
        var A = match.c, B = match.t, e = Math.min(1, p * 2.2), x = A.x + (B.x - A.x) * e, y = A.y + (B.y - A.y) * e;
        var g = ctx.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, 'rgba(' + COP + ',1)'); g.addColorStop(1, 'rgba(' + GOLD + ',1)');
        ctx.globalAlpha = p < .75 ? 1 : 1 - (p - .75) * 4; ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(' + GOLD + ',1)'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(x, y); ctx.stroke();
        ring(A, p); if (e >= 1) { ring(B, p - .3); }
        if (e >= 1 && W > 700) {
          var lx = (A.x + B.x) / 2, ly = (A.y + B.y) / 2 - 12;
          ctx.shadowBlur = 0; ctx.font = '600 12px Hanken Grotesk, system-ui, sans-serif'; var w = ctx.measureText('Match made').width + 24;
          ctx.fillStyle = 'rgba(14,10,12,.85)'; rr(lx - w / 2, ly - 14, w, 26, 13); ctx.fill(); ctx.strokeStyle = 'rgba(' + GOLD + ',.7)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = '#f6f0e9'; ctx.textAlign = 'center'; ctx.fillText('Match made', lx, ly + 4);
        }
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      }
    }
    if (run && !reduce) requestAnimationFrame(frame);
  }
  function ring(n, p) { if (p < 0) return; ctx.strokeStyle = 'rgba(' + GOLD + ',' + (1 - Math.min(1, p)).toFixed(2) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(n.x, n.y, 6 + p * 26, 0, 6.283); ctx.stroke(); }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  size(); addEventListener('resize', size);
  cv.parentNode.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  cv.parentNode.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
  new IntersectionObserver(function (es) { run = es[0].isIntersecting; if (run) requestAnimationFrame(frame); }).observe(cv);
  if (reduce) frame(0); else requestAnimationFrame(frame);
})();


/* ---- progress bar, header hide/show, active section in the menu ---- */
(function () {
  var bar = document.createElement('div'); bar.className = 'prog'; document.body.appendChild(bar);
  var top = $('.top'), last = 0, tick = false;
  function onScroll() {
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    top.classList.toggle('solid', y > 40);
    if (!nav.classList.contains('open')) top.classList.toggle('hide', y > last && y > 220); last = y; tick = false;
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  var links = $$('.nav a'), secs = ['services', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (secs.length && 'IntersectionObserver' in window) {
    secs.forEach(function (s) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { if (/#/.test(a.getAttribute('href'))) a.removeAttribute('aria-current'); });
          var m = links.filter(function (a) { return a.getAttribute('href').split('#')[1] === s.id; })[0];
          if (m) m.setAttribute('aria-current', 'location');
        });
      }, { rootMargin: '-45% 0px -45% 0px' }).observe(s);
    });
  }
})();

/* ---- build-in reveal, added by script so the page still works without it ---- */
(function () {
  if (reduce || !('IntersectionObserver' in window)) return;
  var sel = '.app,.chain li,.cta-band,.h2,.lede,.h1,.split-l>*,.feats li,.bt,.tile,.media.banner,.media.tall,.flyer,.side,.form,.quote blockquote,.who,.panel,.foot-top';
  var seen = new Set();
  $$(sel).forEach(function (el) {
    if (el.closest('.hero') || el.closest('.reg') || seen.has(el)) return; seen.add(el);
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.matches(sel); });
    el.style.setProperty('--d', (Math.min(sibs.indexOf(el), 5) * 0.09).toFixed(2) + 's'); el.classList.add('rv');
  });
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(function (el) { io.observe(el); });
})();

/* ---- spotlight on service tiles ---- */
$$('.bt').forEach(function (el) {
  el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
});

/* ---- testimonial arrows ---- */
(function () {
  var rail = $('#rail'); if (!rail) return;
  function step(d) { var c = rail.firstElementChild; rail.scrollBy({ left: d * (c.offsetWidth + 16), behavior: reduce ? 'auto' : 'smooth' }); }
  $('#rprev').addEventListener('click', function () { step(-1); });
  $('#rnext').addEventListener('click', function () { step(1); });
})();

/* ---- soft page transition ---- */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.metaKey || e.ctrlKey || a.target) return;
  var h = a.getAttribute('href'); if (!/\.html(#.*)?$/.test(h) || h.indexOf('#') === 0) return;
  var same = location.pathname.split('/').pop() || 'index.html'; if (h.split('#')[0] === same) return;
  e.preventDefault(); document.body.classList.add('leaving'); setTimeout(function () { location.href = h; }, 200);
});

/* ---- PharmaCore: screenshot preview in a phone frame ---- */
(function () {
  var pm = $('#pm'); if (!pm) return;
  var track = $('#slTrack'), cap = $('#slCap'), dots = $('#slDots'), go = $('#pmGo'), last = null, idx = 0, n = 0, timer = null, st = null;
  function mark() {
    $$('button', dots).forEach(function (d, k) { d.classList.toggle('on', k === idx); d.setAttribute('aria-current', k === idx ? 'true' : 'false'); });
    var im = $$('img:not(.bgi)', track)[idx]; cap.textContent = im ? im.getAttribute('alt') : '';
  }
  function show(i, smooth) { if (!n) return; idx = (i + n) % n; track.scrollTo({ left: idx * track.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' }); mark(); }
  function stop() { clearInterval(timer); }
  function play() { stop(); if (reduce || n < 2) return; timer = setInterval(function () { show(idx + 1, true); }, 3800); }
  function open(btn) {
    last = btn; var url = btn.getAttribute('data-url'), src = $('.shots [data-shots="' + btn.getAttribute('data-shots') + '"]');
    $('#pmName').textContent = btn.getAttribute('data-name'); go.href = url;
    track.innerHTML = ''; dots.innerHTML = '';
    var imgs = src ? $$('img', src) : []; n = imgs.length;
    imgs.forEach(function (im, k) {
      var f = document.createElement('figure'), bg = document.createElement('img'), c = document.createElement('img'), d = document.createElement('button');
      f.className = 'sl-i'; bg.className = 'bgi'; bg.src = im.src; bg.alt = ''; bg.setAttribute('aria-hidden', 'true'); c.src = im.src; c.alt = im.alt; c.draggable = false; f.appendChild(bg); f.appendChild(c); track.appendChild(f);
      d.type = 'button'; d.setAttribute('aria-label', 'Screen ' + (k + 1) + ' of ' + n); d.addEventListener('click', function () { stop(); show(k, true); }); dots.appendChild(d);
    });
    pm.hidden = false; document.body.style.overflow = 'hidden'; $('#pmClose').focus(); show(0, false); play();
  }
  function close() { stop(); pm.hidden = true; track.innerHTML = ''; document.body.style.overflow = ''; if (last) last.focus(); }
  track.addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(function () { var i = Math.round(track.scrollLeft / track.clientWidth); if (i !== idx) { idx = i; mark(); } }, 80); }, { passive: true });
  ['pointerdown', 'touchstart', 'focusin'].forEach(function (ev) { track.addEventListener(ev, stop, { passive: true }); });
  $('#slPrev').addEventListener('click', function () { stop(); show(idx - 1, true); });
  $('#slNext').addEventListener('click', function () { stop(); show(idx + 1, true); });
  $$('.peek').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
  $('#pmClose').addEventListener('click', close);
  pm.addEventListener('click', function (e) { if (e.target === pm) close(); });
  document.addEventListener('keydown', function (e) {
    if (pm.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') { stop(); show(idx + 1, true); } else if (e.key === 'ArrowLeft') { stop(); show(idx - 1, true); }
  });
})();


/* ---- dev mode: add ?dev to the address to see which image slots are still empty ---- */
if (/[?&]dev\b/.test(location.search)) document.body.classList.add('dev');

/* ---- videos play only while on screen, and not at all when motion is reduced ---- */
(function () {
  var vids = $$('video.vid');
  if (!vids.length || reduce || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.getAttribute('src')) { v.src = v.getAttribute('data-src'); }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else v.pause();
    });
  }, { threshold: 0.25 });
  vids.forEach(function (v) { io.observe(v); });
})();

/* ---- About: short clips play one after another ---- */
(function () {
  var box = $('#reel'); if (!box) return;
  var v = $('video', box), srcs = box.getAttribute('data-srcs').split(','), dots = $('.reel-dots', box), i = 0, btns = [], on = false;
  srcs.forEach(function (s, k) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Clip ' + (k + 1)); b.innerHTML = '<i></i>';
    b.addEventListener('click', function () { show(k); }); dots.appendChild(b); btns.push(b);
  });
  function show(k) {
    i = k; v.src = srcs[k]; var p = v.play(); if (p && p.catch) p.catch(function () {});
    btns.forEach(function (b, n) { b.removeAttribute('aria-current'); if (n === k) { void b.offsetWidth; b.setAttribute('aria-current', 'true'); } });
  }
  v.addEventListener('ended', function () { show((i + 1) % srcs.length); });
  if (reduce || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { if (!on) { on = true; show(i); } else v.play(); } else v.pause();
  }, { threshold: 0.35 }).observe(box);
})();

/* ---- services: filter chips ---- */
(function () {
  var wrap = $('#svcs'); if (!wrap) return;
  var chips = $$('.chip2'), cards = $$('.svc', wrap), count = $('#svcCount');
  function apply(f) {
    var n = 0;
    cards.forEach(function (c) {
      var show = f === 'all' || c.getAttribute('data-g') === f;
      if (show) { n++; c.hidden = false; requestAnimationFrame(function () { c.classList.remove('out'); }); }
      else { c.classList.add('out'); setTimeout(function () { if (c.classList.contains('out')) c.hidden = true; }, 300); }
    });
    count.textContent = 'Showing ' + n + ' of ' + cards.length + ' services.';
  }
  chips.forEach(function (b) {
    b.addEventListener('click', function () { chips.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); apply(b.getAttribute('data-f')); });
  });
  /* "Request this service" opens the Contact page with the message filled in */
  $$('.req').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = document.createElement('a'); a.href = 'contact.html?service=' + encodeURIComponent(b.getAttribute('data-service'));
      document.body.appendChild(a); a.click(); a.remove();
    });
  });
})();

/* ---- AI assistant: a chat button on every page ---- */
(function () {
  var URL_ = CONFIG.agentUrl; if (!URL_) return;
  var fab = document.createElement('button'); fab.className = 'ai-fab'; fab.type = 'button'; fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'ai');
  fab.innerHTML = '<img src="assets/logo.png" alt="" width="28" height="28"><span>Chat with us</span>';
  var box = document.createElement('section'); box.className = 'ai'; box.id = 'ai'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Deu Kleinz assistant');
  box.innerHTML = '<div class="ai-h"><b>Deu Kleinz assistant</b><button type="button" aria-label="Close assistant">×</button></div>' +
    '<div class="ai-body"><div class="ai-load" id="aiLoad"><i></i><p>Waking the assistant. The first reply can take up to a minute.</p></div><iframe id="aiFrame" title="Deu Kleinz assistant" allow="clipboard-write" referrerpolicy="no-referrer"></iframe></div>';
  document.body.appendChild(fab); document.body.appendChild(box);
  var frame = $('#aiFrame'), load = $('#aiLoad'), started = false;
  function open() {
    box.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; frame.src = URL_; setTimeout(slow, 15000); }
    $('button', box).focus();
  }
  function close() { box.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus(); }
  frame.addEventListener('load', function () { if (frame.getAttribute('src')) load.classList.add('done'); });
  function slow() { var p = $('p', load); if (!load.classList.contains('done')) p.innerHTML = 'Still waking up. Please give it a little more time.'; }
  fab.addEventListener('click', open);
  $('button', box).addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  $$('[data-ai]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); open(); }); });
})();

/* ---- Contact page: prefill the message when arriving from "Request this service" ---- */
(function () {
  var m = $('#f-msg'); if (!m) return;
  var q = window.__dkq || location.search, mm = /[?&]service=([^&]*)/.exec(q || '');
  if (mm) { try { m.value = 'Hello, I would like help with: ' + decodeURIComponent(mm[1].replace(/\+/g, ' ')) + '.\n\n'; } catch (e) {} }
})();

/* ---- registration wizard ---- */
var rf = $('#regForm');
if (rf) (function () {
  var STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT Abuja','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
  var st = $('#r-state'); STATES.forEach(function (s) { var o = document.createElement('option'); o.value = o.textContent = s; st.appendChild(o); });
  var panes = $$('.pane', rf), steps = $$('#rgSteps li'), bar = $('#rgBar'), note = $('#rgNote'),
      back = $('#rgBack'), next = $('#rgNext'), sub = $('#rgSubmit'), cur = 0, files = { samples: [], id: [], docs: [] };

  function show(n) {
    cur = n;
    panes.forEach(function (p, i) { p.classList.toggle('on', i === n); });
    steps.forEach(function (s, i) { s.classList.toggle('on', i === n); s.classList.toggle('ok', i < n); });
    bar.style.width = ((n + 1) / panes.length * 100) + '%';
    back.hidden = n === 0; next.hidden = n === panes.length - 1; sub.hidden = n !== panes.length - 1;
    note.textContent = ''; note.className = 'note';
    var top = $('#rgCard').getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
  }
  function bad(el, on) { if (!el) return; if (on) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
  function digits(v) { return v.replace(/[\s\-()]/g, ''); }
  function phoneOk(v) { return /^\+?\d{10,15}$/.test(digits(v)); }
  function checked(name) { return $$('input[name="' + name + '"]:checked', rf); }
  function grp(key, ok) { var g = $('[data-req="' + key + '"]', rf); if (g) g.classList.toggle('bad', !ok); return ok; }

  function validate(n) {
    var errs = [], first = null;
    function fail(el, msg) { if (!first) first = el; errs.push(msg); }
    function txt(id, label, test) { var el = $(id); var ok = test ? test(el.value.trim()) : !!el.value.trim(); bad(el, !ok); if (!ok) fail(el, label); }
    if (n === 0) {
      txt('#r-name', 'your full name', function (v) { return v.split(/\s+/).length >= 2 && v.length >= 4; });
      txt('#r-phone', 'a valid phone number', phoneOk);
      txt('#r-wa', 'a valid WhatsApp number', phoneOk);
      txt('#r-email', 'a valid email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); });
      txt('#r-state', 'your state');
    }
    if (n === 1) {
      var sk = checked('skills').length > 0; if (!grp('skills', sk)) fail($('.cards input', rf), 'at least one skill');
      if ($('#r-skill-other').checked) txt('#r-skill-other-t', 'your other skill'); else bad($('#r-skill-other-t'), false);
      if (!grp('exp', checked('experience').length > 0)) fail($('input[name=experience]', rf), 'your years of experience');
    }
    if (n === 2) {
      if (!grp('field', checked('fieldWork').length > 0)) fail($('input[name=fieldWork]', rf), 'if you are available for field work');
      if ($('#r-field-other').checked) txt('#r-field-other-t', 'details for "Other"'); else bad($('#r-field-other-t'), false);
      if (!grp('start', checked('start').length > 0)) fail($('input[name=start]', rf), 'when you can start');
      if (!grp('worktype', checked('workType').length > 0)) fail($('input[name=workType]', rf), 'the type of work you want');
      if (!grp('transport', checked('transport').length > 0)) fail($('input[name=transport]', rf), 'if you have transport');
      if (!grp('travel', checked('travel').length > 0)) fail($('input[name=travel]', rf), 'if you can travel');
    }
    if (n === 3) {
      txt('#r-idtype', 'your ID type');
      if (!grp('idfile', files.id.length === 1)) fail($('#f-id'), 'your ID file');
      var pv = $('#r-port').value.trim(); var pok = !pv || /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/.test(pv); bad($('#r-port'), !pok); if (!pok) fail($('#r-port'), 'a valid portfolio link');
      txt('#r-ecn', 'an emergency contact name');
      txt('#r-ecp', 'a valid emergency contact phone', phoneOk);
      var c = $('#r-consent').checked; $('#r-consent-l').classList.toggle('bad', !c); if (!c) fail($('#r-consent'), 'your consent');
    }
    if (errs.length) {
      note.className = 'note'; note.textContent = 'Please check: ' + errs.join(', ') + '.';
      if (first && first.focus) first.focus({ preventScroll: false });
      return false;
    }
    return true;
  }

  next.addEventListener('click', function () { if (validate(cur)) show(cur + 1); });
  back.addEventListener('click', function () { show(cur - 1); });
  steps.forEach(function (s, i) { s.addEventListener('click', function () { if (i < cur) show(i); }); });
  rf.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && cur < panes.length - 1) { e.preventDefault(); next.click(); } });
  rf.addEventListener('input', function (e) { bad(e.target, false); var g = e.target.closest && e.target.closest('.grp'); if (g) g.classList.remove('bad'); var t = e.target.closest && e.target.closest('.tick'); if (t) t.classList.remove('bad'); });

  /* conveniences */
  var same = $('#r-same'), ph = $('#r-phone'), wa = $('#r-wa');
  same.addEventListener('change', function () { if (same.checked) { wa.value = ph.value; wa.readOnly = true; } else wa.readOnly = false; });
  ph.addEventListener('input', function () { if (same.checked) wa.value = ph.value; });
  function reveal(cbId, wrapId, inId, on) { var c = $(cbId), w = $(wrapId); function up() { w.classList.toggle('on', c.checked); if (c.checked) setTimeout(function () { $(inId).focus(); }, 0); } if (on) $$('input[name="' + c.name + '"]', rf).forEach(function (r) { r.addEventListener('change', up); }); else c.addEventListener('change', up); }
  reveal('#r-skill-other', '#r-skill-other-wrap', '#r-skill-other-t', false);
  reveal('#r-field-other', '#r-field-other-wrap', '#r-field-other-t', true);

  /* file pickers */
  function size(b) { return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  $$('.drop', rf).forEach(function (d) {
    var key = d.dataset.key, max = +d.dataset.max, mb = +d.dataset.mb, inp = $('input[type=file]', d), ul = $('.files', d), er = $('.derr', d);
    function draw() {
      ul.innerHTML = '';
      files[key].forEach(function (f, i) {
        var li = document.createElement('li'), n = document.createElement('span'), s = document.createElement('em'), x = document.createElement('button');
        n.textContent = f.name; s.textContent = size(f.size); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Remove ' + f.name);
        x.addEventListener('click', function () { files[key].splice(i, 1); er.textContent = ''; draw(); }); li.appendChild(n); li.appendChild(s); li.appendChild(x); ul.appendChild(li);
      });
      d.classList.toggle('full', files[key].length >= max);
    }
    function add(list) {
      er.textContent = ''; var msgs = [];
      Array.prototype.slice.call(list).forEach(function (f) {
        if (f.size > mb * 1048576) { msgs.push(f.name + ' is over ' + mb + ' MB.'); return; }
        if (max === 1) { files[key] = [f]; return; }
        if (files[key].length >= max) { msgs.length || msgs.push('You can add up to ' + max + ' files.'); return; }
        files[key].push(f);
      });
      er.textContent = msgs.join(' '); inp.value = ''; draw();
      var g = d.closest('.grp'); if (g && files[key].length) g.classList.remove('bad');
    }
    inp.addEventListener('change', function () { add(inp.files); });
    ['dragenter', 'dragover'].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); d.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); d.classList.remove('over'); if (ev === 'drop' && e.dataTransfer) add(e.dataTransfer.files); }); });
  });

  /* submit */
  function collect() {
    var d = {}; ['fullName', 'phone', 'whatsapp', 'email', 'state', 'city', 'certs', 'bio', 'idType', 'portfolio', 'emergencyName', 'emergencyPhone', 'hear', 'skillOther', 'fieldOther'].forEach(function (k) { var el = rf.elements[k]; if (el) d[k] = el.value.trim(); });
    d.contactPref = (checked('contactPref')[0] || {}).value || '';
    d.skills = checked('skills').map(function (i) { return i.value; });
    d.tools = checked('tools').map(function (i) { return i.value; });
    d.workType = checked('workType').map(function (i) { return i.value; });
    ['experience', 'fieldWork', 'start', 'transport', 'travel'].forEach(function (k) { d[k] = (checked(k)[0] || {}).value || ''; });
    d.consent = true; d.submittedAt = new Date().toISOString();
    return d;
  }
  function finish(d) {
    var ref = 'DK-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    $('#rgDoneName').textContent = d.fullName.split(/\s+/)[0]; $('#rgDonePref').textContent = d.contactPref || 'your phone'; $('#rgRef').textContent = ref;
    rf.hidden = true; $('.bar', $('#rgCard')).hidden = true; $('#rgDone').hidden = false;
    steps.forEach(function (s) { s.classList.remove('on'); s.classList.add('ok'); });
    window.scrollTo({ top: Math.max(0, $('#rgCard').getBoundingClientRect().top + window.scrollY - 110), behavior: reduce ? 'auto' : 'smooth' });
  }
  rf.addEventListener('submit', function (e) {
    e.preventDefault();
    if (rf.elements.website.value) return;
    for (var i = 0; i < panes.length; i++) { if (!validate(i)) { show(i); validate(i); return; } }
    var d = collect(), url = CONFIG.registerEndpoint || CONFIG.formEndpoint;
    function viaEmail() {
      var lines = ['Technician registration', ''].concat(Object.keys(d).map(function (k) { return k + ': ' + (Array.isArray(d[k]) ? d[k].join(', ') : d[k]); }));
      lines.push('', 'Please attach your ID, work samples and documents to this email.');
      location.href = 'mailto:' + CONFIG.contactEmail + '?subject=' + encodeURIComponent('Technician registration: ' + d.fullName) + '&body=' + encodeURIComponent(lines.join('\n'));
      sub.disabled = false; sub.firstElementChild.textContent = 'Submit registration';
      note.textContent = 'Opening your email app. Attach your ID and documents, then send.';
    }
    if (url) {
      var fd = new FormData(); Object.keys(d).forEach(function (k) { fd.append(k, Array.isArray(d[k]) ? d[k].join(', ') : d[k]); });
      fd.append('_subject', 'New technician registration: ' + d.fullName); fd.append('_template', 'table'); fd.append('_captcha', 'false');
      files.id.forEach(function (f) { fd.append('identification', f, f.name); });
      files.samples.forEach(function (f) { fd.append('workSamples', f, f.name); });
      files.docs.forEach(function (f) { fd.append('additionalDocuments', f, f.name); });
      sub.disabled = true; sub.firstElementChild.textContent = 'Submitting...'; note.className = 'note'; note.textContent = 'Uploading your details. Please keep this page open.';
      fetch(url, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
        .then(function (r) { if (!r.ok) throw 0; finish(d); })
        .catch(function () { if (CONFIG.contactEmail) viaEmail(); else { sub.disabled = false; sub.firstElementChild.textContent = 'Submit registration'; note.textContent = 'Could not submit. Check your connection and try again.'; } });
    } else if (CONFIG.contactEmail) viaEmail();
    else note.textContent = 'The form is not connected yet.';
  });
})();

/* ===== polish layer ===== */
(function () {
  var pg = document.body.getAttribute('data-page') || '';
  /* scroll progress + header state */
  var pr = document.createElement('div'); pr.className = 'prog'; document.body.appendChild(pr);
  var top = $('.top'), tick = false;
  function onScroll() {
    tick = false; var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    pr.style.setProperty('--p', h > 0 ? Math.min(1, y / h).toFixed(4) : 0);
    if (top) top.classList.toggle('sc', y > 30);
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  /* cards: injected light layer that follows the pointer */
  $$('.app,.svc,.post,.who2,.bt,.tile').forEach(function (el) {
    el.classList.add('fx');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    if (!el.classList.contains('bt')) { var s = document.createElement('i'); s.className = 'sheen'; s.setAttribute('aria-hidden', 'true'); el.appendChild(s); }
  });
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var c = e.target.closest && e.target.closest('.fx'); if (!c) return;
    var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  /* magnetic primary buttons (fine pointers only) */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('.btn.solid').forEach(function (b) {
      if (b.closest('form')) return; b.classList.add('mag');
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .22).toFixed(1) + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }
  onScroll();
})();
