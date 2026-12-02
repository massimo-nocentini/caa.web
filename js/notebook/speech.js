// Read-aloud with the Web Speech API (it-IT), with word highlighting via
// boundary events and a timer-based fallback for voices that never fire them.

// Timer fallback: estimated duration of a word = base + per-character time (at rate 1).
const FALLBACK_WORD_MS = 260;
const FALLBACK_CHAR_MS = 55;

export function createSpeech(win = globalThis) {
  const synth = win && win.speechSynthesis;
  const Utterance = win && win.SpeechSynthesisUtterance;
  const available = !!(synth && Utterance);
  let current = null; // { cancelTimers, finish }
  let voicesCache = [];

  function loadVoices() {
    if (!available) return [];
    try { voicesCache = synth.getVoices() || []; } catch { voicesCache = []; }
    return voicesCache;
  }

  /** Italian voices first; falls back to every voice if none is Italian. */
  function voices() {
    const all = voicesCache.length ? voicesCache : loadVoices();
    const it = all.filter(v => /^it([-_]|$)/i.test(v.lang || ''));
    return it.length ? it : all;
  }

  function onVoicesChanged(fn) {
    if (!available) return;
    try { synth.addEventListener('voiceschanged', () => { loadVoices(); fn(voices()); }); } catch { /* old API */ }
  }

  function pickVoice(voiceURI) {
    const list = voices();
    return list.find(v => v.voiceURI === voiceURI) ||
      list.find(v => /^it[-_]IT/i.test(v.lang) && v.localService) ||
      list.find(v => /^it/i.test(v.lang)) || null;
  }

  function stop() {
    // Finish the session here (highlight off, onEnd) instead of relying on the engine
    // to fire end/error after cancel(): some engines skip or delay it. finish() is
    // idempotent, so a late end/error event is harmless.
    if (current) { const session = current; current = null; session.finish(); }
    if (available) { try { synth.cancel(); } catch { /* ignore */ } }
  }

  /**
   * Speak `text`. `words` = [{start, end}] char ranges used for the timer fallback.
   * onWord(index|-1) is called with the index into `words` being spoken.
   */
  function speak(text, { rate = 0.9, voiceURI = '', words = [], onWord = () => {}, onEnd = () => {} } = {}) {
    stop();
    if (!available || !String(text).trim()) { onEnd(); return false; }
    const u = new Utterance(text);
    u.lang = 'it-IT';
    u.rate = rate;
    const v = pickVoice(voiceURI);
    if (v) u.voice = v;

    let gotBoundary = false, timers = [], done = false;
    const cancelTimers = () => { timers.forEach(t => clearTimeout(t)); timers = []; };
    const finish = () => {
      if (done) return;
      done = true; cancelTimers(); onWord(-1);
      if (current === session) current = null;
      onEnd();
    };
    const session = { cancelTimers, finish };
    current = session;
    const wordAt = ci => words.findIndex(w => ci >= w.start && ci < w.end);

    u.onboundary = e => {
      if (e.name && e.name !== 'word') return;
      if (!gotBoundary) { gotBoundary = true; cancelTimers(); }
      const i = wordAt(e.charIndex);
      if (i >= 0) onWord(i);
    };
    u.onstart = () => {
      // Fallback: estimate word timings from their length; the first real
      // boundary event cancels these timers.
      if (gotBoundary) return;
      let t = 0;
      words.forEach((w, i) => {
        timers.push(setTimeout(() => { if (!gotBoundary && !done) onWord(i); }, t));
        t += (FALLBACK_WORD_MS + FALLBACK_CHAR_MS * (w.end - w.start)) / rate;
      });
    };
    u.onend = finish;
    u.onerror = finish;
    try { synth.speak(u); } catch { finish(); return false; }
    return true;
  }

  if (available) loadVoices();
  return { available, voices, onVoicesChanged, speak, stop, get speaking() { return !!current; } };
}
