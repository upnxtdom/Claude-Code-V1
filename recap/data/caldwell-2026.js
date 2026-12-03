/* =====================================================================
   RECAP DATA — Dominic Caldwell, 2026
   Every number below was pulled from live sources on 2026-12-03:
     [SE]    SovereignEdge production Supabase (adzoroybozyfphkoitsd)
     [STATS] Notion "Statistics 2026" trade log
     [VAULT] Notion "Sir Caldwell App Vault"
     [BRIEF] Notion "SovereignEdge Master Handover Brief v2"
   `source` on each slide records where it came from. Keep it honest.
   ===================================================================== */
window.RECAP = {

  meta: {
    year: 2026,
    name: "Dominic Caldwell",
    shortName: "SIR CALDWELL",
    handle: "@dumbmoneytrader",
    subtitle: "Trader · Builder · Operator",
    theme: "sovereign",          // midnight | sovereign | solar | terminal
    demoData: false,             // every number here is real
    autoAdvanceMs: 7200,
    privacy: { hideMoney: false, showSources: true }
  },

  slides: [

    { type: "cover",
      kicker: "TRADER · BUILDER · OPERATOR",
      year: true,
      title: "ON\nREPLAY",
      say: "You didn't just trade this year. You built the thing that made you behave." },

    { type: "dial",
      kicker: "THE GATE",
      pct: 100,
      centerLabel: "PASS RATE",
      title: "62 FOR 62",
      sub: "SESSIONS · GATES PASSED",
      say: "You built a bouncer for your own worst instincts — and it never let you in drunk.",
      source: "[SE] sessions · 62 rows, all gate_passed" },

    { type: "bigstat",
      kicker: "THE NUMBER NOBODY POSTS",
      countTo: 97,
      label: "SETUPS YOU PASSED ON",
      note: "Unqualified setups seen, logged, and left alone. Not taken. Not forced.",
      say: "Everyone counts the trades they took. This is the number that actually made the year.",
      source: "[SE] sessions.unqualified_setups_seen" },

    { type: "chart",
      kicker: "TWELVE ROUNDS",
      title: "YOUR YEAR\nHAD A SHAPE",
      signed: true,
      money: true,
      series: [
        { m: "JAN", v: 209.16 }, { m: "FEB", v: 0 }, { m: "MAR", v: 188.96 },
        { m: "APR", v: 1709.62 }, { m: "MAY", v: 1264.60 }, { m: "JUN", v: 768.76 },
        { m: "JUL", v: -96.10 }, { m: "AUG", v: 938.20 }, { m: "SEP", v: -1190.26 },
        { m: "OCT", v: 240.14 }, { m: "NOV", v: 75.06 }, { m: "DEC", v: 0 }
      ],
      say: "April, May and June: 5 trades each, all green. September: 8 trades, your worst month. Fewer trades made more money.",
      source: "[STATS] 59 trades, Jan 5 – Nov 18" },

    { type: "list",
      kicker: "WHAT YOU ACTUALLY TRADED",
      rows: [
        { main: "$MNQ", sub: "Micro Nasdaq · 29 trades", value: 2909.04, money: true, pct: 100 },
        { main: "$MGC", sub: "Micro Gold · 27 trades", value: 1020.32, money: true, pct: 93 },
        { main: "$MES", sub: "Micro S&P · 3 trades", value: 178.78, money: true, pct: 10 }
      ],
      say: "Your NQ shorts made $3,641. Your NQ longs lost $732 across 18 tries. The tape has been telling you which side you're on.",
      source: "[STATS] by Market × Buy/Sell" },

    { type: "card",
      kicker: "YOUR #1 MOST-PLAYED",
      label: "ON REPEAT · ALL YEAR",
      title: "13 EMA BO",
      stats: [
        { v: "44", k: "runs" },
        { v: "50%", k: "win rate" },
        { v: "1,395", k: "p&l", money: true, prefix: "$" }
      ],
      say: "Forty-four reps of one breakout. That's not gambling. That's a craft.",
      source: "[SE] trades.setup_type" },

    { type: "compare",
      kicker: "THE RECEIPT",
      title: "CONFLUENCE\nPAYS",
      bars: [
        { label: "LIQUIDITY + DEMAND", pct: 77, note: "10 wins / 13", hero: true },
        { label: "13 EMA BO + SUPPLY", pct: 63, note: "5 wins / 8" },
        { label: "13 EMA BO (NAKED)", pct: 50, note: "22 wins / 44" },
        { label: "ALL TRADES", pct: 55, note: "119 wins / 216 decided" }
      ],
      say: "Liquidity + Demand is your highest win rate with real volume behind it. Your best edge is already in your own data.",
      source: "[SE] trades, win rate by setup_type" },

    { type: "bigstat",
      kicker: "THE ARC",
      countTo: 7.27,
      decimals: 2,
      label: "AVERAGE SESSION SCORE",
      note: "Measured across 62 gated sessions. Your logged lifetime average before the gate existed was 5.6 over 800+ sessions.",
      say: "You didn't get more talented. You got harder to negotiate with.",
      source: "[SE] sessions.session_score · [BRIEF] pre-gate baseline" },

    { type: "grid",
      kicker: "AND THE HONEST PART",
      title: "THE\nLEAKS",
      cells: [
        { v: "5", k: "SESSIONS YOU REVENGE TRADED" },
        { v: "4", k: "SESSIONS YOU MOVED A STOP" },
        { v: "3", k: "RULE BREAKS IN 221 TRADES" },
        { v: "97", k: "LOSSES TAKEN LIKE AN ADULT" }
      ],
      say: "Nine bad sessions out of sixty-two. Three rule breaks out of two hundred and twenty-one. That's not a discipline problem anymore.",
      source: "[SE] sessions.revenge_traded, moved_stops, trades.rule_broken" },

    { type: "grid",
      kicker: "WHILE EVERYONE ELSE SCROLLED",
      title: "YOU\nBUILT",
      cells: [
        { v: "115", k: "THINGS BUILT" },
        { v: "34", k: "SHIPPED LIVE" },
        { v: "150", k: "AI BRIEFS GENERATED" },
        { v: "14", k: "WEEKLY REPORTS SHIPPED" }
      ],
      say: "SovereignEdge went live April 1. Stripe live, gate live, AI live. You shipped a product while holding a full trading routine.",
      source: "[VAULT] 115 rows · [SE] daily_briefs, weekly_reports" },

    { type: "list",
      kicker: "PEOPLE FOUND IT",
      rows: [
        { main: "12", sub: "accounts created on SovereignEdge", pct: 100 },
        { main: "9", sub: "on the free tier", pct: 75 },
        { main: "3", sub: "on a paid-tier plan", pct: 25 }
      ],
      say: "Twelve strangers trusted a product you built in your spare hours. Gate 1 is cleared. Gate 3 is ten paying users away.",
      source: "[SE] profiles.plan" },

    { type: "aura",
      kicker: "YOUR 2026 AURA",
      words: ["SELECTIVE", "SYSTEMATIC", "RELENTLESS", "UNBOUGHT"],
      say: "Patient enough to pass on 97. Stubborn enough to ship anyway." },

    { type: "badge",
      kicker: "YOUR OPERATOR ARCHETYPE",
      name: "THE GATEKEEPER",
      rarityLine: "62 GATES · 62 PASSES · 0 SKIPS",
      tagline: "Built the rules. Then actually obeyed them.",
      traits: [
        "Passed on 97 setups that didn't qualify",
        "Trades one 2h15m window, four days a week, and nothing else",
        "Built the enforcement layer, then submitted to it",
        "Allergic to permission, middle management, and round numbers"
      ] },

    { type: "bets",
      kicker: "NO RESOLUTIONS. ORDERS.",
      headline: "2027 IS\nALREADY LOADED",
      bets: [
        { k: "01", t: "GATE 3", d: "10 paying users. The founding cohort opens for real." },
        { k: "02", t: "ONE EDGE, 500 REPS", d: "Liquidity + Demand is your 77% setup. Stop diluting it." },
        { k: "03", t: "GATE 6", d: "300 users. ~$15K MRR. The job is replaced." }
      ],
      closer: "The gate is built. Now walk through it." },

    { type: "share",
      kicker: "SCREENSHOT THIS →",
      cards: [
        { v: "62/62", k: "gates passed" },
        { v: "97", k: "setups passed on" },
        { v: "221", k: "trades logged" },
        { v: "115", k: "things built" }
      ],
      hero: { label: "OPERATOR ARCHETYPE", name: "THE GATEKEEPER" },
      footL: "2026 ON REPLAY",
      footR: "SOVEREIGNEDGE.APP" }
  ],

  captions: {
    ig: "My 2026 Recap 🔒\n\n62 sessions. 62 gate passes. 100%.\n97 setups I saw and didn't take.\n221 trades logged. 3 rule breaks.\n115 things built, 34 shipped live.\n\nArchetype: THE GATEKEEPER\n\nI stopped trying to be talented and started being hard to negotiate with.\n\n2027 is already loaded.\n\n#trading #discipline #futures #buildinpublic #yearinreview",
    x: "2026, by the receipts:\n\n• 62 sessions, 62 pre-session gates passed — 100%\n• 97 unqualified setups passed on\n• 221 trades logged, 3 rule breaks\n• Best setup: Liquidity + Demand, 10 wins in 13\n• Shipped SovereignEdge April 1\n\nI didn't get more talented. I got harder to negotiate with.",
    tiktok: "POV: you built an app that locks you out of your own trading account if you haven't done your prep 🔒 62/62 gates passed. 97 setups I walked away from. #trading #daytrading #discipline #futures #buildinpublic",
    li: "My 2026, measured rather than remembered:\n\n→ 62 trading sessions, 100% pre-session gate compliance\n→ 97 unqualified setups identified and declined\n→ 221 trades logged, 3 logged rule breaks\n→ Average session discipline score 7.27, up from a 5.6 lifetime baseline\n→ Shipped SovereignEdge to production on April 1\n\nThe lesson: discipline isn't willpower, it's architecture. I stopped relying on intent and built a system that enforces the rules for me.\n\n2027: replace the income."
  }
};
