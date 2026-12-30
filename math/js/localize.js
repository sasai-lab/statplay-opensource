// English is selected upstream. Keep all other widget labels, including
// canvas text, beside the calculation that uses them.
export function localize(ja, hans, hant) {
  const tag = typeof document !== 'undefined' && document.documentElement.lang;
  if (tag === 'zh-Hant') return hant;
  if (tag === 'zh-Hans') return hans;
  return ja;
}
