(function () {
  var DE = {
    "Peaches – Webdesign | Websites worth pressing Enter for": "Peaches – Webdesign | Webseiten, für die sich Enter lohnt",
    "Home": "Home",
    "Who is talking": "Wer spricht",
    "Work": "Arbeiten",
    "References": "Referenzen",
    "Delete – back to the start": "Delete – zurück zum Start",
    "Chapter 01 / Home": "Kapitel 01 / Home",
    "Chapter 02 / Who is talking": "Kapitel 02 / Wer spricht",
    "Chapter 03 / Work": "Kapitel 03 / Arbeiten",
    "Chapter 04 / References": "Kapitel 04 / Referenzen",
    "Websites worth pressing Enter for.": "Webseiten, für die sich Enter lohnt.",
    "Press Enter": "Drück Enter",
    "Any key works": "Jede Taste geht",
    "Tap anywhere": "Tipp irgendwo",
    "Tap the key": "Tippe die Taste",
    "Loading ": "Lädt ",
    "Grid": "Raster",
    "Pixels": "Pixel",
    "Dots": "Punkte",
    "Glyphs": "Zeichen",
    "Lines": "Striche",
    "Full": "Ganzes Bild",
    "Web design · Pratteln near Basel · Switzerland": "Webdesign · Pratteln bei Basel · Schweiz"
  };

  window.SPR = 'en';
  try {
    var saved = localStorage.getItem('peaches_lang');
    if (saved === 'de' || saved === 'en') window.SPR = saved;
  } catch (e) {}

  function T(str) {
    if (window.SPR === 'de' && DE[str]) return DE[str];
    return str;
  }

  function mk() {
    return document.createElement('canvas');
  }

  var c = document.getElementById('c');
  var x = c.getContext('2d');
  var A = mk(), B = mk(), Q = mk(), P = mk(), S = mk();
  var pc = P.getContext('2d');
  var W, H, D, z, nx, ny, L;
  var raster = 4;
  var seite = 0;
  var R = ' .:-=+*#%&';
  var zustand = 0;
  var tAuf = 0;
  var tVoll = 0;
  var taste = document.getElementById('taste');
  var hinweis = document.getElementById('hinweis');
  var loesch = document.getElementById('zurueck');
  var titel = document.getElementById('titel');
  var kopf = document.getElementById('kopf');
  var satz = document.getElementById('satz');
  var woEl = document.getElementById('wo');
  var spracheBtn = document.getElementById('sprache');

  var ziel = { x: 0.62, y: 0.42 };
  var p = [];
  var bewegt = false;
  var ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  for (var i = 0; i < 4; i++) p.push({ x: 0.62, y: 0.42 });

  // Procedural palettes per section so the clone renders rich layered artwork
  // offline with zero external image dependencies.
  var PALETTES = [
    ['#ff4d1f', '#ff2e88', '#5b2bff'], // Home
    ['#ff8a2a', '#ff4d00', '#1e293b'], // Who is talking
    ['#00c2ff', '#5b2bff', '#ff2e88'], // Work
    ['#ff5a00', '#ffb800', '#0a0b0e']  // References
  ];

  var PAGE_COPY = [
    { title: 'Peaches', chap: 'Chapter 01 / Home', sentence: 'Websites worth pressing Enter for.' },
    { title: 'Who is talking', chap: 'Chapter 02 / Who is talking', sentence: 'Jasmin Adatepe · Web design & motion from Pratteln near Basel.' },
    { title: 'Work', chap: 'Chapter 03 / Work', sentence: '01 Peaches V1 · 02 ARD Swiss · 03 BRAVIQ · 04 TAKU YAKU' },
    { title: 'References', chap: 'Chapter 04 / References', sentence: 'Selected collaborations & studio archive.' }
  ];

  function linien(g, farbe, dichte, hub, phase) {
    g.strokeStyle = farbe;
    g.lineWidth = D;
    for (var y = -hub; y < H + hub; y += dichte) {
      g.beginPath();
      for (var a = 0; a <= W; a += 8 * D) {
        var v = y + Math.sin((a / W) * 6.3 + (y / D) * 0.011 + phase) * hub + Math.sin((a / W) * 17 + (y / D) * 0.03) * hub * 0.35;
        if (a) g.lineTo(a, v);
        else g.moveTo(a, v);
      }
      g.stroke();
    }
  }

  function male() {
    D = Math.min(devicePixelRatio || 1, 2);
    D = Math.max(1, Math.min(D, Math.sqrt(8e6 / (innerWidth * innerHeight))));
    W = c.width = innerWidth * D;
    H = c.height = innerHeight * D;
    [A, B, Q, P].forEach(function (k) {
      k.width = W;
      k.height = H;
    });

    var a = A.getContext('2d');
    var q = Q.getContext('2d');
    var gx, gy;

    // Background layer A: dark surface with organic wave contours & dot grid
    a.fillStyle = '#0a0b0e';
    a.fillRect(0, 0, W, H);
    linien(a, 'rgba(242,242,238,.16)', 22 * D, 26 * D, seite * 0.65);
    a.fillStyle = 'rgba(242,242,238,.5)';
    for (gx = W * 0.04; gx < W; gx += W * 0.115) {
      for (gy = H * 0.12; gy < H * 0.7; gy += H * 0.145) {
        a.fillRect(gx, gy, 2 * D, 2 * D);
      }
    }

    // Grid resolution: 200 cells across the longest edge
    z = Math.max(W, H) / 200;
    nx = Math.ceil(W / z);
    ny = Math.ceil(H / z);
    S.width = nx;
    S.height = ny;
    L = new Float32Array(nx * ny);

    // Reveal source layer Q: rich studio gradient + procedural relief
    var pal = PALETTES[seite % PALETTES.length];
    var v = q.createLinearGradient(0, 0, W, H);
    v.addColorStop(0, pal[0]);
    v.addColorStop(0.55, pal[1]);
    v.addColorStop(1, pal[2]);
    q.fillStyle = v;
    q.fillRect(0, 0, W, H);

    // Subtle radial architectural glow
    var rg = q.createRadialGradient(W * 0.62, H * 0.42, W * 0.04, W * 0.62, H * 0.42, Math.max(W, H) * 0.55);
    rg.addColorStop(0, 'rgba(255,255,255,0.28)');
    rg.addColorStop(0.5, 'rgba(255,90,0,0.08)');
    rg.addColorStop(1, 'rgba(10,11,14,0.35)');
    q.fillStyle = rg;
    q.fillRect(0, 0, W, H);

    for (gy = 0; gy < ny; gy++) {
      var w = (gy / ny) * 6.2832;
      for (gx = 0; gx < nx; gx++) {
        var u = (gx / nx) * 6.2832;
        var l = 0.5 + 0.5 * Math.sin(3 * u + seite + 2 * Math.sin(2 * w)) * Math.sin(2.5 * w + 1.5 * Math.sin(1.5 * u));
        L[gy * nx + gx] = 0.12 + 0.88 * l * l * (3 - 2 * l);
      }
    }

    if (raster < 4) muster(B.getContext('2d'), 0, 0, nx, ny, 0);
  }

  function muster(g, x0, y0, x1, y1, t) {
    var bx = x0 * z;
    var by = y0 * z;
    var bw = (x1 - x0) * z;
    var bh = (y1 - y0) * z;
    var gx, gy, l, px, py;

    g.save();
    g.beginPath();
    g.rect(bx, by, bw, bh);
    g.clip();
    g.clearRect(bx, by, bw, bh);
    g.fillStyle = '#fff';

    if (raster === 3) {
      g.font = '700 ' + Math.round(z * 1.25) + 'px "Space Mono",ui-monospace,Menlo,Consolas,monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
    }

    for (gy = y0; gy < y1; gy++) {
      for (gx = x0; gx < x1; gx++) {
        l = L[gy * nx + gx];
        px = gx * z;
        py = gy * z;
        if (raster === 1) {
          g.globalAlpha = l;
          g.fillRect(px, py, z - D * 0.6, z - D * 0.6);
        } else if (raster === 2) {
          g.beginPath();
          g.arc(px + z / 2, py + z / 2, z * 0.6 * Math.sqrt(l), 0, 6.2832);
          g.fill();
        } else if (raster === 3) {
          g.globalAlpha = 0.35 + 0.65 * l;
          g.fillText(R[(l * (R.length - 1) + 0.5) | 0], px + z / 2, py + z / 2);
        } else {
          var d = z * (0.1 + 0.84 * l);
          var o = Math.sin(gx * 0.22 + gy * 0.9 + t * 1.7) * z * 0.4 * (0.25 + 0.75 * l);
          g.fillRect(px, py + (z - d) / 2 + o, z + 0.5, d);
        }
      }
    }

    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-in';
    g.drawImage(Q, bx, by, bw, bh, bx, by, bw, bh);
    g.restore();
  }

  function form(g, cx, cy, r, t, k) {
    g.moveTo(cx + r, cy);
    for (var w = 0; w <= 6.2832; w += 0.04) {
      var q = r * (1 + 0.13 * Math.sin(w * 3 + t * 1.3 + k) + 0.08 * Math.sin(w * 7 - t * 2.1 + k * 2) + 0.04 * Math.sin(w * 13 + t * 3));
      g.lineTo(cx + Math.cos(w) * q, cy + Math.sin(w) * q);
    }
    g.closePath();
  }

  function bild(ms) {
    if (zustand < 2) {
      x.drawImage(A, 0, 0);
      requestAnimationFrame(bild);
      return;
    }

    var auf = ruhig ? 1 : Math.min(1, (ms - tAuf) / 900);
    var t = ruhig ? 0 : ms / 1000;
    var r = Math.min(W, H) * 0.3 * (1 - Math.pow(1 - auf, 3));
    var i;
    var quelle = B;

    if (!bewegt && !ruhig) {
      ziel.x = 0.62 + Math.cos(t * 0.5) * 0.14;
      ziel.y = 0.42 + Math.sin(t * 0.7) * 0.14;
    }

    p[0].x += (ziel.x - p[0].x) * 0.16;
    p[0].y += (ziel.y - p[0].y) * 0.16;
    for (i = 1; i < p.length; i++) {
      p[i].x += (p[i - 1].x - p[i].x) * 0.11;
      p[i].y += (p[i - 1].y - p[i].y) * 0.11;
    }

    x.drawImage(A, 0, 0);

    if (raster === 4) {
      var a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, rr = r * 1.3;
      for (i = 0; i < p.length; i++) {
        a0 = Math.min(a0, p[i].x * W - rr);
        a1 = Math.max(a1, p[i].x * W + rr);
        b0 = Math.min(b0, p[i].y * H - rr);
        b1 = Math.max(b1, p[i].y * H + rr);
      }
      a0 = Math.max(0, Math.floor(a0 / z));
      b0 = Math.max(0, Math.floor(b0 / z));
      a1 = Math.min(nx, Math.ceil(a1 / z));
      b1 = Math.min(ny, Math.ceil(b1 / z));
      if (a1 > a0 && b1 > b0) muster(pc, a0, b0, a1, b1, ruhig ? 0 : t);
      quelle = P;
    }

    if (raster === 5) {
      quelle = Q;
      var av = ruhig ? 1 : Math.min(1, (ms - tVoll) / 900);
      r = r + (Math.hypot(W, H) * 1.25 - r) * (1 - Math.pow(1 - av, 3));
    }

    x.save();
    x.beginPath();
    for (i = 0; i < p.length; i++) {
      form(x, p[i].x * W, p[i].y * H, r * (1 - i * 0.2), t, i * 1.7);
    }
    x.clip();
    x.drawImage(quelle, 0, 0);
    x.restore();
    requestAnimationFrame(bild);
  }

  addEventListener('pointermove', function (e) {
    bewegt = true;
    ziel.x = e.clientX / innerWidth;
    ziel.y = e.clientY / innerHeight;
  });

  addEventListener('pointerdown', function (e) {
    bewegt = true;
    ziel.x = e.clientX / innerWidth;
    ziel.y = e.clientY / innerHeight;
  });

  addEventListener('resize', male);

  // Text scramble / decipher effect
  var Z = '0123456789#%&/<>[]{}=+*?ΔΣΞΦΨΩ';
  function entziffere(el, start) {
    var soll = el.dataset.s || '';
    var n = soll.length;
    var fest = [];
    for (var i = 0; i < n; i++) fest.push(start + i * 38 + Math.random() * 420);
    if (ruhig) {
      el.textContent = soll;
      return;
    }
    var t0 = performance.now();
    (function lauf() {
      var t = performance.now() - t0;
      var s = '';
      var offen = false;
      for (var i = 0; i < n; i++) {
        var ch = soll[i];
        if (ch === ' ' || t >= fest[i]) {
          s += ch;
        } else {
          offen = true;
          s += t < start ? ' ' : Z[(Math.random() * Z.length) | 0];
        }
      }
      el.textContent = s;
      if (offen) requestAnimationFrame(lauf);
    })();
  }

  function alle() {
    var e = document.querySelectorAll('.t');
    for (var i = 0; i < e.length; i++) entziffere(e[i], i * 260);
  }

  function drueckt(sel, el) {
    var b = document.querySelectorAll(sel);
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', b[i] === el);
  }

  function applyLanguage() {
    var page = PAGE_COPY[seite];
    kopf.dataset.s = T(page.chap);
    titel.dataset.s = T(page.title);
    satz.dataset.s = T(page.sentence);
    woEl.textContent = T('Web design · Pratteln near Basel · Switzerland');
    spracheBtn.textContent = window.SPR === 'de' ? 'EN' : 'DE';

    var gridLabel = document.querySelector('#wahl span');
    if (gridLabel) gridLabel.textContent = T('Grid');

    var gridNames = ['', 'Pixels', 'Dots', 'Glyphs', 'Lines', 'Full'];
    document.querySelectorAll('#wahl button').forEach(function (btn) {
      var r = +btn.dataset.r;
      btn.textContent = T(gridNames[r]);
    });

    var navNames = ['Home', 'Who is talking', 'Work', 'References'];
    document.querySelectorAll('#leiste button').forEach(function (btn, idx) {
      btn.textContent = T(navNames[idx]);
    });

    document.title = T('Peaches – Webdesign | Websites worth pressing Enter for');
    if (zustand === 2) alle();
  }

  spracheBtn.addEventListener('click', function () {
    window.SPR = window.SPR === 'de' ? 'en' : 'de';
    try { localStorage.setItem('peaches_lang', window.SPR); } catch (e) {}
    applyLanguage();
  });

  function setze(n) {
    if (n === 5 && raster !== 5) tVoll = performance.now();
    document.body.classList.toggle('voll', n === 5);
    raster = n;
    male();
    drueckt('#wahl button', document.querySelector('#wahl [data-r="' + n + '"]'));
  }

  document.getElementById('wahl').addEventListener('click', function (e) {
    var d = e.target.dataset || {};
    if (d.r) setze(+d.r);
  });

  document.getElementById('leiste').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var b = document.querySelectorAll('#leiste button');
    for (var i = 0; i < b.length; i++) {
      if (b[i] === btn) seite = i;
    }
    drueckt('#leiste button', btn);
    var page = PAGE_COPY[seite];
    kopf.dataset.s = T(page.chap);
    titel.dataset.s = T(page.title);
    satz.dataset.s = T(page.sentence);
    male();
    alle();
  });

  function torTaste(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    var zTarget = e.target;
    if (zTarget && zTarget.closest && zTarget.closest('a,input,textarea,select,button:not(#taste)')) return false;
    return !/^(Tab|Shift|Control|Alt|AltGraph|Meta|OS|Escape|CapsLock|NumLock|ScrollLock|Fn|FnLock|ContextMenu|Dead|Unidentified|Process|F\d{1,2}|Arrow\w+|PageUp|PageDown|Home|End|Insert)$/.test(e.key);
  }

  addEventListener('keydown', function (e) {
    if (e.key >= '1' && e.key <= '5' && zustand === 2) setze(+e.key);
    if ((e.key === 'Delete' || e.key === 'Backspace') && zustand === 2 && !e.repeat) {
      e.preventDefault();
      loesch.click();
    }
    if (zustand === 0 && !e.repeat && torTaste(e)) {
      e.preventDefault();
      taste.classList.add('unten');
    }
  });

  addEventListener('keyup', function (e) {
    if (torTaste(e) && taste.classList.contains('unten')) {
      taste.classList.remove('unten');
      starte();
    }
  });

  taste.addEventListener('pointerdown', function () {
    if (zustand === 0) taste.classList.add('unten');
  });

  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) {
    taste.addEventListener(n, function () {
      taste.classList.remove('unten');
    });
  });

  taste.addEventListener('click', starte);

  document.getElementById('tor').addEventListener('click', function (e) {
    if (zustand !== 0 || taste.contains(e.target)) return;
    taste.classList.add('unten');
    setTimeout(function () {
      taste.classList.remove('unten');
      starte();
    }, ruhig ? 0 : 120);
  });

  loesch.addEventListener('click', function () {
    if (zustand !== 2) return;
    loesch.classList.add('unten');
    setTimeout(tor, ruhig ? 0 : 170);
  });

  function starte() {
    if (zustand !== 0) return;
    zustand = 1;
    taste.classList.add('laedt');
    var t0 = performance.now();
    var dauer = ruhig ? 0 : 1400;
    (function zaehle() {
      var f = dauer ? Math.min(1, (performance.now() - t0) / dauer) : 1;
      var n = Math.round((1 - Math.pow(1 - f, 2.2)) * 100);
      hinweis.textContent = T('Loading ') + ('00' + (f >= 1 ? 100 : Math.min(n, 99))).slice(-3);
      if (f < 1) requestAnimationFrame(zaehle);
      else setTimeout(oeffne, dauer ? 220 : 0);
    })();
  }

  function oeffne() {
    zustand = 2;
    tAuf = performance.now();
    for (var i = 0; i < p.length; i++) {
      p[i].x = 0.5;
      p[i].y = 0.5;
    }
    if (!bewegt) {
      ziel.x = 0.5;
      ziel.y = 0.5;
    }
    document.body.classList.add('offen');
    alle();
    try { sessionStorage.setItem('tor', '1'); } catch (e) {}
  }

  function tor() {
    zustand = 0;
    bewegt = false;
    document.body.classList.remove('offen');
    taste.classList.remove('laedt', 'unten');
    loesch.classList.remove('unten');
    var e = document.querySelectorAll('.t');
    for (var i = 0; i < e.length; i++) e[i].textContent = '';
    seite = 0;
    drueckt('#leiste button', document.querySelector('#leiste button'));
    applyLanguage();
    male();
    hinweis.dataset.s = matchMedia('(hover:none)').matches ? T('Tap the key') : T('Press Enter');
    entziffere(hinweis, 200);
    clearTimeout(window.torUhr);
    window.torUhr = setTimeout(function () {
      if (zustand === 0) {
        hinweis.dataset.s = matchMedia('(hover:none)').matches ? T('Tap anywhere') : T('Any key works');
        entziffere(hinweis, 200);
      }
    }, 5000);
  }

  applyLanguage();
  male();
  tor();

  if (/^#menu/.test(location.hash) || torSchon) {
    zustand = 1;
    taste.style.visibility = 'hidden';
    hinweis.textContent = '';
    setTimeout(function () {
      oeffne();
      setTimeout(function () {
        taste.style.visibility = '';
        document.documentElement.className = '';
      }, 400);
    }, 80);
  }

  requestAnimationFrame(bild);

  // Sequential onboarding hints (3 steps, 4s each)
  (function () {
    var G = function (id) { return document.getElementById(id); };
    var AEl = G('s1'), ZEl = G('s2'), wahl = G('wahl'), leiste = G('leiste'), bar = G('bar-unten');
    var st = 0, uhr;
    var DAUER = 4000, PAUSE = 600;

    function getTx() {
      return window.SPR === 'de'
        ? ['Psst. Unter dem Raster liegt ein Bild. Schon entdeckt?', 'Psst. Hier kannst du was verändern.', 'Untypisch: Das Menü ist hier unten.', 'Deine Sprache']
        : ['Psst. There is a picture under the grid. Found it yet?', 'Psst. You can change something here.', 'Unusual: the menu lives down here.', 'Your language'];
    }

    function setz(el, dir, xPos, yPos, text) {
      el.className = 'schild ' + dir + (el.className.indexOf(' da') >= 0 ? ' da' : '');
      el.firstChild.textContent = text;
      el.style.left = el.style.right = el.style.top = el.style.bottom = el.style.transform = '';
      if (dir === 'l') {
        el.style.left = xPos + 'px';
        el.style.top = yPos + 'px';
        el.style.transform = 'translateY(-50%)';
      }
      if (dir === 'r') {
        el.style.right = (innerWidth - xPos) + 'px';
        el.style.top = yPos + 'px';
        el.style.transform = 'translateY(-50%)';
      }
      if (dir === 'd' || dir === 'o') {
        el.style.left = xPos + 'px';
        el.style.bottom = (innerHeight - yPos) + 'px';
        el.style.transform = 'translateX(-50%)';
      }
    }

    function lage() {
      var Ww = innerWidth, Hh = innerHeight, TX = getTx(), r, pRect;
      if (st === 1) setz(AEl, 'o', Ww / 2, Hh * 0.26, TX[0]);
      if (st === 2) {
        r = wahl.getBoundingClientRect();
        setz(AEl, 'r', r.left - 10, r.top + r.height / 2, TX[1]);
      }
      if (st === 3) {
        r = bar.getBoundingClientRect();
        pRect = spracheBtn.getBoundingClientRect();
        if (Ww <= 600) {
          setz(AEl, 'o', r.left + 100, titel.getBoundingClientRect().top - 6, TX[2]);
          setz(ZEl, 'l', pRect.right + 8, pRect.top + pRect.height / 2, TX[3]);
          ZEl.classList.add('da');
        } else {
          setz(
            AEl,
            'l',
            r.right + 12,
            r.top + r.height / 2,
            window.SPR === 'de' ? 'Untypisch: Menü und Sprache sind hier unten.' : 'Unusual: menu and language live down here.'
          );
        }
      }
    }

    function aus() {
      AEl.classList.remove('da');
      ZEl.classList.remove('da');
      wahl.classList.remove('ziel');
      leiste.classList.remove('ziel');
      spracheBtn.classList.remove('ziel');
    }

    function zeig(n) {
      aus();
      clearTimeout(uhr);
      st = n;
      if (n > 3) {
        try { sessionStorage.setItem('hinweise', '1'); } catch (e) {}
        return;
      }
      setTimeout(function () {
        if (st !== n) return;
        lage();
        AEl.classList.add('da');
        if (n === 2) wahl.classList.add('ziel');
        if (n === 3) {
          leiste.classList.add('ziel');
          spracheBtn.classList.add('ziel');
        }
        uhr = setTimeout(function () { zeig(n + 1); }, DAUER);
      }, PAUSE);
    }

    addEventListener('resize', lage);
    var schon = 0;
    try { schon = sessionStorage.getItem('hinweise'); } catch (e) {}
    var warte = setInterval(function () {
      if (document.body.classList.contains('offen')) {
        clearInterval(warte);
        if (!schon) setTimeout(function () { zeig(1); }, 600);
      }
    }, 200);

    wahl.addEventListener('click', function () { if (st === 2) zeig(3); });
    addEventListener('keydown', function (e) { if (st === 2 && e.key >= '1' && e.key <= '5') zeig(3); });
    leiste.addEventListener('click', function () { if (st === 3) zeig(4); });

    ['gesturestart', 'gesturechange'].forEach(function (n) {
      document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false });
    });

    var lt = 0;
    document.addEventListener('touchend', function (e) {
      var t = Date.now();
      if (t - lt < 320 && !(e.target.closest && e.target.closest('button,a,input,textarea'))) e.preventDefault();
      lt = t;
    }, { passive: false });
  })();
})();
