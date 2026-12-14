const segmenter = new Intl.Segmenter('ar', {granularity:'grapheme'});
const ignored = /[\u0640\u064b-\u0652\u0670\u200c-\u200f\u061c]/gu;

function build(text, {foldAlef = true, foldMaqsura = false, digits = true} = {}, track = false) {
  if (typeof text !== 'string') throw new TypeError('Expected a string');
  let key = '';
  const spans = [];
  for (const {segment, index} of segmenter.segment(text)) {
    // Only compatibility-expand Arabic presentation forms, preserving other scripts.
    let chunk = segment.replace(/[\ufb50-\ufdff\ufe70-\ufefc]/gu, ch => ch.normalize('NFKC'))
      .normalize('NFC').replace(ignored, '').toLowerCase();
    if (foldAlef) chunk = chunk.replace(/[أإآٱ]/gu, 'ا');
    if (foldMaqsura) chunk = chunk.replace(/ى/gu, 'ي');
    if (digits) chunk = chunk.replace(/[٠-٩۰-۹]/gu, ch => String(ch.charCodeAt(0) & 15));
    for (const ch of chunk) {
      const space = /\s/u.test(ch);
      if (space && (!key || key.endsWith(' '))) continue;
      key += space ? ' ' : ch;
      if (track) {
        const span = {start:index, end:index + segment.length};
        for (let i = 0; i < ch.length; i++) spans.push(span);
      }
    }
  }
  return {key:key.trimEnd(), spans};
}

export function searchKey(text, options) {
  return build(text, options).key;
}

/** Find non-overlapping matches. Offsets are UTF-16 indices into the original text. */
export function findMatches(text, query, options) {
  const needle = searchKey(query, options);
  const {key, spans} = build(text, options, true);
  const matches = [];
  if (!needle) return matches;
  let pos = 0;
  while ((pos = key.indexOf(needle, pos)) !== -1) {
    const start = spans[pos].start;
    const end = spans[pos + needle.length - 1].end;
    if (!matches.length || start >= matches.at(-1).end) {
      matches.push({start, end, text:text.slice(start, end)});
    }
    pos += needle.length;
  }
  return matches;
}
