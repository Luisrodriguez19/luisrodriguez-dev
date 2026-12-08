/* SOC Console — interactive view + classic CV toggle.
   Security notes: all dynamic text uses textContent; innerHTML only receives trusted static
   strings from the HTML/i18n dictionary. Terminal input is never rendered as HTML. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var html = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };
  var lang = html.getAttribute('lang') === 'en' ? 'en' : 'es';
  var EN = window.I18N_EN || {};

  /* ───────── dynamic strings ───────── */
  var T = {
    es: {
      audioOn: 'AUDIO ON', audioOff: 'AUDIO OFF', flag: 'FLAG DESBLOQUEADA', all: '★ TODAS LAS FLAGS — escríbeme: contact',
      notFound: 'comando no encontrado: ', hintHelp: "escribe 'help' para ver los comandos",
      help: ['Comandos disponibles:', '  help       lista de comandos', '  whoami     quién soy', '  skills     arsenal técnico', '  projects   proyectos', '  contact    ir a contacto',
        '  hacknotes  abrir mi cuaderno de writeups', '  cv         abrir el CV clásico', '  flags      progreso de flags (CTF)', '  lang es|en cambiar idioma', '  clear      limpiar pantalla', '  …y algunos que no están en la lista ;)'],
      whoami: 'Luis Rodriguez — Especialista en Seguridad Informática. Pentesting, red/blue team con enfoque purple team, sobre una base de desarrollo seguro.',
      skills: ['Ofensiva  : Pentesting · OWASP Top 10 · MITRE ATT&CK · phishing simulado', 'Defensiva : Wazuh SIEM · Defender XDR · Entra ID · AD/GPO · Sophos XGS · CIS', 'GRC       : ISO/IEC 27001 (Auditor Interno) · NIST SP 800-61', 'Dev       : Angular · React · Java · PowerShell · Python'],
      projects: ['1. Aplicación de Clientes (React Native)', '2. App de Asesores (Angular)', '3. Firma Digital One-Page (-70% tiempos)', '4. Blog CDG Ingeniería', '   → HackNotes: writeups con detección y mitigación'],
      contact: 'Abriendo contacto…', cv: 'Abriendo CV clásico…', hn: 'Abriendo HackNotes en una pestaña nueva…',
      nmap: ['Starting scan (simulado — no se envía tráfico a ninguna red)…', '22/tcp   filtered  ssh   (solo llaves, MFA)', '80/tcp   closed    http', '443/tcp  open      https (WAF + cabeceras de seguridad)', 'Resultado: superficie mínima. Hardened ✔'],
      sudo: 'luis no figura en el archivo sudoers. Este incidente será reportado. (Wazuh lo vio.)',
      langOk: 'idioma cambiado', langUse: 'uso: lang es|en',
      flagNames: { help: 'Primer comando', nmap: 'Reconocimiento', sudo: 'Escalada fallida', konami: 'Código clásico', stages: 'Kill chain completa', cards: 'Purple team' },
      flagHints: { help: "ejecuta 'help'", nmap: 'haz un escaneo (nmap …)', sudo: 'intenta ser root', konami: '↑↑↓↓←→←→ B A', stages: 'visita las 6 etapas', cards: 'abre las 4 técnicas' },
      fSending: 'Enviando…', fOk: 'Mensaje enviado. Te responderé pronto.', fErr: 'No se pudo enviar. Escríbeme por WhatsApp o a lrodriguez1399@gmail.com.', fInvalid: 'Revisa los campos marcados.', fWait: 'Espera unos segundos antes de reenviar.',
      welcome: "Sesión iniciada. Escribe 'help'."
    },
    en: {
      audioOn: 'AUDIO ON', audioOff: 'AUDIO OFF', flag: 'FLAG UNLOCKED', all: '★ ALL FLAGS — get in touch: contact',
      notFound: 'command not found: ', hintHelp: "type 'help' to list commands",
      help: ['Available commands:', '  help       list commands', '  whoami     who I am', '  skills     technical arsenal', '  projects   projects', '  contact    jump to contact',
        '  hacknotes  open my writeups notebook', '  cv         open the classic CV', '  flags      CTF flag progress', '  lang es|en switch language', '  clear      clear screen', '  …and a few that are not listed ;)'],
      whoami: 'Luis Rodriguez — Information Security Specialist. Pentesting, red/blue team with a purple team approach, on a secure-development base.',
      skills: ['Offense  : Pentesting · OWASP Top 10 · MITRE ATT&CK · simulated phishing', 'Defense  : Wazuh SIEM · Defender XDR · Entra ID · AD/GPO · Sophos XGS · CIS', 'GRC      : ISO/IEC 27001 (Internal Auditor) · NIST SP 800-61', 'Dev      : Angular · React · Java · PowerShell · Python'],
      projects: ['1. Customer App (React Native)', '2. Advisors App (Angular)', '3. One-Page Digital Signature (-70% time)', '4. CDG Ingeniería Blog', '   → HackNotes: writeups with detection and mitigation'],
      contact: 'Opening contact…', cv: 'Opening classic CV…', hn: 'Opening HackNotes in a new tab…',
      nmap: ['Starting scan (simulated — no traffic is sent to any network)…', '22/tcp   filtered  ssh   (keys only, MFA)', '80/tcp   closed    http', '443/tcp  open      https (WAF + security headers)', 'Result: minimal surface. Hardened ✔'],
      sudo: 'luis is not in the sudoers file. This incident will be reported. (Wazuh saw it.)',
      langOk: 'language switched', langUse: 'usage: lang es|en',
      flagNames: { help: 'First command', nmap: 'Reconnaissance', sudo: 'Failed escalation', konami: 'Classic code', stages: 'Full kill chain', cards: 'Purple team' },
      flagHints: { help: "run 'help'", nmap: 'run a scan (nmap …)', sudo: 'try to become root', konami: '↑↑↓↓←→←→ B A', stages: 'visit all 6 stages', cards: 'open all 4 techniques' },
      fSending: 'Sending…', fOk: 'Message sent. I will reply soon.', fErr: 'Could not send. Reach me on WhatsApp or at lrodriguez1399@gmail.com.', fInvalid: 'Please check the highlighted fields.', fWait: 'Wait a few seconds before resending.',
      welcome: "Session started. Type 'help'."
    }
  };
  var t = function (k) { return T[lang][k]; };

  /* ───────── i18n ───────── */
  $$('[data-i]').forEach(function (el) { el.setAttribute('data-es', el.innerHTML); });
  var phEl = $('[data-i-ph]'); var phEs = phEl ? phEl.getAttribute('placeholder') : '';
  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    html.setAttribute('lang', lang); // not persisted: the site always opens in Spanish
    $$('[data-i]').forEach(function (el) {
      var k = el.getAttribute('data-i');
      el.innerHTML = (lang === 'en' && EN[k] != null) ? EN[k] : el.getAttribute('data-es');
    });
    if (phEl) phEl.setAttribute('placeholder', lang === 'en' ? EN.term_ph : phEs);
    setAudioLabel();
  }

  /* ───────── view toggle ───────── */
  function setView(v) {
    v = v === 'cv' ? 'cv' : 'interactive';
    html.setAttribute('data-view', v); store.set('lr.view', v);
    try { var u = new URL(location.href); u.searchParams.set('view', v); history.replaceState(null, '', u); } catch (e) { /* ignore */ }
    window.scrollTo(0, 0);
    if (v === 'cv') bg.stop(); else bg.start();
  }

  /* ───────── flags (CTF-style) ───────── */
  var FLAG_IDS = ['help', 'nmap', 'sudo', 'konami', 'stages', 'cards'];
  var found = [];
  try { found = (JSON.parse(store.get('lr.flags') || '[]') || []).filter(function (f) { return FLAG_IDS.indexOf(f) > -1; }); } catch (e) { found = []; }
  var flagCount = $('#flag-count'), toastEl = $('#toast'), toastTimer;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200); }
  function renderFlags() { flagCount.textContent = found.length + '/' + FLAG_IDS.length; }
  function unlock(id) {
    if (found.indexOf(id) > -1) return;
    found.push(id); store.set('lr.flags', JSON.stringify(found)); renderFlags(); beep(880, .12);
    toast(t('flag') + ' ' + found.length + '/' + FLAG_IDS.length + ' · ' + t('flagNames')[id]);
    if (found.length === FLAG_IDS.length) setTimeout(function () { toast(t('all')); }, 3400);
  }
  renderFlags();

  /* ───────── audio (WebAudio, off by default) ───────── */
  var actx = null, audioOn = false, audioBtn = $('#btn-audio');
  function setAudioLabel() { $('span', audioBtn).textContent = audioOn ? t('audioOn') : t('audioOff'); audioBtn.setAttribute('aria-pressed', String(audioOn)); }
  function beep(freq, dur) {
    if (!audioOn || !actx) return;
    try {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = 'square'; o.frequency.value = freq; g.gain.value = .02;
      g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + dur);
      o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
    } catch (e) { /* ignore */ }
  }
  audioBtn.addEventListener('click', function () {
    audioOn = !audioOn;
    if (audioOn && !actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    setAudioLabel(); beep(660, .08);
  });

  /* ───────── background canvas ───────── */
  var bg = (function () {
    var cv = $('#bg'), ctx = cv.getContext('2d'), nodes = [], packets = [], w = 0, h = 0, raf = 0, running = false;
    var mouse = { x: -999, y: -999 }, LINK = 135;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(28, Math.min(90, Math.round(w * h / 20000)));
      nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 });
      if (!running) draw(0);
    }
    function spawnPacket() {
      var a = nodes[(Math.random() * nodes.length) | 0], best = null, bd = 1e9;
      nodes.forEach(function (b) { if (b === a) return; var d = Math.hypot(a.x - b.x, a.y - b.y); if (d < LINK && d < bd) { bd = d; best = b; } });
      if (best) packets.push({ a: a, b: best, p: 0, bad: Math.random() < .18 });
    }
    function draw(step) {
      ctx.clearRect(0, 0, w, h);
      var i, j, a, b, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (step) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > h) a.vy *= -1;
          var mx = a.x - mouse.x, my = a.y - mouse.y, md = Math.hypot(mx, my);
          if (md < 140 && md > 0) { a.x += mx / md * 1.1; a.y += my / md * 1.1; }
        }
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) { ctx.strokeStyle = 'rgba(45,212,191,' + (0.16 * (1 - d / LINK)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        ctx.fillStyle = 'rgba(34,211,238,.55)'; ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 6.283); ctx.fill();
        d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (d < 170) { ctx.strokeStyle = 'rgba(34,211,238,' + (0.35 * (1 - d / 170)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      if (step) {
        if (Math.random() < .05 && packets.length < 10) spawnPacket();
        packets = packets.filter(function (k) {
          k.p += .02; if (k.p >= 1) return false;
          var x = k.a.x + (k.b.x - k.a.x) * k.p, y = k.a.y + (k.b.y - k.a.y) * k.p;
          ctx.fillStyle = k.bad ? '#fb7185' : '#34d399'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0; return true;
        });
      }
    }
    function loop() { draw(1); raf = requestAnimationFrame(loop); }
    function start() { if (running || reduced || html.getAttribute('data-view') === 'cv') return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    window.addEventListener('resize', function () { if (html.getAttribute('data-view') !== 'cv') resize(); });
    window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if (html.getAttribute('data-view') !== 'cv') resize();
    return { start: function () { resize(); start(); }, stop: stop };
  })();

  /* ───────── stages, HUD, reveal ───────── */
  var stages = $$('.stage'), nav = $('#stagenav'), visited = {};
  var hud = { surface: $('#hud-surface'), bar: $('#hud-surface-bar'), controls: $('#hud-controls'), threat: $('#hud-threat'), phase: $('#hud-phase') };
  stages.forEach(function (s, i) {
    var a = document.createElement('a');
    a.href = '#' + s.id; a.setAttribute('data-name', s.getAttribute('data-stage-name')); a.setAttribute('aria-label', s.getAttribute('data-stage-name'));
    nav.appendChild(a);
  });
  var dots = $$('a', nav);
  var curStage = -1;
  function setStage(i) {
    if (i === curStage) return; curStage = i;
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    hud.phase.textContent = stages[i].getAttribute('data-phase');
    visited[i] = true; beep(440 + i * 60, .05);
    if (Object.keys(visited).length === stages.length) unlock('stages');
  }
  var stageIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) setStage(stages.indexOf(e.target)); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  stages.forEach(function (s) { stageIO.observe(s); });

  var ticking = false;
  function updateHud() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight, p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    var surface = Math.round(100 - p * 88), ctrl = Math.round(p * 24);
    hud.surface.textContent = surface + '%'; hud.bar.style.width = surface + '%';
    hud.controls.textContent = String(ctrl).padStart(2, '0');
    var lvl = surface > 66 ? ['ELEVADO', '#fb7185'] : surface > 38 ? ['MEDIO', '#fbbf24'] : ['BAJO', '#34d399'];
    if (lang === 'en') lvl[0] = { ELEVADO: 'HIGH', MEDIO: 'MEDIUM', BAJO: 'LOW' }[lvl[0]];
    hud.threat.textContent = lvl[0]; hud.threat.style.color = lvl[1]; hud.bar.style.background = lvl[1];
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(updateHud); } }, { passive: true });
  updateHud();

  var revealEls = $$('.panel, .tech, .proj, .hn, .timeline li, .term');
  revealEls.forEach(function (el) { el.classList.add('reveal'); });
  var revealIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: .12 });
  revealEls.forEach(function (el) { revealIO.observe(el); });

  // counters + meters (once)
  function countUp() {
    $$('[data-count]').forEach(function (el) {
      var target = +el.getAttribute('data-count'), t0 = performance.now();
      if (reduced) { el.textContent = target; return; }
      (function step(now) { var k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(target * k); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }
  var onceIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      if (e.target.id === 's1') countUp();
      if (e.target.id === 's3') $$('.meter').forEach(function (m) { $('u', m).style.width = m.getAttribute('data-v') + '%'; });
      onceIO.unobserve(e.target);
    });
  }, { threshold: .3 });
  onceIO.observe($('#s1')); onceIO.observe($('#s3'));

  /* ───────── technique cards ───────── */
  var opened = {};
  $$('.tech').forEach(function (card) {
    var head = $('.tech-head', card), body = $('.tech-body', card);
    head.addEventListener('click', function () {
      var open = head.getAttribute('aria-expanded') !== 'true';
      head.setAttribute('aria-expanded', String(open)); body.hidden = !open; card.classList.toggle('open', open);
      if (open) { beep(300, .06); opened[card.getAttribute('data-tech')] = true; if (Object.keys(opened).length === $$('.tech').length) unlock('cards'); }
    });
    $$('[role="tab"]', card).forEach(function (tab) {
      tab.addEventListener('click', function () {
        var k = tab.getAttribute('data-tab');
        $$('[role="tab"]', card).forEach(function (x) { x.setAttribute('aria-selected', String(x === tab)); });
        $$('[data-pane]', card).forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== k; });
        beep(520, .04);
      });
    });
  });

  /* ───────── simulated log feed ───────── */
  var feed = $('#logfeed'), paused = false;
  var EVENTS = [
    ['info', 'wazuh-agent[web-01] syscheck: baseline verified, 0 changes'],
    ['info', 'sophos-fw: ALLOW tcp/443 lan -> wan (policy: web-egress)'],
    ['info', 'auth: ssh login OK key=ed25519 user=svc-backup src=10.0.4.12'],
    ['warn', 'auth: 5 failed ssh logins from 203.0.113.42 in 60s'],
    ['warn', 'sophos-fw: DENY tcp/3389 wan -> dmz (port sweep suspected)'],
    ['crit', "waf: SQLi pattern blocked uri=/login?id=1' OR '1'='1"],
    ['ok', 'active-response: 203.0.113.42 added to blocklist (600s)'],
    ['ok', 'mfa: OTP challenge passed user=analyst-01'],
    ['warn', 'wazuh: rule level 10 — multiple authentication failures']
  ];
  function pad(n) { return String(n).padStart(2, '0'); }
  function pushLog() {
    if (paused || document.hidden || html.getAttribute('data-view') === 'cv') return;
    var e = EVENTS[(Math.random() * EVENTS.length) | 0], d = new Date(), li = document.createElement('li');
    li.className = 'lv-' + e[0]; li.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + '  [' + e[0].toUpperCase() + ']  ' + e[1];
    feed.appendChild(li); while (feed.children.length > 10) feed.removeChild(feed.firstChild);
  }
  feed.addEventListener('mouseenter', function () { paused = true; }); feed.addEventListener('mouseleave', function () { paused = false; });
  if (!reduced) { for (var q = 0; q < 6; q++) pushLog(); setInterval(pushLog, 1900); } else { for (var r = 0; r < 8; r++) pushLog(); }

  /* ───────── terminal ───────── */
  var out = $('#term-out'), form = $('#term-form'), input = $('#term-input'), history_ = [], hi = 0;
  function line(text, cls) {
    var d = document.createElement('div'); d.className = 'ln' + (cls ? ' ' + cls : ''); d.textContent = text; out.appendChild(d);
    while (out.children.length > 60) out.removeChild(out.firstChild);
    out.scrollTop = out.scrollHeight;
  }
  function lines(arr, cls) { arr.forEach(function (x) { line(x, cls); }); }
  var COMMANDS = Object.create(null);
  COMMANDS.help = function () { lines(t('help'), 'dim'); unlock('help'); };
  COMMANDS.whoami = function () { line(t('whoami')); };
  COMMANDS.skills = function () { lines(t('skills')); };
  COMMANDS.projects = function () { lines(t('projects')); };
  COMMANDS.contact = function () { line(t('contact'), 'ok'); go('s5'); };
  COMMANDS.cv = function () { line(t('cv'), 'ok'); setTimeout(function () { setView('cv'); }, 500); };
  COMMANDS.hacknotes = function () { line(t('hn'), 'ok'); window.open('https://luisrodriguez19.github.io/hacknotes', '_blank', 'noopener,noreferrer'); };
  COMMANDS.nmap = function (args) { lines(t('nmap'), 'dim'); unlock('nmap'); void args; };
  COMMANDS.sudo = function () { line(t('sudo'), 'err'); unlock('sudo'); };
  COMMANDS.clear = function () { out.textContent = ''; };
  COMMANDS.lang = function (args) {
    if (args[0] === 'es' || args[0] === 'en') { applyLang(args[0]); line(t('langOk'), 'ok'); } else line(t('langUse'), 'err');
  };
  COMMANDS.flags = function () {
    FLAG_IDS.forEach(function (id) { line((found.indexOf(id) > -1 ? '[x] ' : '[ ] ') + (found.indexOf(id) > -1 ? t('flagNames')[id] : t('flagHints')[id]), found.indexOf(id) > -1 ? 'ok' : 'dim'); });
  };
  function go(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
  function run(raw) {
    var txt = raw.trim().slice(0, 80); if (!txt) return;
    line('> ' + txt, 'cmd'); beep(700, .03);
    history_.push(txt); hi = history_.length;
    var parts = txt.split(/\s+/), name = parts[0].toLowerCase();
    if (COMMANDS[name]) COMMANDS[name](parts.slice(1)); else { line(t('notFound') + name.slice(0, 30), 'err'); line(t('hintHelp'), 'dim'); }
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp' && history_.length) { hi = Math.max(0, hi - 1); input.value = history_[hi] || ''; e.preventDefault(); }
    else if (e.key === 'ArrowDown' && history_.length) { hi = Math.min(history_.length, hi + 1); input.value = history_[hi] || ''; e.preventDefault(); }
  });
  $$('#term-chips button').forEach(function (b) { b.addEventListener('click', function () { run(b.getAttribute('data-cmd')); }); });
  $('#btn-flags').addEventListener('click', function () { go('s0'); setTimeout(function () { run('flags'); }, reduced ? 0 : 500); });
  $('#btn-start').addEventListener('click', function () { go('s1'); });

  // boot sequence
  var bootItems = $$('#boot li');
  if (reduced) bootItems.forEach(function (li) { li.classList.add('on'); });
  else bootItems.forEach(function (li, i) { setTimeout(function () { li.classList.add('on'); beep(500 + i * 80, .04); }, 500 + i * 450); });
  setTimeout(function () { line(t('welcome'), 'dim'); }, reduced ? 0 : 2000);

  // konami
  var KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kpos = 0;
  document.addEventListener('keydown', function (e) {
    if (/^(INPUT|TEXTAREA)$/.test((e.target.tagName || ''))) return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kpos = (k === KONAMI[kpos]) ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; unlock('konami'); }
  });

  /* ───────── contact form (EmailJS) ───────── */
  var SERVICE_ID = 'service_7imh0sm', TEMPLATE_ID = 'template_3sx2kj6', PUBLIC_KEY = 'HZz-bBmT31Nz-UA33'; // EmailJS public key: designed to be public
  var cf = $('#contactForm'), sbtn = $('#submitBtn'), status = $('#form-status'), lastSent = 0;
  function setStatus(msg, cls) { status.textContent = msg; status.className = cls || ''; }
  if (window.emailjs) { try { window.emailjs.init({ publicKey: PUBLIC_KEY }); } catch (e) { /* handled on send */ } }
  cf.addEventListener('submit', function (e) {
    e.preventDefault();
    if (cf.elements.website && cf.elements.website.value) { setStatus(t('fOk'), 'ok'); cf.reset(); return; } // honeypot: silently drop bots
    if (!cf.checkValidity()) { cf.reportValidity(); setStatus(t('fInvalid'), 'err'); return; }
    if (Date.now() - lastSent < 30000) { setStatus(t('fWait'), 'err'); return; }
    if (!window.emailjs) { setStatus(t('fErr'), 'err'); return; }
    $('#time-field').value = new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'full', timeStyle: 'short' });
    sbtn.disabled = true; setStatus(t('fSending'));
    window.emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, cf).then(function () {
      lastSent = Date.now(); sbtn.disabled = false; setStatus(t('fOk'), 'ok'); cf.reset();
    }, function () { sbtn.disabled = false; setStatus(t('fErr'), 'err'); });
  });

  /* ───────── global actions ───────── */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-act]') : null;
    if (a) {
      var act = a.getAttribute('data-act');
      if (act === 'view-cv') setView('cv'); else if (act === 'view-interactive') setView('interactive'); else if (act === 'print') window.print();
    }
    var l = e.target.closest ? e.target.closest('[data-lang]') : null;
    if (l) applyLang(l.getAttribute('data-lang'));
  });

  /* ───────── init ───────── */
  applyLang(lang);
  if (html.getAttribute('data-view') !== 'cv') bg.start();
})();
