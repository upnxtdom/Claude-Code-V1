// SE Gate — pre-trade gate for NQ sessions. SovereignEdge look: bone ink on near-black, rust as fill and accent.
const LIMIT = 250;                                   // daily loss limit, dollars
const TRADING = [1, 2, 4, 5];                        // Mon, Tue, Thu, Fri
const OPEN_H = 5, OPEN_M = 30, APLUS_H = 7, CLOSE_H = 8;   // Pacific wall clock
const WAKE_MIN = 30;                                 // "I'm up" timer
const PT = "America/Los_Angeles";
// ---- dates (copied from start.js, as they are) ----
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
// ---- Pacific wall clock ----
const WDN = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const ptAt = ms => { const p = {}; for (const x of formatOf("en-US", { timeZone: PT, year: "numeric", month: "numeric", day: "numeric", weekday: "short", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(new Date(ms))) p[x.type] = x.value;
  return { year: +p.year, month: +p.month, n: +p.day, weekday: WDN[p.weekday], hour: +p.hour % 24, minute: +p.minute, second: +p.second }; };
const ptOffset = ms => { const p = ptAt(ms); return Date.UTC(p.year, p.month - 1, p.n, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000; };
const ptMs = (p, hour, minute, near) => { const wall = Date.UTC(p.year, p.month - 1, p.n, hour, minute); return wall - ptOffset(wall - ptOffset(near)); };
const tradingDay = p => TRADING.includes(p.weekday) && !(p.month === 12 && p.n >= 28) && !(p.month === 1 && p.n <= 2);
const keyOf = p => p.year + "-" + String(p.month).padStart(2, "0") + "-" + String(p.n).padStart(2, "0");
// The session that is running or next: open, A+ turn, close, and its Pacific date.
const sessionAt = ms => { const here = ptAt(ms), mins = here.hour * 60 + here.minute;
  for (let i = 0; i < 30; i++) { const p = i === 0 ? here : ptAt(ms + i * DAY);
    if (tradingDay(p) && (i > 0 || mins < CLOSE_H * 60)) { const near = ms + i * DAY;
      return { open: ptMs(p, OPEN_H, OPEN_M, near), aplus: ptMs(p, APLUS_H, 0, near), close: ptMs(p, CLOSE_H, 0, near), day: dayAt(p.year, p.month, p.n) }; } }
  return null; };
// ---- look ----
const GROUND = "#0B0D14", INK = "#F5EFE4", RUST = "#8E3F22", EMBER = "#C9663A", MUTED = "#B9AE9C";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading", textAlign: "leading" };
widget = {
  layout: 2,
  initialState: { day: "", loss: 0, hist: [], levels: false, rules: false, upAt: null, log: {} },
  refreshMinutes: 60,
  actions: {
    wake(ctx) { const s = fresh(ctx); s.upAt = s.upAt ? null : ctx.now; },
    tick(ctx, a) { const s = fresh(ctx); if (a.id === "levels" || a.id === "rules") s[a.id] = !!a.on; },
    loss(ctx, a) { const s = fresh(ctx); if (s.loss >= LIMIT) return; s.loss += a.by; s.hist = [...s.hist, a.by].slice(-24); keep(ctx, s); },
    undo(ctx) { const s = fresh(ctx); if (!s.hist.length) return; s.loss = Math.max(0, s.loss - s.hist[s.hist.length - 1]); s.hist = s.hist.slice(0, -1); keep(ctx, s); },
  },
  timeline(ctx) { const s = sessionAt(ctx.now), at = [];
    if (s) at.push(s.open, s.aplus, s.close);
    for (let i = 1; i <= 3; i++) { const near = ctx.now + i * DAY; at.push(ptMs(ptAt(near), 0, 0, near)); }
    if (ctx.state.day === keyOf(ptAt(ctx.now)) && ctx.state.upAt) at.push(ctx.state.upAt + WAKE_MIN * 60000);
    return [...new Set(at)].filter(t => t > ctx.now + 1000).sort((a, b) => a - b).slice(0, 12).map(t => ({ at: t + 1000, state: {} })); },
  relevantNow(ctx) { const s = sessionAt(ctx.now), g = read(ctx);
    return !!(s && ctx.now >= s.open - 30 * 60000 && ctx.now < s.close) || !!(g.upAt && ctx.now < g.upAt + WAKE_MIN * 60000); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, xl = f === "extraLarge";
    const g = read(ctx), s = sessionAt(ctx.now), h24 = ctx.units.hours === 24;
    const open = !!s && ctx.now >= s.open && ctx.now < s.close, aplus = open && ctx.now >= s.aplus;
    const woke = !!g.upAt && ctx.now >= g.upAt + WAKE_MIN * 60000, cleared = woke && g.levels && g.rules;
    const hit = g.loss >= LIMIT, pct = Math.min(1, g.loss / LIMIT);
    const nextOne = hit ? sessionAt(Math.max(ctx.now, s ? s.close : ctx.now) + 60000) : s;
    const at530 = d => sayDay(d, ctx.locale, { weekday: "short" }) + (h24 ? " 5:30" : " 5:30 AM");
    const verdict = hit ? "Done for today" : !open ? "Gate closed" : !cleared ? "Not cleared" : aplus ? "A+ only" : "Cleared to trade";
    const shortV = hit ? "Done today" : !open ? "Gate closed" : !cleared ? "Not cleared" : aplus ? "A+ only" : "Cleared";
    const kicker = hit ? "Next session" : open ? "Window closes in" : "Window opens in";
    const money = "$" + g.loss + " of $" + LIMIT, tight = "$" + g.loss + "/" + LIMIT;
    // the state moves the look: the whole tile goes rust once the stop is hit
    const ground = hit ? RUST : GROUND, dim = hit ? { color: INK, opacity: 0.85 } : MUTED;
    const track = hit ? { color: INK, opacity: 0.22 } : aplus ? { color: RUST, opacity: 0.45 } : { color: INK, opacity: 0.15 };
    const armFill = hit ? INK : RUST, accent = hit ? INK : EMBER;
    const t = (v, font, weight, o = {}) => Text(String(v), { font, weight, color: INK, lineLimit: 1, ...o });
    const serif = (v, font, o = {}) => t(v, font, "bold", { design: "serif", accentable: true, ...o });
    const mono = (v, font, o = {}) => t(v, font, "bold", { design: "monospaced", monospacedDigit: true, ...o });
    const label = (v, font = 15, o = {}) => t(v, font, "regular", { color: dim, ...o });
    const live = (date, font, w, align = "leading", scale = 0.8) => Text({ date, style: "timer", font, weight: "bold", design: "monospaced", color: INK, width: w, lineLimit: 1, minScale: scale, textAlign: align, accentable: true });
    // THE GATE ARM: one bar in a slot. Lifted = cleared, lying low = shut; the ghost rail shows the other position.
    // The arm is also the stop: it fills rust from the left towards $250, and turns rust itself in the A+ hour.
    const gate = (w, slot) => { const bar = 10, up = cleared && !hit;
      return ZStack({ align: "topLeading", width: w, height: slot, frameAlign: "topLeading" },
        Capsule({ fill: { color: INK, opacity: 0.12 }, width: w, height: 5, offset: { x: 0, y: up ? slot - 8 : 3 } }),
        ZStack({ align: "leading", clip: "capsule", width: w, height: bar, offset: { x: 0, y: up ? 0 : slot - bar } },
          Rectangle({ fill: track, ...FULL }),
          pct > 0 ? Rectangle({ fill: armFill, width: Math.max(bar, pct * w), maxHeight: "infinity", privacy: true }) : null)); };
    const aChip = aplus && !hit ? t("A+ only", 13, "semibold", { color: accent, fixedSize: true }) : null;
    // the three gates of the checklist
    const woken = !!g.upAt, items = [
      { id: "wake", on: woke, name: "30 mins after waking", short: "Awake", act: "wake",
        meta: woke ? "30 mins passed" : woken ? "live" : "Timer off", say: woke ? "Done" : woken ? "Cancel" : "I'm up" },
      { id: "levels", on: g.levels, name: "Levels marked", short: "Levels", act: "tick", meta: g.levels ? "Marked" : "Not marked", say: g.levels ? "Done" : null },
      { id: "rules", on: g.rules, name: "Committed risk + rules read", short: "Rules", act: "tick", meta: g.rules ? "Read" : "Not read", say: g.rules ? "Done" : null },
    ];
    const argsOf = it => (it.act === "wake" ? {} : { id: it.id, on: !it.on });
    const mark = (it, size = 20) => Icon(it.on ? "check-circle" : "circle", { style: it.on ? "fill" : "bold", font: size, weight: "semibold", color: it.on ? accent : dim, label: it.on ? "Done" : "Not done" });
    // controls
    const quiet = (name, action, a, off, o = {}) => Button({ action, args: a, hidden: off }, t(name, 13, "semibold", { color: INK, height: 32, maxWidth: "infinity", frameAlign: "center",
      border: { color: { color: INK, opacity: 0.25 }, width: 1 }, cornerRadius: 10, ...o }));
    const primary = (name, action, a) => Button({ action, args: a }, t(name, 15, "semibold", { color: hit ? RUST : INK, height: 36, maxWidth: "infinity", frameAlign: "center",
      background: hit ? INK : RUST, cornerRadius: 12 }));
    const lossRow = o => HStack({ spacing: 8, maxWidth: "infinity", ...o },
      quiet("+$25", "loss", { by: 25 }, hit), quiet("+$50", "loss", { by: 50 }, hit),
      Button({ action: "undo", args: {}, hidden: !g.hist.length }, Icon("arrow-bend-up-left", { label: "Undo last loss", font: 17, color: dim, width: 32, height: 32,
        border: { color: { color: INK, opacity: 0.25 }, width: 1 }, cornerRadius: 10 })));
    const root = { containerBackground: { linear: [ground, ground] }, tint: RUST, color: INK, lineGap: 3, padding: 4, align: "leading", spacing: 0, ...FULL };
    // ---- small: the verdict, the clock, the gate, one control and one icon ----
    if (f === "small") { const inner = W - 40, nxt = items.find(i => !i.on), toLoss = !hit && (open || !nxt);
      const undoable = g.hist.length > 0;
      const pLabel = hit && undoable ? "Undo" : toLoss ? "+$25" : nxt ? (nxt.id === "wake" ? (woken ? "Cancel" : "I'm up") : nxt.short) : "Undo";
      const pAct = hit && undoable ? "undo" : toLoss ? "loss" : nxt ? nxt.act : "undo";
      const pArgs = hit && undoable ? {} : toLoss ? { by: 25 } : nxt ? argsOf(nxt) : {};
      const iconBox = { font: 17, color: dim, width: 32, height: 32, border: { color: { color: INK, opacity: 0.25 }, width: 1 }, cornerRadius: 10 };
      const side = undoable && !(hit && undoable)
        ? Button({ action: "undo", args: {} }, Icon("arrow-bend-up-left", { label: "Undo last loss", ...iconBox }))
        : Button({ action: nxt ? nxt.act : "undo", args: nxt ? argsOf(nxt) : {}, hidden: !nxt || !toLoss }, Icon("check-circle", { label: nxt ? "Tick " + nxt.name : "Undo last loss", ...iconBox }));
      return VStack({ ...root, padding: { horizontal: 4, top: 4 } },
        serif(shortV, 17, { ...LEFT, minScale: 0.8 }),
        hit || !s ? mono(nextOne ? at530(nextOne.day) : "No session", 20, { ...LEFT, minScale: 0.6 }) : live(open ? s.close : s.open, 28, inner, "leading", 0.6),
        Spacer({ minLength: 4 }),
        gate(inner, 16),
        HStack({ spacing: 8, maxWidth: "infinity", padding: { top: 8 } },
          Button({ action: pAct, args: pArgs }, t(pLabel, 15, "semibold", { color: hit ? RUST : INK, height: 36, maxWidth: "infinity", frameAlign: "center", background: hit ? INK : RUST, cornerRadius: 12 })),
          side)); }
    // ---- medium: head with the stop, the gate with the clock, the three gates, the loss controls ----
    if (f === "medium") { const text = { horizontal: 4 }, bar = W - 40 - 164;
      return VStack({ ...root, spacing: 0 },
        HStack({ spacing: 8, maxWidth: "infinity", padding: text }, serif(shortV, 20, { ...LEFT, minScale: 0.8 }), aChip,
          t(tight, 13, "regular", { design: "monospaced", color: dim, fixedSize: true, privacy: true })),
        HStack({ spacing: 8, maxWidth: "infinity", padding: { top: 6 } }, gate(bar, 16),
          hit || !s ? mono(nextOne ? at530(nextOne.day) : "No session", 17, { width: 156, textAlign: "trailing" }) : live(open ? s.close : s.open, 17, 156, "trailing")),
        HStack({ spacing: 8, maxWidth: "infinity", padding: { top: 8 } }, items.map(it => Button({ action: it.act, args: argsOf(it) },
          HStack({ spacing: 6, maxWidth: "infinity", frameAlign: "leading", height: 32 }, mark(it, 17), t(it.short, 13, "semibold", { color: it.on ? INK : dim }))))),
        lossRow({ padding: { top: 8 } })); }
    // ---- large and extra large ----
    const ROW = 44, inner = W - 40;
    const head = VStack({ align: "leading", spacing: 0, padding: { horizontal: 4 }, maxWidth: "infinity" },
      HStack({ spacing: 8, maxWidth: "infinity" }, serif(verdict, 28, { ...LEFT, minScale: 0.85 }), aChip),
      Spacer({ minLength: 4 }),
      HStack({ spacing: 8, maxWidth: "infinity" }, label(kicker, 15), Spacer({ minLength: 0 }), nextOne && !hit ? label(at530(nextOne.day), 15) : null),
      hit || !s ? mono(nextOne ? at530(nextOne.day) : "No session", 28, { ...LEFT, minScale: 0.8 }) : live(open ? s.close : s.open, 34, inner - 40),
      Spacer({ minLength: 8 }),
      HStack({ spacing: 8, maxWidth: "infinity" }, gate(inner - 130, 26),
        t(money, 15, "regular", { design: "monospaced", color: dim, maxWidth: "infinity", textAlign: "trailing", privacy: true })),
      Spacer({ minLength: 8 }));
    const row = it => Button({ action: it.act, args: argsOf(it) }, HStack({ spacing: 12, height: ROW, maxWidth: "infinity", padding: { trailing: 4 } }, mark(it, 20),
      VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" },
        t(it.name, 15, "semibold", { ...LEFT, minScale: 0.85 }),
        it.meta === "live" ? HStack({ spacing: 4, maxWidth: "infinity", frameAlign: "leading" }, label("Up in", 15), live(g.upAt + WAKE_MIN * 60000, 15, 72)) : label(it.meta, 15)),
      it.say ? t(it.say, 15, "semibold", { color: it.on ? accent : dim, fixedSize: true }) : null));
    if (!xl) return VStack({ ...root, padding: { top: 4 }, margin: { bottom: -4 } },
      VStack({ align: "leading", spacing: 0, height: H - 40 - 3 * ROW - 48, maxWidth: "infinity" }, head),
      lossRow({ padding: { bottom: 8 } }),
      List({ id: "gates", spacing: 0 }, items.map(row)));
    // extra large adds the last 4 weeks of stops and the rules themselves
    const past = daysFrom(dayOfPT(ctx.now) - 27, 28).map(d => { const p = partsOf(d); if (!tradingDay(p)) return null;
      const k = keyOf(p), v = k === keyOf(ptAt(ctx.now)) ? g.loss : (ctx.state.log || {})[k] || 0;
      return v > 0 ? Math.min(1, 0.3 + 0.7 * Math.min(v, LIMIT) / LIMIT) : 0; });
    const history = VStack({ align: "leading", spacing: 6, padding: { horizontal: 4 }, maxWidth: "infinity" },
      HStack({ maxWidth: "infinity" }, label("Last 4 weeks", 15), Spacer({ minLength: 0 }), label("Trading days only", 15)),
      Dots({ data: past, columns: 14, gap: 0.3, shape: "rounded", color: EMBER, empty: { color: INK, opacity: 0.12 }, today: 27, maxWidth: "infinity", height: 40, privacy: true }));
    const rules = VStack({ align: "leading", spacing: 12, padding: { horizontal: 4 }, maxWidth: "infinity" },
      label("Mon, Tue, Thu, Fri · " + (h24 ? "5:30–8:00" : "5:30–8:00 AM") + " PT", 15, { ...LEFT }),
      label("A+ only from " + (h24 ? "7:00" : "7:00 AM") + " · daily stop $" + LIMIT, 15, { ...LEFT }),
      label("No trading Dec 28 – Jan 2", 15, { ...LEFT }));
    return VStack({ ...root, padding: { top: 4 }, margin: { bottom: -4 } },
      VStack({ align: "leading", spacing: 0, height: H - 40 - 3 * ROW - 48 - 170, maxWidth: "infinity" }, head),
      Spacer({ minLength: 8 }), history, Spacer({ minLength: 8 }), rules, Spacer({ minLength: 8 }),
      lossRow({ padding: { bottom: 8 } }),
      List({ id: "gates", spacing: 0 }, items.map(row)));
  },
  // Lock Screen: one line with the time to the next window, or the time left in this one.
  lockScreen: {
    circular: ctx => { const g = read(ctx); return Gauge({ value: Math.min(g.loss, LIMIT), min: 0, max: LIMIT, valueLabel: String(g.loss), label: "Loss", style: "circularCapacity", privacy: true }); },
    rectangular: ctx => { const g = read(ctx), s = sessionAt(ctx.now), open = !!s && ctx.now >= s.open && ctx.now < s.close;
      const woke = !!g.upAt && ctx.now >= g.upAt + WAKE_MIN * 60000, cleared = woke && g.levels && g.rules, hit = g.loss >= LIMIT;
      const after = sessionAt(Math.max(ctx.now, s ? s.close : ctx.now) + 60000);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("SE Gate", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(hit ? "Done for today" : !open ? "Opens in" : cleared ? "Cleared · closes in" : "Not cleared · closes in", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 }),
        hit ? Text(after ? "Next " + sayDay(after.day, ctx.locale, { weekday: "short" }) + " 5:30 AM" : "No session", { font: 15, lineLimit: 1, minScale: 0.6 })
          : s ? Text({ date: open ? s.close : s.open, style: "timer", font: 15 }) : Text("No session", { font: 15, lineLimit: 1 })); },
    inline: ctx => { const g = read(ctx), s = sessionAt(ctx.now), open = !!s && ctx.now >= s.open && ctx.now < s.close;
      if (g.loss >= LIMIT) return Text("SE Gate done for today");
      if (!s) return Text("SE Gate no session");
      return HStack(Text(open ? "SE Gate closes" : "SE Gate opens"), Text({ date: open ? s.close : s.open, style: "timer" })); },
  },
  // Control Center / Lock Screen button / Action button: the one press worth having without looking.
  control: ctx => { const g = read(ctx), woke = !!g.upAt && ctx.now >= g.upAt + WAKE_MIN * 60000;
    const ready = (woke ? 1 : 0) + (g.levels ? 1 : 0) + (g.rules ? 1 : 0);
    if (!g.upAt) return { title: "I'm up", value: ready + " of 3 ready", icon: "sun", action: "wake" };
    if (!woke) return { title: "Cancel timer", value: ready + " of 3 ready", icon: "timer", action: "wake" };
    if (!g.levels) return { title: "Levels marked", value: ready + " of 3 ready", icon: "check", action: "tick", args: { id: "levels", on: true } };
    if (!g.rules) return { title: "Rules read", value: ready + " of 3 ready", icon: "book-open", action: "tick", args: { id: "rules", on: true } };
    return { title: "Log $25 loss", value: "$" + g.loss + " of 250", icon: "minus", action: "loss", args: { by: 25 }, privacy: true }; },
};
// the day turns at Pacific midnight: the checklist and the loss start again
function dayOfPT(ms) { const p = ptAt(ms); return dayAt(p.year, p.month, p.n); }
function read(ctx) { const s = ctx.state; return s.day === keyOf(ptAt(ctx.now)) ? s : { day: "", loss: 0, hist: [], levels: false, rules: false, upAt: null, log: s.log || {} }; }
function fresh(ctx) { const s = ctx.state, k = keyOf(ptAt(ctx.now));
  if (s.day !== k) Object.assign(s, { day: k, loss: 0, hist: [], levels: false, rules: false, upAt: null });
  return s; }
function keep(ctx, s) { const k = keyOf(ptAt(ctx.now)), log = { ...(s.log || {}) };
  log[k] = s.loss; s.log = Object.fromEntries(Object.entries(log).sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-40)); }
