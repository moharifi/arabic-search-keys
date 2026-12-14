# Arabic Search Keys

ابحث عن «احمد» داخل «أَحْمَدُ» واحصل على النص الأصلي مع التشكيل لتظليله في الواجهة. تدعم المكتبة الأرقام العربية والفارسية، وتترك التاء المربوطة والهاء حرفين مختلفين. استخدم المفتاح للبحث فقط، واحتفظ بالنص الأصلي للعرض.

Build search keys for Arabic labels, then map substring matches back to the **original string** for highlighting. No dependencies. Requires a modern JavaScript runtime with Intl.Segmenter, such as Node.js 20+ with full ICU.

## Quick start · تجربة

```sh
git clone https://github.com/moharifi/arabic-search-keys.git
cd arabic-search-keys
node --test
```

```js
import { searchKey, findMatches } from './index.js';

searchKey('  أَحْـمَدُ  ١٢  '); // 'احمد 12'
const label = '🌙 أَحْمَدُ';
const [hit] = findMatches(label, 'احمد');
label.slice(hit.start, hit.end); // 'أَحْمَدُ'
```

Both functions accept the same options as their last parameter.

| Option | Default | Behavior when enabled |
| --- | --- | --- |
| foldAlef | true | أ إ آ ٱ → ا |
| foldMaqsura | false | ى → ي |
| digits | true | ١٢ and ۱۲ → 12 |

The key lowercases text, collapses whitespace, strips common Arabic vowel marks, tatweel and selected invisible direction and join marks, and expands Arabic presentation forms. It preserves punctuation. For a catalog, cache one key per item and use `findMatches` only on the labels you display.

Matches are literal and non-overlapping. Offsets use JavaScript UTF-16 indexing with an exclusive end. A match inside a ligature highlights the full grapheme. An empty normalized query returns an empty list.

This is a lossy search aid. Keep original strings for display and identity. No stemming, transliteration or spelling correction. The rules are tuned for Arabic and may merge distinctions important to other languages.

Contributions in Arabic or English are welcome. Please include a minimal example with the expected original slice and a regression test. [MIT](LICENSE).
