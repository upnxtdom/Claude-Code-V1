// ── Theme engine ──────────────────────────────────────────────────────────
// Every template is stored as blocks, not frozen HTML. Change the theme and
// all 40+ templates restyle at once. That is the whole trick.

export type Theme = {
  id: string;
  name: string;
  brand: string;        // primary / buttons
  onBrand: string;      // text on brand
  ink: string;          // body text
  heading: string;      // heading text
  muted: string;        // secondary text
  bg: string;           // outer canvas
  panel: string;        // email card
  soft: string;         // tint blocks
  line: string;         // borders
  font: string;         // body stack
  headFont: string;     // heading stack
  radius: number;       // card radius
  btnRadius: number;
  width: number;        // content width px
  headWeight: number;
  tracking: string;
};

export const FONT_STACKS: Record<string, string> = {
  System: `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`,
  Georgia: `Georgia,'Times New Roman',Times,serif`,
  Helvetica: `Helvetica,Arial,sans-serif`,
  Verdana: `Verdana,Geneva,sans-serif`,
  Tahoma: `Tahoma,Verdana,Segoe,sans-serif`,
  Garamond: `Garamond,Baskerville,'Baskerville Old Face',serif`,
  Courier: `'Courier New',Courier,monospace`,
  Trebuchet: `'Trebuchet MS',Tahoma,sans-serif`,
};

export const DEFAULT_THEME: Theme = {
  id: 'ember', name: 'Ember',
  brand: '#ea580c', onBrand: '#ffffff',
  ink: '#1e293b', heading: '#0f172a', muted: '#64748b',
  bg: '#f1f5f9', panel: '#ffffff', soft: '#f8fafc', line: '#e2e8f0',
  font: FONT_STACKS.System, headFont: FONT_STACKS.System,
  radius: 14, btnRadius: 9, width: 600, headWeight: 700, tracking: '-0.02em',
};

export const THEME_PRESETS: Theme[] = [
  DEFAULT_THEME,
  { ...DEFAULT_THEME, id: 'ink', name: 'Ink', brand: '#0f172a', onBrand: '#ffffff', bg: '#eef1f5', radius: 4, btnRadius: 4, tracking: '-0.01em' },
  { ...DEFAULT_THEME, id: 'forest', name: 'Forest', brand: '#047857', onBrand: '#ffffff', bg: '#f0f5f2', soft: '#ecfdf5', heading: '#052e26', ink: '#1f3b34' },
  { ...DEFAULT_THEME, id: 'royal', name: 'Royal', brand: '#4338ca', onBrand: '#ffffff', bg: '#f1f1fb', soft: '#eef2ff', heading: '#1e1b4b' },
  { ...DEFAULT_THEME, id: 'crimson', name: 'Crimson', brand: '#be123c', onBrand: '#ffffff', bg: '#fdf2f4', soft: '#fff1f2', heading: '#4c0519' },
  { ...DEFAULT_THEME, id: 'steel', name: 'Steel', brand: '#0369a1', onBrand: '#ffffff', bg: '#eef4f8', soft: '#f0f9ff', heading: '#0c2d48' },
  { ...DEFAULT_THEME, id: 'sand', name: 'Sand', brand: '#92400e', onBrand: '#ffffff', bg: '#faf6f0', panel: '#fffdf9', soft: '#fef6e7', heading: '#451a03', font: FONT_STACKS.Georgia, headFont: FONT_STACKS.Georgia },
  { ...DEFAULT_THEME, id: 'press', name: 'Press', brand: '#111827', onBrand: '#ffffff', bg: '#ffffff', panel: '#ffffff', soft: '#f9fafb', line: '#111827', radius: 0, btnRadius: 0, font: FONT_STACKS.Georgia, headFont: FONT_STACKS.Helvetica, tracking: '-0.03em' },
  { ...DEFAULT_THEME, id: 'midnight', name: 'Midnight', brand: '#f59e0b', onBrand: '#1c1206', ink: '#cbd5e1', heading: '#f8fafc', muted: '#94a3b8', bg: '#0b1220', panel: '#111a2b', soft: '#182338', line: '#243049' },
  { ...DEFAULT_THEME, id: 'slate-pro', name: 'Slate Pro', brand: '#475569', onBrand: '#ffffff', bg: '#f8fafc', soft: '#f1f5f9', heading: '#0f172a', radius: 8, btnRadius: 6 },
  { ...DEFAULT_THEME, id: 'violet', name: 'Violet', brand: '#7c3aed', onBrand: '#ffffff', bg: '#f5f3ff', soft: '#faf5ff', heading: '#2e1065' },
  { ...DEFAULT_THEME, id: 'teal', name: 'Teal', brand: '#0d9488', onBrand: '#ffffff', bg: '#effbf9', soft: '#f0fdfa', heading: '#042f2e' },
];
