// Tiny DOM helpers shared by the UI modules (no framework).

/**
 * Element factory bound to a document: h('button', {class: 'x', onclick}, 'text', child).
 * Attributes: `class`, `text`, `html` (trusted markup only), `on<event>` handlers,
 * `dataset` object, booleans (true → empty attribute, false/null → omitted).
 */
export function makeH(doc) {
  return function h(tag, attrs = {}, ...children) {
    const el = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.append(typeof c === 'string' || typeof c === 'number' ? doc.createTextNode(String(c)) : c);
    }
    return el;
  };
}

export function debounce(fn, ms) {
  let t = null;
  const d = (...args) => { clearTimeout(t); t = setTimeout(() => { t = null; fn(...args); }, ms); };
  d.flush = (...args) => { if (t) { clearTimeout(t); t = null; fn(...args); } };
  d.cancel = () => { clearTimeout(t); t = null; };
  return d;
}

/** Offer text as a file download. */
export function downloadText(doc, filename, text, type = 'application/json') {
  const win = doc.defaultView;
  const blob = new win.Blob([text], { type });
  const url = win.URL.createObjectURL(blob);
  const a = doc.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  doc.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => win.URL.revokeObjectURL(url), 4000);
}

/** Read a File as text (Promise). */
export function readFileText(file) {
  if (file && typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsText(file);
  });
}

/** Show a <dialog> modally (with a fallback for engines without showModal). */
export function openDialog(dlg) {
  if (typeof dlg.showModal === 'function') { try { dlg.showModal(); return; } catch { /* not connected */ } }
  dlg.setAttribute('open', '');
}

export function closeDialog(dlg, value = '') {
  if (typeof dlg.close === 'function') { try { dlg.close(value); return; } catch { /* ignore */ } }
  dlg.removeAttribute('open');
  dlg.dispatchEvent(new dlg.ownerDocument.defaultView.Event('close'));
}

export function prefersReducedMotion(win) {
  try { return !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; }
}

/** Set the caret of an input without throwing on engines that refuse it. */
export function setCaret(input, pos) {
  try { input.setSelectionRange(pos, pos); } catch { /* ignore */ }
}

/**
 * Message banner of boards and the pain scale: the phrase the child chose, in large
 * text, so the communication partner can read it. A polite live region, so screen
 * readers announce it too. Shows `hint` while nothing is chosen.
 */
export function messageBanner(h, hint, text = '') {
  const el = h('p', { class: 'say-banner', 'aria-live': 'polite', 'aria-atomic': 'true', dataset: { hint } });
  showMessage(el, text);
  return el;
}

/** Put `text` in a banner made by messageBanner() (empty → back to its hint). */
export function showMessage(el, text) {
  if (!el) return;
  el.classList.toggle('is-empty', !text);
  el.textContent = text || el.dataset.hint || '';
}

/** Mark `chosen` among the `selector` elements of `root` (class is-chosen + aria-current); null clears. */
export function markChosen(root, selector, chosen) {
  for (const el of root.querySelectorAll(selector)) {
    const on = el === chosen;
    el.classList.toggle('is-chosen', on);
    if (on) el.setAttribute('aria-current', 'true');
    else el.removeAttribute('aria-current');
  }
}
