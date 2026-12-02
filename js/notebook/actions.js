// Cell actions triggered from the popover / picker: they rewrite the sentence
// text when grammar allows it (so it stays correct Italian) and otherwise
// store a per-token override (see the notebook model in docs/ARCHITECTURE.md).
import { buildCells, tokenKeys, rewriteNumber, rewriteTense, rewriteNegation } from './cells.js';

const tenseNorm = t => (t === 'past' || t === 'fut' ? t : 'pres');

/** Feature value given by the analysis (ignoring overrides). */
function natural(cell, key) {
  const m = cell.match || (cell.matches && cell.matches[0]);
  return m && m.features ? m.features[key] : undefined;
}

/**
 * Move every override to the token it belongs to after a rewrite. Token keys count
 * occurrences, so a rewrite that changes other words can shift them: each old token is
 * followed through the replacements by offset. Overrides of replaced words are dropped
 * (the edited word's override is decided by the caller), keys of no token are kept.
 */
export function rekeyOverrides(oldTokens, newTokens, reps, overrides, skipKey) {
  const oldKeys = tokenKeys(oldTokens), newKeys = tokenKeys(newTokens);
  const byStart = new Map(newTokens.map((t, i) => [t.start, newKeys[i]]));
  const out = {};
  const seen = new Set(oldKeys);
  for (const [k, v] of Object.entries(overrides || {})) if (!seen.has(k) && k !== skipKey && !newKeys.includes(k)) out[k] = v;
  oldTokens.forEach((t, i) => {
    const key = oldKeys[i];
    if (!key || key === skipKey || !overrides[key]) return;
    if (reps.some(r => r.start < t.end && r.end > t.start)) return;
    let shift = 0;
    for (const r of reps) if (r.end <= t.start) shift += r.text.length - (r.end - r.start);
    const nk = byStart.get(t.start + shift);
    if (nk) out[nk] = overrides[key];
  });
  return out;
}

export function createCellActions(ctx) {
  const { store } = ctx;
  const analysisCells = text => buildCells(text, { lexicon: ctx.lexicon, byId: ctx.byId, overrides: {}, showFunctionWords: true });
  const tokensOf = text => { try { return ctx.lexicon.analyze(text) || []; } catch { return []; } };
  const sentence = sid => store.sentence(ctx.pageId(), sid);

  /**
   * Apply a rewrite result (or none) and the override decided by `decide(oldOverride, targetCell)`.
   * Returns the token key the edited word has now (so the popover can follow it).
   */
  function commit(sid, cell, res, decide) {
    const s = sentence(sid);
    if (!s) return null;
    const old = { ...(s.overrides[cell.key] || {}) };
    if (res) {
      const fresh = analysisCells(res.text);
      const target = fresh.find(c => c.key && c.start === res.start) ||
        fresh.find(c => c.key && c.start <= res.start && res.start < c.end) || null;
      let overrides;
      if (Array.isArray(res.reps)) overrides = rekeyOverrides(tokensOf(s.text), tokensOf(res.text), res.reps, s.overrides, cell.key);
      else { overrides = { ...s.overrides }; delete overrides[cell.key]; }
      const o = decide(old, target);
      if (target && o && Object.keys(o).length) overrides[target.key] = o;
      store.replaceSentence(ctx.pageId(), sid, res.text, overrides);
      ctx.afterSentenceChange(sid, { textChanged: true });
      return target ? target.key : null;
    }
    const o = decide(old, null);
    store.setOverride(ctx.pageId(), sid, cell.key, o && Object.keys(o).length ? o : null);
    ctx.afterSentenceChange(sid, { textChanged: false });
    return cell.key;
  }

  function togglePlural(sid, cell) {
    const s = sentence(sid);
    if (!s || !cell.entry) return cell.key;
    const want = cell.features.number === 'pl' ? 'sg' : 'pl';
    const res = cell.rewritable && !(cell.override && cell.override.number)
      ? rewriteNumber(s.text, tokensOf(s.text), cell.index, cell.entry, want, { lexicon: ctx.lexicon, byId: ctx.byId })
      : null;
    return commit(sid, cell, res, (old, target) => {
      const o = { ...old };
      delete o.number;
      const nat = target ? target.features.number : natural(cell, 'number');
      if ((nat || 'sg') !== want) o.number = want;
      return o;
    });
  }

  function setTense(sid, cell, tense) {
    const s = sentence(sid);
    if (!s || !cell.entry) return cell.key;
    const res = cell.rewritable && !(cell.override && cell.override.tense)
      ? rewriteTense(s.text, tokensOf(s.text), cell.index, cell.entry, tense, { lexicon: ctx.lexicon, byId: ctx.byId })
      : null;
    return commit(sid, cell, res, (old, target) => {
      const o = { ...old };
      delete o.tense;
      const nat = target ? target.features.tense : natural(cell, 'tense');
      if (tenseNorm(nat) !== tenseNorm(tense)) o.tense = tense;
      return o;
    });
  }

  function toggleNegation(sid, cell) {
    const s = sentence(sid);
    if (!s) return cell.key;
    const want = !cell.features.negated;
    const canRewrite = cell.rewritable && cell.entry.pos === 'verb' &&
      !(cell.override && typeof cell.override.negated === 'boolean');
    const res = canRewrite ? rewriteNegation(s.text, tokensOf(s.text), cell.index, want) : null;
    return commit(sid, cell, res, (old, target) => {
      const o = { ...old };
      delete o.negated;
      const nat = !!(target ? target.features.negated : natural(cell, 'negated'));
      if (nat !== want) o.negated = want;
      return o;
    });
  }

  function toggleTextOnly(sid, cell) {
    return commit(sid, cell, null, old => {
      const o = { ...old };
      if (cell.textOnly) {
        delete o.entryId;
        // Function words are text-only by default: force their symbol explicitly.
        const first = cell.matches && cell.matches[0];
        if (cell.functionWord && first) o.entryId = first.entryId;
      } else o.entryId = null;
      return o;
    });
  }

  function chooseEntry(sid, cell, entryId) {
    return commit(sid, cell, null, old => {
      const o = { ...old };
      const first = cell.matches && cell.matches[0];
      if (first && first.entryId === entryId && !cell.functionWord) delete o.entryId;
      else o.entryId = entryId;
      return o;
    });
  }

  function reset(sid, cell) {
    return commit(sid, cell, null, () => null);
  }

  return { togglePlural, setTense, toggleNegation, toggleTextOnly, chooseEntry, reset };
}
