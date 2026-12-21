/* ══════════════════════ COLORS ══════════════════════ */
/* Couleurs en variables CSS (définies dans styles.css : :root = light, html.dark = dark).
   Le toggle dark bascule juste la classe .dark sur <html> → le navigateur recalcule
   toutes les couleurs instantanément, SANS reload ni re-render React (v4.45). */
export const C = {
  n: { 50:"var(--c-n-50)",100:"var(--c-n-100)",200:"var(--c-n-200)",300:"var(--c-n-300)",400:"var(--c-n-400)",500:"var(--c-n-500)",600:"var(--c-n-600)",700:"var(--c-n-700)",800:"var(--c-n-800)",900:"var(--c-n-900)" },
  t: { 50:"var(--c-t-50)",100:"var(--c-t-100)",200:"var(--c-t-200)",300:"var(--c-t-300)",400:"var(--c-t-400)",500:"var(--c-t-500)",600:"var(--c-t-600)",700:"var(--c-t-700)",800:"var(--c-t-800)",900:"var(--c-t-900)" },
  a: { 50:"var(--c-a-50)",100:"var(--c-a-100)",200:"var(--c-a-200)",300:"var(--c-a-300)",400:"var(--c-a-400)",500:"var(--c-a-500)",600:"var(--c-a-600)",700:"var(--c-a-700)",800:"var(--c-a-800)",900:"var(--c-a-900)" },
  r: { 100:"var(--c-r-100)",500:"var(--c-r-500)",600:"var(--c-r-600)",700:"var(--c-r-700)" },
  bg:"var(--c-bg)", bdr:"var(--c-bdr)"
};

// Fond translucide ~8% (remplace l'ancien suffixe alpha hex "15", incompatible avec var()).
export const alpha15 = (col) => `color-mix(in srgb, ${col} 8%, transparent)`;
