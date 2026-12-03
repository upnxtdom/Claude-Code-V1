/* =====================================================================
   THE RECAP — ENGINE
   Story player: progress bars, tap/swipe/keys, per-slide palettes,
   animated counters, generated sound, confetti, share card.
   ===================================================================== */
(function () {
  "use strict";
  var D = window.RECAP;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var slidesEl = $("#slides"), barsEl = $("#bars"), shell = $("#shell");
  var fmt = function (n) { return Number(n).toLocaleString("en-US"); };

  /* ---------------- audio (synthesized, zero assets) ---------------- */
  var AC = null, soundOn = false;
  function tone(freq, dur, type, gain) {
    if (!soundOn) return;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0, AC.currentTime);
      g.gain.linearRampToValueAtTime(gain || 0.08, AC.currentTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + (dur || 0.18));
      o.connect(g); g.connect(AC.destination);
      o.start(); o.stop(AC.currentTime + (dur || 0.18) + 0.03);
    } catch (e) { /* blocked */ }
  }
  function chord(notes, dur) { notes.forEach(function (f, i) { setTimeout(function () { tone(f, dur || 0.5, "triangle", 0.05); }, i * 55); }); }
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
    for (var i = 0; i < (n || 90); i++) {
      parts.push({
        x: r.width / 2 + (Math.random() - 0.5) * r.width * 0.7,
        y: r.height * 0.42 + (Math.random() - 0.5) * 90,
        vx: (Math.random() - 0.5) * 7, vy: -Math.random() * 9 - 3,
        s: Math.random() * 7 + 3, a: 1, rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.35,
        c: colors[(Math.random() * colors.length) | 0]
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    var r = shell.getBoundingClientRect();
    cx.clearRect(0, 0, r.width, r.height);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += 0.26; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.a -= 0.009;
      if (p.a <= 0 || p.y > r.height + 40) { parts.splice(i, 1); continue; }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
      cx.globalAlpha = Math.max(p.a, 0); cx.fillStyle = p.c;
      cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore();
    }
    if (parts.length) { raf = requestAnimationFrame(tick); } else { raf = null; cx.clearRect(0, 0, r.width, r.height); }
  }

  /* ---------------- animated counter ---------------- */
  function countUp(el, to, dur, prefix, suffix) {
    var t0 = performance.now(), from = 0;
    function step(t) {
      var k = Math.min((t - t0) / (dur || 1500), 1);
      var e = 1 - Math.pow(1 - k, 4);
      el.textContent = (prefix || "") + fmt(Math.round(from + (to - from) * e)) + (suffix || "");
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- slide definitions ---------------- */
  var S = [];

  // 0 — cold open
  S.push({
    pal: ["#FF2E63", "#08D9D6"],
    html: function () {
      return '<div class="kick r d1">' + D.meta.subtitle + '</div>' +
        '<div class="yr r d2">' + D.meta.year + '</div>' +
        '<div class="huge r d3" style="margin-top:6px">ON<br>REPLAY</div>' +
        '<div class="say r d5" style="margin-top:22px;max-width:22ch">You didn\'t just live this year. You logged it.</div>' +
        '<div class="tapme">tap to run it back</div>';
    },
    enter: function () { chord([392, 523, 659, 784], 0.7); }
  });

  // 1 — minutes in the arena
  S.push({
    pal: ["#FFE400", "#FF5B00"],
    html: function () {
      return '<div class="kick r d1">you showed up a lot</div>' +
        '<div class="odo pop r d2" id="odo">0</div>' +
        '<div class="mid r d3" style="margin-top:4px">' + D.arena.unitLabel + '</div>' +
        '<div class="note r d5" style="margin-top:20px">' + D.arena.subline + '</div>' +
        '<div class="say r d6" style="margin-top:16px">' + D.arena.comparison + '</div>';
    },
    enter: function (el) {
      countUp($("#odo", el), D.arena.minutes, 1900);
      for (var i = 0; i < 9; i++) setTimeout(function () { tone(220 + Math.random() * 500, 0.07, "square", 0.03); }, i * 160);
    }
  });

  // 2 — shape of the year
  S.push({
    pal: ["#9D4EDD", "#00F5D4"],
    html: function () {
      var cols = D.months.map(function (m) {
        var peak = m.v >= 1 ? " peak" : "";
        return '<div class="col' + peak + '"><div class="bar" data-v="' + m.v + '"></div><div class="lb">' + m.m + '</div></div>';
      }).join("");
      return '<div class="kick r d1">your year had a shape</div>' +
        '<div class="huge r d2">TWELVE<br>ROUNDS</div>' +
        '<div class="chart r d3">' + cols + '</div>' +
        '<div class="say r d5">' + D.monthsMeta.peakLine + '</div>';
    },
    enter: function (el) {
      var bars = el.querySelectorAll(".bar");
      Array.prototype.forEach.call(bars, function (b, i) {
        setTimeout(function () {
          b.style.height = (Number(b.dataset.v) * 100) + "%";
          tone(180 + Number(b.dataset.v) * 620, 0.1, "sine", 0.035);
        }, 420 + i * 85);
      });
    }
  });

  // 3 — top tickers
  S.push({
    pal: ["#F72585", "#4CC9F0"],
    html: function () {
      var rows = D.tickers.map(function (t, i) {
        return '<div class="row' + (i === 0 ? " one" : "") + '">' +
          '<div class="n">' + (i + 1) + '</div>' +
          '<div class="t"><div class="sym">' + t.sym + '</div><div class="sub">' + t.name + ' · ' + t.plays + ' sessions</div></div>' +
          '<div class="meter"><b data-p="' + t.pct + '"></b></div></div>';
      }).join("");
      return '<div class="kick r d1">' + D.tickersMeta.headline + '</div>' +
        '<div class="list r d2">' + rows + '</div>' +
        '<div class="say r d6" style="margin-top:22px">' + D.tickersMeta.kicker + '</div>';
    },
    enter: function (el) {
      var ms = el.querySelectorAll(".meter b");
      Array.prototype.forEach.call(ms, function (m, i) {
        setTimeout(function () { m.style.width = m.dataset.p + "%"; tone(340 + i * 110, 0.12, "triangle", 0.04); }, 480 + i * 130);
      });
    }
  });

  // 4 — top setup
  S.push({
    pal: ["#00FF87", "#60EFFF"],
    html: function () {
      var bars = "";
      for (var i = 0; i < 28; i++) bars += '<span style="animation-delay:' + (i * 0.045).toFixed(2) + 's;animation-duration:' + (0.6 + Math.random() * 0.7).toFixed(2) + 's"></span>';
      return '<div class="kick r d1">your #1 most-played</div>' +
        '<div class="np r d2">' +
        '<div style="font-size:9.5px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.6)">now playing · all year</div>' +
        '<div class="mid pop2" style="margin-top:10px">' + D.topSetup.name + '</div>' +
        '<div class="wave">' + bars + '</div>' +
        '<div class="statrow">' +
        '<div class="statbox"><div class="v">' + D.topSetup.runs + '</div><div class="k">runs</div></div>' +
        '<div class="statbox"><div class="v">' + D.topSetup.winRate + '%</div><div class="k">win rate</div></div>' +
        '<div class="statbox"><div class="v">' + D.topSetup.avgR + 'R</div><div class="k">avg</div></div>' +
        '</div></div>' +
        '<div class="say r d5" style="margin-top:22px">' + D.topSetup.note + '</div>';
    },
    enter: function () { chord([294, 370, 440], 0.45); }
  });

  // 5 — top session
  S.push({
    pal: ["#FF9E00", "#FF0054"],
    html: function () {
      return '<div class="kick r d1">your top session</div>' +
        '<div class="clock r d2" style="--p:' + (D.session.pct / 100) + 'turn">' +
        '<div class="ring"></div><div class="mid2"><div class="pc pop">' + D.session.pct + '%</div>' +
        '<div style="font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.6);margin-top:4px">of your reps</div></div></div>' +
        '<div class="huge r d3" style="text-align:center;margin-top:10px">' + D.session.name + '</div>' +
        '<div class="kick r d4" style="text-align:center;margin-top:10px">' + D.session.window + '</div>' +
        '<div class="say r d6" style="margin-top:16px;text-align:center">' + D.session.city + '</div>' +
        '<div class="note r d7" style="margin:12px auto 0;text-align:center">Runner-up: ' + D.session.runnerUp + ' (' + D.session.runnerUpPct + '%)</div>';
    },
    enter: function () { tone(523, 0.4, "sine", 0.05); }
  });

  // 6 — streaks
  S.push({
    pal: ["#FF4D00", "#FFD000"],
    html: function () {
      return '<div class="kick r d1">the part nobody claps for</div>' +
        '<div class="flame r d2">🔥</div>' +
        '<div class="mega pop r d3" id="stk">0</div>' +
        '<div class="mid r d4">' + D.streaks.discipline.label + '</div>' +
        '<div class="grid2 r d5">' +
        '<div class="cell"><div class="v">' + D.streaks.journal.value + '</div><div class="k">' + D.streaks.journal.label + '</div></div>' +
        '<div class="cell"><div class="v">' + D.streaks.green.value + '</div><div class="k">' + D.streaks.green.label + '</div></div>' +
        '</div>' +
        '<div class="say r d7" style="margin-top:20px">' + D.streaks.line + '</div>';
    },
    enter: function (el) { countUp($("#stk", el), D.streaks.discipline.value, 1300); tone(392, 0.3, "triangle", 0.05); }
  });

  // 7 — the one that got away
  S.push({
    pal: ["#6C757D", "#2EC4B6"],
    html: function () {
      return '<div class="kick r d1">' + D.gotAway.title + '</div>' +
        '<div class="huge stroke r d2">' + D.gotAway.count + '</div>' +
        '<div class="mid r d3" style="margin-top:8px">' + D.gotAway.name + '</div>' +
        '<div class="note r d5" style="margin-top:18px">' + D.gotAway.note + '</div>' +
        '<div class="say r d6" style="margin-top:18px">' + D.gotAway.cost + '</div>';
    },
    enter: function () { tone(160, 0.5, "sawtooth", 0.035); }
  });

  // 8 — builder stats
  S.push({
    pal: ["#00B4D8", "#90E0EF"],
    html: function () {
      var b = D.builder;
      return '<div class="kick r d1">while everyone else scrolled</div>' +
        '<div class="huge r d2">YOU<br>BUILT</div>' +
        '<div class="grid2 r d3">' +
        '<div class="cell"><div class="v pop2">' + b.shipped.value + '</div><div class="k">' + b.shipped.label + '</div></div>' +
        '<div class="cell"><div class="v pop2">' + (b.revenue.prefix || "") + fmt(b.revenue.value) + '</div><div class="k">' + b.revenue.label + '</div></div>' +
        '<div class="cell"><div class="v pop2">' + b.hoursBought.value + '</div><div class="k">' + b.hoursBought.label + '</div></div>' +
        '<div class="cell"><div class="v pop2">' + b.automations.value + '</div><div class="k">' + b.automations.label + '</div></div>' +
        '</div>' +
        '<div class="say r d6" style="margin-top:22px">' + b.line + '</div>';
    },
    enter: function () { chord([330, 415, 494, 622], 0.4); }
  });

  // 9 — aura
  S.push({
    pal: ["#FF2E63", "#00F5D4"],
    html: function () {
      var c = D.aura.colors;
      return '<div class="kick r d1" style="text-align:center">your 2026 aura</div>' +
        '<div class="orb r d2">' +
        '<i style="background:radial-gradient(circle at 32% 28%,' + c[0] + ',transparent 62%)"></i>' +
        '<i style="background:radial-gradient(circle at 70% 36%,' + c[1] + ',transparent 60%)"></i>' +
        '<i style="background:radial-gradient(circle at 50% 76%,' + c[2] + ',transparent 64%)"></i>' +
        '</div>' +
        '<div class="words r d4">' + D.aura.words.map(function (w) { return "<span>" + w + "</span>"; }).join("") + '</div>' +
        '<div class="say r d6" style="margin-top:20px;text-align:center">' + D.aura.line + '</div>';
    },
    enter: function () { chord([262, 330, 392, 523, 659], 1.1); }
  });

  // 10 — archetype reveal
  S.push({
    pal: ["#7B2CBF", "#FF006E"],
    html: function () {
      var a = D.archetype;
      return '<div class="kick r d1" style="text-align:center">your operator archetype</div>' +
        '<div class="badge r d2">' +
        '<div class="rarity">only ' + a.rarity + '% match this</div>' +
        '<div class="huge" style="margin-top:14px">' + a.name + '</div>' +
        '<div class="say" style="margin-top:12px;font-size:17px">' + a.tagline + '</div>' +
        '<div class="traits">' + a.traits.map(function (t) { return "<div>" + t + "</div>"; }).join("") + '</div>' +
        '</div>';
    },
    enter: function () {
      burst(130, [D.archetype ? "#fff" : "#fff", "#FF006E", "#7B2CBF", "#FFE400"]);
      chord([523, 659, 784, 1047], 0.9); buzz(22);
    }
  });

  // 11 — percentile flex
  S.push({
    pal: ["#FFD60A", "#FF8500"],
    html: function () {
      var p = D.percentile;
      return '<div class="kick r d1">and the flex</div>' +
        '<div class="mega pop r d2">TOP<br>' + p.value + '%</div>' +
        '<div class="mid r d3" style="margin-top:6px">IN ' + p.stat + '</div>' +
        '<div class="note r d5" style="margin-top:16px">' + p.cohort + '</div>' +
        '<div class="say r d6" style="margin-top:18px">' + p.line + '</div>';
    },
    enter: function () { burst(70, ["#FFD60A", "#FF8500", "#fff"]); tone(880, 0.3, "triangle", 0.05); }
  });

  // 12 — prophecy
  S.push({
    pal: ["#06D6A0", "#118AB2"],
    html: function () {
      return '<div class="kick r d1">no resolutions. orders.</div>' +
        '<div class="huge r d2">' + D.prophecy.headline + '</div>' +
        '<div class="bets r d3">' + D.prophecy.bets.map(function (b, i) {
          return '<div class="bet r d' + (4 + i) + '"><div class="k">' + b.k + '</div><div><div class="t">' + b.t + '</div><div class="d">' + b.d + '</div></div></div>';
        }).join("") + '</div>' +
        '<div class="say r d8" style="margin-top:20px">' + D.prophecy.closer + '</div>';
    },
    enter: function () { chord([294, 392, 523], 0.6); }
  });

  // 13 — share card
  S.push({
    pal: ["#FF2E63", "#08D9D6"],
    hold: true,
    html: function () {
      var a = D.arena, ar = D.archetype, st = D.streaks, ts = D.topSetup, p = D.percentile;
      return '<div class="kick r d1">screenshot this →</div>' +
        '<div id="card" class="r d2">' +
        '<div class="ch"><div><div style="font-family:var(--display);font-size:30px;line-height:.9">' + D.meta.year + '<br>RECAP</div></div>' +
        '<div style="text-align:right;font-size:8.5px;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.7)">' + D.meta.shortName + '<br>' + D.meta.handle + '</div></div>' +
        '<div class="cg">' +
        '<div class="ci"><div class="v">' + fmt(a.minutes) + '</div><div class="k">minutes in the arena</div></div>' +
        '<div class="ci"><div class="v">' + D.tickers[0].sym + '</div><div class="k">top ticker · ' + D.tickers[0].plays + 'x</div></div>' +
        '<div class="ci"><div class="v">' + ts.runs + '</div><div class="k">runs of ' + ts.name + '</div></div>' +
        '<div class="ci"><div class="v">' + st.discipline.value + '</div><div class="k">day discipline streak</div></div>' +
        '</div>' +
        '<div style="margin-top:12px;border-radius:13px;padding:13px;background:linear-gradient(120deg,var(--a),var(--b));color:#0a0a0f">' +
        '<div style="font-size:8px;letter-spacing:.2em;text-transform:uppercase;opacity:.75">archetype · top ' + p.value + '% ' + p.stat.toLowerCase() + '</div>' +
        '<div style="font-family:var(--display);font-size:27px;line-height:1;margin-top:4px">' + ar.name + '</div></div>' +
        '<div class="cf"><span>' + D.meta.year + ' on replay</span><span>2027 loaded</span></div>' +
        '</div>' +
        '<div class="btns r d4">' +
        '<button class="btn" id="cpIg">copy IG caption</button>' +
        '<button class="btn ghost" id="cpX">copy X post</button>' +
        '</div>' +
        '<div class="btns r d5" style="margin-top:9px">' +
        '<button class="btn ghost" id="cpTt">TikTok</button>' +
        '<button class="btn ghost" id="cpLi">LinkedIn</button>' +
        '<button class="btn ghost" id="again">replay</button>' +
        '</div>';
    },
    enter: function (el) {
      burst(150, ["#FF2E63", "#08D9D6", "#FFE400", "#fff"]);
      chord([523, 659, 784, 1047, 1319], 1.2);
      var map = { cpIg: "ig", cpX: "x", cpTt: "tiktok", cpLi: "li" };
      Object.keys(map).forEach(function (id) {
        var b = $("#" + id, el); if (!b) return;
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          var txt = D.captions[map[id]] || "";
          try {
            navigator.clipboard.writeText(txt).then(function () { toast("caption copied"); },
              function () { toast("copy blocked — select the text"); });
          } catch (err) { toast("copy blocked"); }
          tone(784, 0.14, "triangle", 0.05);
        });
      });
      var ag = $("#again", el);
      if (ag) ag.addEventListener("click", function (e) { e.stopPropagation(); go(0); });
    }
  });

  /* ---------------- player ---------------- */
  var idx = -1, paused = false, timer = null, t0 = 0, left = 0;

  // build bars
  S.forEach(function () { var i = document.createElement("i"); i.innerHTML = "<b></b>"; barsEl.appendChild(i); });
  var barNodes = barsEl.querySelectorAll("i");

  function setPal(p) {
    document.documentElement.style.setProperty("--a", p[0]);
    document.documentElement.style.setProperty("--b", p[1]);
  }

  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 1700);
  }

  function go(n) {
    if (n < 0) n = 0;
    if (n >= S.length) n = S.length - 1;
    if (n === idx) return;
    idx = n;
    var def = S[idx];
    setPal(def.pal);
    slidesEl.innerHTML = '<section class="slide on" id="sl">' + def.html() + "</section>";
    var el = $("#sl");
    Array.prototype.forEach.call(barNodes, function (b, i) {
      b.classList.toggle("done", i < idx);
      var fill = b.firstChild;
      fill.style.transition = "none"; fill.style.width = i < idx ? "100%" : "0";
    });
    if (def.enter) { try { def.enter(el); } catch (e) {} }
    buzz(6);
    startTimer();
  }

  function startTimer() {
    clearTimeout(timer);
    var dur = S[idx].hold ? 0 : (D.meta.autoAdvanceMs || 7000);
    var fill = barNodes[idx].firstChild;
    if (!dur) { fill.style.transition = "width .5s linear"; fill.style.width = "100%"; return; }
    left = dur; t0 = Date.now();
    requestAnimationFrame(function () {
      fill.style.transition = "width " + dur + "ms linear"; fill.style.width = "100%";
    });
    timer = setTimeout(function () { go(idx + 1); }, dur);
  }

  function pause(on) {
    paused = on;
    $("#bPause").textContent = on ? "▶" : "❚❚";
    var fill = barNodes[idx] && barNodes[idx].firstChild;
    if (on) {
      clearTimeout(timer);
      if (fill) {
        var w = getComputedStyle(fill).width;
        fill.style.transition = "none"; fill.style.width = w;
      }
      left = Math.max(left - (Date.now() - t0), 0);
      document.querySelectorAll(".bg,.blob,.orb,.badge:before,.wave span,.flame").forEach(function (n) { n.style.animationPlayState = "paused"; });
    } else {
      document.querySelectorAll(".bg,.blob,.orb,.badge:before,.wave span,.flame").forEach(function (n) { n.style.animationPlayState = "running"; });
      clearTimeout(timer);
      if (!S[idx].hold && left > 0) {
        t0 = Date.now();
        if (fill) requestAnimationFrame(function () { fill.style.transition = "width " + left + "ms linear"; fill.style.width = "100%"; });
        timer = setTimeout(function () { go(idx + 1); }, left);
      }
    }
  }

  /* ---------------- input ---------------- */
  document.querySelectorAll("[data-nav]").forEach(function (z) {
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
    else if (e.key.toLowerCase() === "r") go(0);
  });
  var sx = 0, sy = 0;
  shell.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  shell.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 60) { if (paused) pause(false); go(idx + (dy < 0 ? 1 : -1)); }
    else if (Math.abs(dx) > 60) { if (paused) pause(false); go(idx + (dx < 0 ? 1 : -1)); }
  }, { passive: true });

  $("#bPause").addEventListener("click", function (e) { e.stopPropagation(); pause(!paused); });
  $("#bRestart").addEventListener("click", function (e) { e.stopPropagation(); pause(false); go(0); });
  $("#bSound").addEventListener("click", function (e) {
    e.stopPropagation(); soundOn = !soundOn;
    this.textContent = soundOn ? "♪" : "✕";
    this.style.borderColor = soundOn ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.22)";
    if (soundOn) { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); AC.resume && AC.resume(); } catch (er) {} tone(659, 0.16, "triangle", 0.05); }
  });

  /* ---------------- boot ---------------- */
  $("#whoName").textContent = D.meta.shortName + " · " + D.meta.year;
  if (D.meta.demoData) $("#demoBadge").hidden = false;
  go(0);
})();
