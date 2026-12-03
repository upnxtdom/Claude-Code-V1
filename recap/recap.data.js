/* =====================================================================
   THE RECAP — DATA FILE
   ---------------------------------------------------------------------
   This is the ONLY file you need to edit. Change the numbers, the
   engine re-renders. Set meta.demoData = false once the numbers are real
   and the "DEMO DATA" badge disappears.
   ===================================================================== */

window.RECAP = {

  meta: {
    year: 2026,
    name: "DOMINIC CALDWELL",
    shortName: "CALDWELL",
    handle: "@dummoneytrader",
    subtitle: "Trader · Builder · Operator",
    demoData: true,            // <-- flip to false when numbers are real
    autoAdvanceMs: 7000        // per-slide dwell time
  },

  /* ---------- SLIDE 2: minutes in the arena ---------- */
  arena: {
    minutes: 41820,
    unitLabel: "MINUTES IN THE ARENA",
    subline: "Charts. Builds. Reps. Screen on, excuses off.",
    days: 29,
    comparison: "That's 29 straight days awake — and you'd run it back tomorrow."
  },

  /* ---------- SLIDE 3: the shape of your year ---------- */
  months: [
    { m: "JAN", v: 0.34, note: "Rebuilding the base" },
    { m: "FEB", v: 0.41, note: "" },
    { m: "MAR", v: 0.62, note: "First real streak" },
    { m: "APR", v: 0.48, note: "" },
    { m: "MAY", v: 0.71, note: "" },
    { m: "JUN", v: 0.55, note: "" },
    { m: "JUL", v: 0.38, note: "The flat patch" },
    { m: "AUG", v: 0.66, note: "" },
    { m: "SEP", v: 0.83, note: "" },
    { m: "OCT", v: 1.00, note: "PEAK — your loudest month" },
    { m: "NOV", v: 0.88, note: "" },
    { m: "DEC", v: 0.74, note: "Closing strong" }
  ],
  monthsMeta: {
    peakLabel: "OCTOBER",
    peakLine: "October didn't just show up. October showed off."
  },

  /* ---------- SLIDE 4: top tickers (your "top artists") ---------- */
  tickers: [
    { sym: "NQ",   name: "Nasdaq Futures",  plays: 418, pct: 100 },
    { sym: "ES",   name: "S&P Futures",     plays: 236, pct: 56  },
    { sym: "SPY",  name: "SPDR S&P 500",    plays: 151, pct: 36  },
    { sym: "TSLA", name: "Tesla",           plays: 96,  pct: 23  },
    { sym: "BTC",  name: "Bitcoin",         plays: 74,  pct: 18  }
  ],
  tickersMeta: {
    headline: "YOUR TOP 5 ON REPEAT",
    kicker: "NQ ran your year like a one-artist playlist."
  },

  /* ---------- SLIDE 5: top setup (your "top song") ---------- */
  topSetup: {
    name: "9:45 SWEEP → RECLAIM",
    runs: 118,
    winRate: 64,
    avgR: 1.9,
    note: "You played this one 118 times. Muscle memory with a P&L."
  },

  /* ---------- SLIDE 6: top session (your "top genre") ---------- */
  session: {
    name: "NEW YORK OPEN",
    window: "9:30 – 11:00 ET",
    pct: 71,
    city: "You basically lived inside the 9:30 candle.",
    runnerUp: "London Open",
    runnerUpPct: 17
  },

  /* ---------- SLIDE 7: streaks ---------- */
  streaks: {
    discipline: { value: 38, label: "DAYS WITHOUT BREAKING A RULE" },
    journal:    { value: 112, label: "DAYS JOURNALED" },
    green:      { value: 9,  label: "LONGEST GREEN STREAK" },
    line: "Discipline isn't a mood. You proved it for 38 straight days."
  },

  /* ---------- SLIDE 8: the one that got away (the "skip") ---------- */
  gotAway: {
    title: "THE ONE YOU SKIPPED",
    name: "THE SETUP YOU TALKED YOURSELF OUT OF",
    count: 23,
    note: "23 A+ setups watched, not taken. Hesitation was your most expensive habit this year.",
    cost: "Fear cost more than any loss did."
  },

  /* ---------- SLIDE 9: builder stats ---------- */
  builder: {
    shipped:      { value: 4,     label: "THINGS SHIPPED" },
    revenue:      { value: 47200, label: "BUSINESS REVENUE", prefix: "$" },
    hoursBought:  { value: 310,   label: "HOURS BOUGHT BACK" },
    automations:  { value: 11,    label: "SYSTEMS AUTOMATED" },
    line: "You stopped renting your time by the hour and started building machines."
  },

  /* ---------- SLIDE 10: your aura ---------- */
  aura: {
    words: ["RELENTLESS", "SELECTIVE", "IMPATIENT", "SOVEREIGN"],
    colors: ["#FF2E63", "#FFE400", "#00F5D4"],
    line: "Hot-headed enough to move. Cold enough to wait."
  },

  /* ---------- SLIDE 11: the archetype reveal ---------- */
  archetype: {
    name: "THE NIGHT SNIPER",
    rarity: 4.2,
    tagline: "Few setups. Zero mercy. Sleeps when the market does.",
    traits: [
      "Waits for the shot nobody else has the patience for",
      "Builds in silence, ships in public",
      "Allergic to permission and middle management"
    ]
  },

  /* ---------- SLIDE 12: the percentile flex ---------- */
  percentile: {
    value: 2,
    stat: "CONSISTENCY",
    cohort: "of traders who log every single session",
    line: "Most people quit the journal in February. You didn't."
  },

  /* ---------- SLIDE 13: 2027 prophecy ---------- */
  prophecy: {
    headline: "2027 IS ALREADY LOADED",
    bets: [
      { k: "01", t: "REPLACE THE JOB",   d: "Business income > salary. Non-negotiable." },
      { k: "02", t: "ONE EDGE, MASTERED", d: "One setup. One session. 500 reps." },
      { k: "03", t: "BUY BACK THE CLOCK", d: "Every repeated task becomes a system." }
    ],
    closer: "Same operator. Fewer excuses."
  },

  /* ---------- SLIDE 14: share card + captions ---------- */
  captions: {
    ig: "My 2026 Recap 📉📈\n\n41,820 minutes in the arena.\n118 reps of one setup.\n38 days without breaking a rule.\n\nArchetype: THE NIGHT SNIPER (top 4.2%)\n\n2027 is already loaded. 🔒\n\n#traderlife #sovereign #yearinreview #recap2026",
    x: "2026 Recap:\n\n• 41,820 minutes in the arena\n• Top ticker: NQ (418 sessions)\n• Top setup: 9:45 sweep → reclaim, 118 runs, 64% win rate\n• 38 days without breaking a rule\n• Archetype: THE NIGHT SNIPER — top 4.2%\n\n2027 is already loaded.",
    tiktok: "POV: you actually logged every session this year 📓 41,820 minutes in. Top 2% consistency. THE NIGHT SNIPER. #trading #wrapped2026 #daytrading #discipline",
    li: "My 2026, by the numbers:\n\n→ 41,820 minutes of focused reps\n→ 4 products shipped\n→ 310 hours bought back through automation\n→ 38 consecutive days of flawless rule-following\n\nThe lesson: consistency isn't a personality trait, it's a system. 2027 is about replacing the job entirely."
  }
};
