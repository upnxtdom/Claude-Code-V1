/* =====================================================================
   RECAP DATA — BLANK TEMPLATE
   Copy this file, fill it in, and point index.html at it:
       <script src="data/your-recap.js"></script>

   Slides render in the order you list them. Delete what you don't need,
   duplicate what you do. Every slide type available is shown below.
   ===================================================================== */
window.RECAP = {

  meta: {
    year: 2026,
    name: "Full Name",
    shortName: "DISPLAY NAME",      // top-left chrome + share card
    handle: "@handle",
    subtitle: "Role · Role · Role",
    theme: "midnight",              // midnight | sovereign | solar | terminal
    demoData: true,                 // true shows a "demo data" badge
    autoAdvanceMs: 7000,            // per-slide dwell time
    privacy: {
      hideMoney: false,             // true masks every money value as "$•••"
      showSources: false            // true prints a source line on each slide
    }
  },

  slides: [

    // ---- COVER: the opener. `title` supports \n for line breaks.
    { type: "cover", kicker: "SUBTITLE LINE", year: true,
      title: "ON\nREPLAY", say: "One italic line that sets the tone." },

    // ---- BIGSTAT: one giant animated number.
    { type: "bigstat", kicker: "EYEBROW", countTo: 1234, decimals: 0, money: false,
      label: "WHAT THE NUMBER IS", note: "Optional smaller explainer.",
      say: "The punchline.", source: "where this came from" },

    // ---- DIAL: a radial percentage.
    { type: "dial", kicker: "EYEBROW", pct: 87, centerLabel: "COMPLETION",
      title: "BIG LABEL", sub: "SMALL LABEL UNDER IT", say: "The punchline." },

    // ---- CHART: 12 bars. `signed: true` draws negatives below the axis.
    { type: "chart", kicker: "EYEBROW", title: "YOUR YEAR\nHAD A SHAPE", signed: true,
      series: [{ m: "JAN", v: 10 }, { m: "FEB", v: -5 }, { m: "MAR", v: 22 }],
      say: "What the shape means." },

    // ---- LIST: ranked rows with meters. `value` + `money:true` adds a figure.
    { type: "list", kicker: "TOP 5", rows: [
        { main: "FIRST", sub: "detail line", value: 100, money: true, pct: 100 },
        { main: "SECOND", sub: "detail line", pct: 60 }
      ], say: "The punchline." },

    // ---- CARD: the "now playing" hero card with equalizer + 3 stats.
    { type: "card", kicker: "YOUR #1", label: "NOW PLAYING · ALL YEAR", title: "THE THING",
      stats: [{ v: "44", k: "runs" }, { v: "50%", k: "win rate" }, { v: "1.9", k: "avg" }],
      say: "The punchline." },

    // ---- COMPARE: horizontal win-rate style bars. `hero: true` highlights one.
    { type: "compare", kicker: "EYEBROW", title: "A BEATS B",
      bars: [
        { label: "OPTION A", pct: 77, note: "10 of 13", hero: true },
        { label: "OPTION B", pct: 50, note: "22 of 44" }
      ], say: "The punchline." },

    // ---- GRID: 2x2 stat cells.
    { type: "grid", kicker: "EYEBROW", title: "YOU\nBUILT",
      cells: [{ v: "115", k: "LABEL" }, { v: "34", k: "LABEL" },
              { v: "150", k: "LABEL" }, { v: "14", k: "LABEL" }],
      say: "The punchline." },

    // ---- AURA: rotating gradient orb + word cloud.
    { type: "aura", kicker: "YOUR AURA", words: ["WORD", "WORD", "WORD", "WORD"],
      colors: ["#FF2E63", "#FFE400", "#00F5D4"], say: "The punchline." },

    // ---- BADGE: the archetype reveal. Fires confetti.
    { type: "badge", kicker: "YOUR ARCHETYPE", name: "THE NAME",
      rarityLine: "A REAL STAT, NOT A FAKE PERCENTILE",
      tagline: "One line that defines them.",
      traits: ["Trait one", "Trait two", "Trait three"] },

    // ---- BETS: forward-looking numbered commitments.
    { type: "bets", kicker: "EYEBROW", headline: "NEXT YEAR IS\nALREADY LOADED",
      bets: [{ k: "01", t: "TITLE", d: "Description." }],
      closer: "Final line." },

    // ---- SHARE: must be last. Share card + caption copy buttons.
    { type: "share", kicker: "SCREENSHOT THIS →",
      cards: [{ v: "62/62", k: "label" }, { v: "97", k: "label" },
              { v: "221", k: "label" }, { v: "115", k: "label" }],
      hero: { label: "ARCHETYPE", name: "THE NAME" },
      footL: "2026 ON REPLAY", footR: "YOURSITE.COM" }
  ],

  // Pre-written captions for the copy buttons on the share slide.
  captions: { ig: "", x: "", tiktok: "", li: "" }
};
