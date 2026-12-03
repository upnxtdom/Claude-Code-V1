/* =====================================================================
   THE RECAP — ENGINE v2 (white-label)
   Slides are declarative: data defines `slides: [{type, ...}]` and the
   renderer registry below turns each into a screen. Add a new slide type
   by adding one entry to RENDER. No other file needs to change.
   ===================================================================== */
(function () {
  "use strict";
  var D = window.RECAP;
  var THEME = (window.RECAP_THEMES || {})[(D.meta && D.meta.theme) || "midnight"]
           || (window.RECAP_THEMES || {}).midnight;
  var PRIV = (D.meta && D.meta.privacy) || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var slidesEl = $("#slides"), barsEl = $("#bars"), shell = $("#shell");

  /* ---------------- formatting ---------------- */
  function num(n, dec) {
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  }
  function money(v) {
    if (PRIV.hideMoney) return "$•••";
    var s = (v < 0 ? "-$" : "$") + num(Math.abs(v), Math.abs(v) % 1 ? 2 : 0);
    return s;
  }
  function val(v, o) { return (o && o.money) ? money(v) : num(v, (o && o.decimals) || 0); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function br(s) { return esc(s).replace(/\n/g, "<br>"); }
  function src(s) {
    if (!PRIV.showSources || !s.source) return "";
    return '<div class="srcline r d10">' + esc(s.source) + "</div>";
  }
  function say(s) { return s.say ? '<div class="say r d7">' + br(s.say) + "</div>" : ""; }
  function kick(s) { return s.kicker ? '<div class="kick r d1">' + esc(s.kicker) + "</div>" : ""; }

  /* ---------------- audio (synthesized) ---------------- */
  var AC = null, soundOn = false;
  function tone(f, d, t, g) {
    if (!soundOn) return;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), gn = AC.createGain();
      o.type = t || "sine"; o.frequency.value = f;
      gn.gain.setValueAtTime(0, AC.currentTime);
      gn.gain.linearRampToValueAtTime(g || 0.07, AC.currentTime + 0.012);
      gn.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + (d || 0.18));
      o.connect(gn); gn.connect(AC.destination);
      o.start(); o.stop(AC.currentTime + (d || 0.18) + 0.03);
    } catch (e) {}
  }
  function chord(ns, d) { ns.forEach(function (f, i) { setTimeout(function () { tone(f, d || 0.5, "triangle", 0.05); }, i * 55); }); }
  function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms || 8); } catch (e) {} }

  /* ---------------- confetti ---------------- */
  var cv = $("#confetti"), cx = cv.getContext("2d"), parts = [], raf = null;
  function sizeCanvas() {
    var r = shell.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    cv.style.width = r.width + "px"; cv.style.height = r.height + "px";
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", sizeCanvas); sizeCanvas();
  function burst(n, colors) {
    var r = shell.getBoundingClientRect();
    for (var i = 0; i < (n || 90); i++) parts.push({
      x: r.width / 2 + (Math.random() - .5) * r.width * .7, y: r.height * .42 + (Math.random() - .5) * 90,
      vx: (Math.random() - .5) * 7, vy: -Math.random() * 9 - 3, s: Math.random() * 7 + 3,
      a: 1, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .35,
      c: colors[(Math.random() * colors.length) | 0]
    });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    var r = shell.getBoundingClientRect();
    cx.clearRect(0, 0, r.width, r.height);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += .26; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.a -= .009;
      if (p.a <= 0 || p.y > r.height + 40) { parts.splice(i, 1); continue; }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
      cx.globalAlpha = Math.max(p.a, 0); cx.fillStyle = p.c;
      cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(tick);
    else { raf = null; cx.clearRect(0, 0, r.width, r.height); }
  }

  function countUp(el, to, dur, dec, moneyFmt) {
    var t0 = performance.now();
    function step(t) {
      var k = Math.min((t - t0) / (dur || 1500), 1), e = 1 - Math.pow(1 - k, 4), v = to * e;
      el.textContent = moneyFmt ? money(v) : num(v, dec || 0);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* =====================================================================
     RENDERER REGISTRY — add a slide type here and it just works
     ===================================================================== */
  var RENDER = {

    cover: function (s) {
      return '<div class="mid-wrap">' + kick(s) +
        (s.year ? '<div class="yr r d2">' + D.meta.year + "</div>" : "") +
        '<div class="huge r d3">' + br(s.title) + "</div>" +
        say(s) + '</div><div class="tapme">tap to run it back</div>';
    },

    bigstat: function (s) {
      return kick(s) +
        '<div class="odo pop r d2" data-count="' + s.countTo + '" data-dec="' + (s.decimals || 0) +
        '" data-money="' + (s.money ? 1 : 0) + '">0</div>' +
        '<div class="mid r d3">' + br(s.label) + "</div>" +
        (s.note ? '<div class="note r d5">' + br(s.note) + "</div>" : "") +
        say(s) + src(s);
    },

    dial: function (s) {
      return kick(s) +
        '<div class="clock r d2" style="--p:' + (s.pct / 100) + 'turn"><div class="ring"></div>' +
        '<div class="mid2"><div class="pc pop">' + s.pct + '%</div>' +
        '<div class="tiny">' + esc(s.centerLabel || "") + "</div></div></div>" +
        '<div class="huge ctr r d3">' + br(s.title) + "</div>" +
        '<div class="kick ctr r d4">' + esc(s.sub || "") + "</div>" +
        say(s) + src(s);
    },

    chart: function (s) {
      var vals = s.series.map(function (x) { return x.v; });
      var max = Math.max.apply(null, vals.map(Math.abs)) || 1;
      var hasNeg = s.signed && Math.min.apply(null, vals) < 0;
      var cols = s.series.map(function (x) {
        var h = Math.abs(x.v) / max, neg = x.v < 0, zero = x.v === 0;
        return '<div class="col' + (neg ? " neg" : "") + (zero ? " zero" : "") + '">' +
          '<div class="half top">' + (neg ? "" : '<div class="bar up" data-h="' + h + '"></div>') + "</div>" +
          (hasNeg ? '<div class="half bot">' + (neg ? '<div class="bar dn" data-h="' + h + '"></div>' : "") + "</div>" : "") +
          '<div class="lb">' + esc(x.m) + "</div></div>";
      }).join("");
      return kick(s) + '<div class="huge r d2">' + br(s.title) + "</div>" +
        '<div class="chart' + (hasNeg ? " signed" : "") + ' r d3">' + cols + "</div>" +
        say(s) + src(s);
    },

    list: function (s) {
      var rows = s.rows.map(function (r, i) {
        return '<div class="row' + (i === 0 ? " one" : "") + '">' +
          '<div class="n">' + (i + 1) + "</div>" +
          '<div class="t"><div class="sym">' + esc(r.main) + "</div>" +
          '<div class="sub">' + esc(r.sub) + "</div></div>" +
          (r.value != null ? '<div class="vv">' + val(r.value, r) + "</div>" : "") +
          '<div class="meter"><b data-p="' + (r.pct || 0) + '"></b></div></div>';
      }).join("");
      return kick(s) + '<div class="list r d2">' + rows + "</div>" + say(s) + src(s);
    },

    card: function (s) {
      var w = "";
      for (var i = 0; i < 28; i++) w += '<span style="animation-delay:' + (i * .045).toFixed(2) + "s;animation-duration:" + (.6 + Math.random() * .7).toFixed(2) + 's"></span>';
      var st = s.stats.map(function (x) {
        return '<div class="statbox"><div class="v">' + (x.prefix || "") + esc(x.v) + "</div><div class=\"k\">" + esc(x.k) + "</div></div>";
      }).join("");
      return kick(s) + '<div class="np r d2">' +
        '<div class="tiny">' + esc(s.label) + "</div>" +
        '<div class="mid pop2" style="margin-top:10px">' + br(s.title) + "</div>" +
        '<div class="wave">' + w + "</div>" +
        '<div class="statrow">' + st + "</div></div>" + say(s) + src(s);
    },

    compare: function (s) {
      var bars = s.bars.map(function (b, i) {
        return '<div class="cmp' + (b.hero ? " hero" : "") + '">' +
          '<div class="cmph"><span>' + esc(b.label) + "</span><span>" + b.pct + "%</span></div>" +
          '<div class="cmpt"><b data-p="' + b.pct + '"></b></div>' +
          '<div class="cmpn">' + esc(b.note || "") + "</div></div>";
      }).join("");
      return kick(s) + '<div class="huge r d2">' + br(s.title) + "</div>" +
        '<div class="cmps r d3">' + bars + "</div>" + say(s) + src(s);
    },

    grid: function (s) {
      var cells = s.cells.map(function (c) {
        return '<div class="cell"><div class="v pop2">' + esc(c.v) + '</div><div class="k">' + esc(c.k) + "</div></div>";
      }).join("");
      return kick(s) + (s.title ? '<div class="huge r d2">' + br(s.title) + "</div>" : "") +
        '<div class="grid2 r d3">' + cells + "</div>" + say(s) + src(s);
    },

    aura: function (s) {
      var c = s.colors || [THEME.pairs[0][0], THEME.pairs[0][1], THEME.pairs[2][0]];
      return '<div class="mid-wrap">' + kick(s) +
        '<div class="orb r d2">' +
        '<i style="background:radial-gradient(circle at 32% 28%,' + c[0] + ',transparent 62%)"></i>' +
        '<i style="background:radial-gradient(circle at 70% 36%,' + c[1] + ',transparent 60%)"></i>' +
        '<i style="background:radial-gradient(circle at 50% 76%,' + c[2] + ',transparent 64%)"></i></div>' +
        '<div class="words r d4">' + s.words.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("") + "</div>" +
        say(s) + "</div>";
    },

    badge: function (s) {
      return kick(s) + '<div class="badge r d2">' +
        '<div class="rarity">' + esc(s.rarityLine) + "</div>" +
        '<div class="huge" style="margin-top:14px">' + br(s.name) + "</div>" +
        '<div class="say" style="margin-top:12px;font-size:17px">' + esc(s.tagline) + "</div>" +
        '<div class="traits">' + s.traits.map(function (t) { return "<div>" + esc(t) + "</div>"; }).join("") + "</div></div>";
    },

    bets: function (s) {
      return kick(s) + '<div class="huge r d2">' + br(s.headline) + "</div>" +
        '<div class="bets r d3">' + s.bets.map(function (b, i) {
          return '<div class="bet r d' + (4 + i) + '"><div class="k">' + esc(b.k) + "</div>" +
            '<div><div class="t">' + esc(b.t) + '</div><div class="d">' + esc(b.d) + "</div></div></div>";
        }).join("") + "</div>" +
        '<div class="say r d8">' + esc(s.closer) + "</div>";
    },

    share: function (s) {
      var cs = s.cards.map(function (c) {
        return '<div class="ci"><div class="v">' + esc(c.v) + '</div><div class="k">' + esc(c.k) + "</div></div>";
      }).join("");
      return kick(s) + '<div id="card" class="r d2">' +
        '<div class="ch"><div style="font-family:var(--display);font-size:30px;line-height:.9">' + D.meta.year + "<br>RECAP</div>" +
        '<div class="chr">' + esc(D.meta.shortName) + "<br>" + esc(D.meta.handle) + "</div></div>" +
        '<div class="cg">' + cs + "</div>" +
        '<div class="chero"><div class="tiny" style="opacity:.8">' + esc(s.hero.label) + "</div>" +
        '<div class="cheron">' + esc(s.hero.name) + "</div></div>" +
        '<div class="cf"><span>' + esc(s.footL) + "</span><span>" + esc(s.footR) + "</span></div></div>" +
        '<div class="btns r d4"><button class="btn" data-cap="ig">copy IG caption</button>' +
        '<button class="btn ghost" data-cap="x">copy X post</button></div>' +
        '<div class="btns r d5" style="margin-top:9px">' +
        '<button class="btn ghost" data-cap="tiktok">TikTok</button>' +
        '<button class="btn ghost" data-cap="li">LinkedIn</button>' +
        '<button class="btn ghost" id="again">replay</button></div>';
    }
  };

  /* ---------------- per-type entrance behaviour ---------------- */
  var ENTER = {
    cover: function () { chord([392, 523, 659, 784], .7); },
    bigstat: function (el, s) {
      var o = $(".odo", el);
      if (o) countUp(o, Number(o.dataset.count), 1800, Number(o.dataset.dec), o.dataset.money === "1");
      for (var i = 0; i < 8; i++) setTimeout(function () { tone(220 + Math.random() * 500, .07, "square", .03); }, i * 160);
    },
    dial: function () { tone(523, .4, "sine", .05); },
    chart: function (el) {
      all(".bar", el).forEach(function (b, i) {
        setTimeout(function () {
          b.style.height = (Number(b.dataset.h) * 100) + "%";
          tone(180 + Number(b.dataset.h) * 620, .1, "sine", .035);
        }, 420 + i * 70);
      });
    },
    list: function (el) {
      all(".meter b", el).forEach(function (m, i) {
        setTimeout(function () { m.style.width = m.dataset.p + "%"; tone(340 + i * 110, .12, "triangle", .04); }, 480 + i * 130);
      });
    },
    card: function () { chord([294, 370, 440], .45); },
    compare: function (el) {
      all(".cmpt b", el).forEach(function (m, i) {
        setTimeout(function () { m.style.width = m.dataset.p + "%"; tone(300 + i * 90, .12, "triangle", .04); }, 480 + i * 150);
      });
    },
    grid: function () { chord([330, 415, 494, 622], .4); },
    aura: function () { chord([262, 330, 392, 523, 659], 1.1); },
    badge: function () {
      burst(130, [THEME.ink, THEME.pairs[10][0], THEME.pairs[10][1], "#fff"]);
      chord([523, 659, 784, 1047], .9); buzz(22);
    },
    bets: function () { chord([294, 392, 523], .6); },
    share: function (el) {
      burst(150, [THEME.pairs[0][0], THEME.pairs[0][1], THEME.ink, "#fff"]);
      chord([523, 659, 784, 1047, 1319], 1.2);
      all("[data-cap]", el).forEach(function (b) {
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          var txt = (D.captions || {})[b.dataset.cap] || "";
          try {
            navigator.clipboard.writeText(txt).then(
              function () { toast("caption copied"); },
              function () { toast("copy blocked — select the text"); });
          } catch (err) { toast("copy blocked"); }
          tone(784, .14, "triangle", .05);
        });
      });
      var ag = $("#again", el);
      if (ag) ag.addEventListener("click", function (e) { e.stopPropagation(); go(0); });
    }
  };

  /* ---------------- player ---------------- */
  var S = D.slides, idx = -1, paused = false, timer = null, t0 = 0, left = 0;
  S.forEach(function () { var i = document.createElement("i"); i.innerHTML = "<b></b>"; barsEl.appendChild(i); });
  var barNodes = all("#bars i");

  function applyTheme() {
    var r = document.documentElement.style;
    r.setProperty("--bg", THEME.bg); r.setProperty("--ink", THEME.ink);
    r.setProperty("--display", THEME.display); r.setProperty("--body", THEME.body);
    r.setProperty("--serif", THEME.serif);
    var l = $("#fontlink");
    if (l && THEME.fontUrl) l.href = "https://fonts.googleapis.com/css2?" + THEME.fontUrl + "&display=swap";
  }
  function setPal(i) {
    var p = THEME.pairs[i % THEME.pairs.length];
    document.documentElement.style.setProperty("--a", p[0]);
    document.documentElement.style.setProperty("--b", p[1]);
  }
  function toast(m) {
    var t = $("#toast"); t.textContent = m; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 1700);
  }

  function go(n) {
    n = Math.max(0, Math.min(n, S.length - 1));
    if (n === idx) return;
    idx = n;
    var s = S[idx], fn = RENDER[s.type];
    if (!fn) { console.warn("Unknown slide type:", s.type); return; }
    setPal(idx);
    slidesEl.innerHTML = '<section class="slide on t-' + s.type + '" id="sl">' + fn(s) + "</section>";
    var el = $("#sl");
    barNodes.forEach(function (b, i) {
      b.classList.toggle("done", i < idx);
      b.firstChild.style.transition = "none";
      b.firstChild.style.width = i < idx ? "100%" : "0";
    });
    if (ENTER[s.type]) { try { ENTER[s.type](el, s); } catch (e) {} }
    buzz(6);
    startTimer();
  }

  function startTimer() {
    clearTimeout(timer);
    var last = idx === S.length - 1;
    var dur = last ? 0 : (D.meta.autoAdvanceMs || 7000);
    var fill = barNodes[idx].firstChild;
    if (!dur) { fill.style.transition = "width .5s linear"; fill.style.width = "100%"; return; }
    left = dur; t0 = Date.now();
    requestAnimationFrame(function () { fill.style.transition = "width " + dur + "ms linear"; fill.style.width = "100%"; });
    timer = setTimeout(function () { go(idx + 1); }, dur);
  }

  function pause(on) {
    paused = on;
    $("#bPause").textContent = on ? "▶" : "❚❚";
    var fill = barNodes[idx] && barNodes[idx].firstChild;
    var anim = all(".bg,.blob,.orb,.wave span,.flame");
    if (on) {
      clearTimeout(timer);
      if (fill) { var w = getComputedStyle(fill).width; fill.style.transition = "none"; fill.style.width = w; }
      left = Math.max(left - (Date.now() - t0), 0);
      anim.forEach(function (n) { n.style.animationPlayState = "paused"; });
    } else {
      anim.forEach(function (n) { n.style.animationPlayState = "running"; });
      clearTimeout(timer);
      if (idx < S.length - 1 && left > 0) {
        t0 = Date.now();
        if (fill) requestAnimationFrame(function () { fill.style.transition = "width " + left + "ms linear"; fill.style.width = "100%"; });
        timer = setTimeout(function () { go(idx + 1); }, left);
      }
    }
  }

  /* ---------------- input ---------------- */
  all("[data-nav]").forEach(function (z) {
    z.addEventListener("click", function () {
      var d = Number(z.dataset.nav);
      if (paused) pause(false);
      if (d > 0 && idx >= S.length - 1) { toast("that's the whole year"); return; }
      go(idx + d);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { if (paused) pause(false); go(idx + 1); }
    else if (e.key === "ArrowLeft") { if (paused) pause(false); go(idx - 1); }
    else if (e.key === " ") { e.preventDefault(); pause(!paused); }
    else if (e.key.toLowerCase() === "r") { if (paused) pause(false); go(0); }
  });
  var sx = 0, sy = 0;
  shell.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  shell.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 60) { if (paused) pause(false); go(idx + (dy < 0 ? 1 : -1)); }
    else if (Math.abs(dx) > 60) { if (paused) pause(false); go(idx + (dx < 0 ? 1 : -1)); }
  }, { passive: true });

  $("#bPause").addEventListener("click", function (e) { e.stopPropagation(); pause(!paused); });
  $("#bRestart").addEventListener("click", function (e) { e.stopPropagation(); if (paused) pause(false); go(0); });
  $("#bSound").addEventListener("click", function (e) {
    e.stopPropagation(); soundOn = !soundOn;
    this.textContent = soundOn ? "♪" : "✕";
    this.style.borderColor = soundOn ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.22)";
    if (soundOn) { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); AC.resume && AC.resume(); } catch (er) {} tone(659, .16, "triangle", .05); }
  });

  /* ---------------- boot ---------------- */
  applyTheme();
  $("#whoName").textContent = D.meta.shortName + " · " + D.meta.year;
  if (D.meta.demoData) $("#demoBadge").hidden = false;
  go(0);
})();
