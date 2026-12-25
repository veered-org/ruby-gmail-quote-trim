// Settings page: every change is saved at once, on this computer only, and applies to open Gmail tabs.
const DEFAULTS = { trim: true, keep: 4, forwards: true };
const $ = id => document.getElementById(id);
const boxes = Object.keys(DEFAULTS).filter(k => $(k));
const shade = () => { const on = $('trim').checked; $('more').className = on ? '' : 'off'; $('keep').disabled = $('forwards').disabled = !on; };
let clear;
function save(k, v) {
  chrome.storage.local.set({ [k]: v }, () => {
    $('saved').textContent = chrome.runtime.lastError ? 'Could not save.' : 'Saved';
    clearTimeout(clear); clear = setTimeout(() => { $('saved').textContent = ''; }, 1500);
  });
}
chrome.storage.local.get(DEFAULTS, s => {
  for (const k of boxes) {
    const e = $(k), num = e.type === 'number';
    if (num) e.value = s[k]; else e.checked = s[k];
    e.addEventListener(num ? 'input' : 'change', () => {
      if (!num) { shade(); return save(k, e.checked); }
      const n = Number(e.value);
      if (e.value !== '' && Number.isInteger(n) && n >= 0 && n <= 50) save(k, n);
      else $('saved').textContent = 'Use a whole number from 0 to 50.';
    });
    if (num) e.addEventListener('blur', () => chrome.storage.local.get(DEFAULTS, now => { e.value = now[k]; $('saved').textContent = ''; }));
  }
  shade();
});
