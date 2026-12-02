/**
 * Reusable Global Omni-Search engine with:
 * - Scoped prefixes: m: (missions), e: (enemies), i: (items/materia), s: (shops),
 *   t: (trophies), g: (guides/playbooks/statguides), st: (story/minigames/magicpots), d: (dmw)
 * - Shorthand normalization: "663" or "6-6-3" matches "M6-6-3"
 * - Typo tolerance (Levenshtein distance <= 1-2) and subsequence fallback
 */
const PREFIX_TYPE_MAP = {
  m: ['mission'],
  mission: ['mission'],
  e: ['enemy'],
  enemy: ['enemy'],
  i: ['item'],
  item: ['item'],
  s: ['shop'],
  shop: ['shop'],
  t: ['trophy'],
  trophy: ['trophy'],
  g: ['guide', 'playbook', 'statguide', 'status'],
  guide: ['guide', 'playbook', 'statguide', 'status'],
  st: ['story', 'minigame', 'magicpot', 'mail'],
  story: ['story', 'minigame', 'magicpot', 'mail'],
  d: ['dmw'],
  dmw: ['dmw']
};

function damerauLevenshteinBounded(a, b, maxDist = 2) {
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > maxDist) return maxDist + 1;
  if (!al) return bl;
  if (!bl) return al;
  const d = Array.from({ length: al + 1 }, () => new Array(bl + 1).fill(0));
  for (let i = 0; i <= al; i++) d[i][0] = i;
  for (let j = 0; j <= bl; j++) d[0][j] = j;
  for (let i = 1; i <= al; i++) {
    let rowMin = maxDist + 1;
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, d[i - 2][j - 2] + 1);
      }
      d[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return d[al][bl];
}

function isSubsequence(needle, hay) {
  let i = 0;
  for (let j = 0; j < hay.length && i < needle.length; j++) {
    if (needle[i] === hay[j]) i++;
  }
  return i === needle.length;
}

export class OmniSearch {
  constructor() {
    this.entities = [];
    this.scopeLabel = 'Hub';
  }

  clear(scopeLabel = 'Hub') {
    this.entities = [];
    this.scopeLabel = scopeLabel;
  }

  registerEntities(items) {
    for (const item of items) {
      const titleLower = String(item.title || '').toLowerCase();
      const idLower = String(item.id || '').toLowerCase();
      const compactId = idLower.replace(/[^a-z0-9]/g, '');
      const titleWords = titleLower.split(/[^a-z0-9]+/).filter((w) => w.length >= 2);
      this.entities.push({
        ...item,
        _titleLower: titleLower,
        _idLower: idLower,
        _compactId: compactId,
        _titleWords: titleWords,
        _haystack: `${titleLower} ${idLower} ${compactId} ${item.subtitle || ''} ${item.keywords || ''}`.toLowerCase()
      });
    }
  }

  query(term, limit = 40) {
    let raw = String(term || '').trim().toLowerCase();
    if (!raw) return [];

    let allowedTypes = null;
    const prefixMatch = raw.match(/^([a-z]+):\s*(.*)$/);
    if (prefixMatch && PREFIX_TYPE_MAP[prefixMatch[1]]) {
      allowedTypes = PREFIX_TYPE_MAP[prefixMatch[1]];
      raw = prefixMatch[2].trim();
    }

    if (!raw && allowedTypes) {
      return this.entities.filter((e) => allowedTypes.includes(e.type)).slice(0, limit);
    }

    const tokens = raw.split(/\s+/).filter(Boolean);
    const compactRaw = raw.replace(/[^a-z0-9]/g, '');
    const scored = [];

    for (const entry of this.entities) {
      if (allowedTypes && !allowedTypes.includes(entry.type)) continue;

      let exactTokenHits = 0;
      let fuzzyScoreSum = 0;
      let fuzzyTokens = 0;
      let matchedAll = true;

      for (const tok of tokens) {
        if (entry._haystack.includes(tok)) {
          exactTokenHits++;
          continue;
        }
        const tokCompact = tok.replace(/[^a-z0-9]/g, '');
        if (tokCompact.length >= 3 && entry._compactId.includes(tokCompact)) {
          exactTokenHits++;
          continue;
        }
        // Typo tolerance against title words (supports adjacent transpositions)
        let bestDist = 99;
        let sameInitial = false;
        const maxAllowed = tok.length >= 5 ? 2 : tok.length >= 4 ? 1 : 0;
        if (maxAllowed > 0) {
          for (const w of entry._titleWords) {
            let d = damerauLevenshteinBounded(tok, w, maxAllowed);
            if (d > 1 && w.length > tok.length && tok.length >= 4) {
              const pd = damerauLevenshteinBounded(tok, w.slice(0, tok.length), 1);
              if (pd < d) d = pd;
            }
            if (d < bestDist) {
              bestDist = d;
              sameInitial = w[0] === tok[0];
            }
            if (bestDist === 1 && sameInitial) break;
          }
        }
        if (bestDist <= maxAllowed) {
          fuzzyTokens++;
          fuzzyScoreSum += (bestDist === 1 ? 34 : 22) + (sameInitial ? 4 : 0);
          continue;
        }
        if (tok.length >= 4 && isSubsequence(tok, entry._titleLower)) {
          fuzzyTokens++;
          fuzzyScoreSum += 10;
          continue;
        }
        matchedAll = false;
        break;
      }

      if (!matchedAll) continue;

      let score = 10;
      if (entry._idLower === raw || entry._titleLower === raw || (compactRaw.length >= 3 && entry._compactId === `m${compactRaw}`)) {
        score = 120;
      } else if (entry._titleLower.startsWith(raw) || entry._idLower.startsWith(raw) || (compactRaw.length >= 3 && entry._compactId.includes(compactRaw))) {
        score = 88;
      } else if (entry._titleLower.includes(raw)) {
        score = 62;
      } else if (exactTokenHits === tokens.length) {
        score = 44;
      } else if (fuzzyTokens > 0) {
        score = Math.round((exactTokenHits * 40 + fuzzyScoreSum) / tokens.length);
      }

      scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
    return scored.slice(0, limit).map((s) => s.entry);
  }
}

