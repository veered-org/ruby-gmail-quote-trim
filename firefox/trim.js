// Ruby (Gmail Quote Trim): when you reply, keep only the last few quoted emails. The number is on the settings page.
(() => {
  const settings = { trim: true, keep: 4, forwards: true };   // on/off, quoted emails kept, forwards keep the full history
  const NOTE = '[Earlier messages omitted]';

  const EDITOR = 'div[contenteditable="true"][role="textbox"]';
  const TRIM_BTN = '.ajR, [aria-label="Show trimmed content"]';
  const HEADER_START = /^(From|De|Von|Van|Da|Från|Fra)\s*:/i;
  const HEADER_NEXT = /(^|\s)(Sent|Date|Envoyé|Gesendet|Verzonden|Data|Inviato|Skickat|Sendt)\s*:/i;
  const ORIGINAL = /^-{2,}\s*(Original Message|Forwarded message)/i;

  // The compose box's own "..." button (message bodies have their own; skip those).
  function trimButtonFor(ed) {
    let p = ed.parentElement;
    for (let i = 0; p && i < 12; i++, p = p.parentElement) {
      const b = [...p.querySelectorAll(TRIM_BTN)].find(x => !x.closest('.a3s'));
      if (b) return b;
      if (p.matches('[role=dialog], [role=main], body')) break;
    }
    return null;
  }

  function click(el) {
    for (const t of ['mousedown', 'mouseup', 'click'])
      el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window }));
  }

  // Start of the quoted message that a blockquote holds ("On ..., X wrote:" line included).
  function blockquoteStart(bq) {
    let s = bq;
    const prev = bq.previousElementSibling;
    if (prev && (prev.classList.contains('gmail_attr') || /wrote:\s*$/i.test(prev.textContent.trim())))
      s = prev;
    const par = s.parentElement;
    if (par && par.classList.contains('gmail_quote') && par.firstElementChild === s) s = par;
    return s;
  }

  // Outlook-style header block: "From: ... Sent: ..." (no blockquote nesting).
  function isOutlookHeader(el) {
    if (!/^(P|DIV|TD|SPAN|FONT)$/.test(el.tagName)) return false;
    const t = el.textContent.trim();
    if (t.length > 1500 || !HEADER_START.test(t)) return false;
    let near = t.slice(0, 600);
    for (let s = el.nextElementSibling, i = 0; s && i < 3 && near.length < 600; s = s.nextElementSibling, i++)
      near += '\n' + s.textContent.trim();
    return HEADER_NEXT.test(near.slice(5));
  }

  function outlookStart(h, root) {
    let s = h;
    while (s.parentElement && s.parentElement !== root && s.parentElement.children.length === 1)
      s = s.parentElement;
    const prev = s.previousElementSibling;
    if (prev && (prev.tagName === 'HR' || (prev.textContent.length < 120 && ORIGINAL.test(prev.textContent.trim()))))
      s = prev;
    return s;
  }

  // Start points of each quoted email inside the quote, in document order.
  function messageStarts(root) {
    const out = [];
    let skipInside = null;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (skipInside && skipInside.contains(n)) continue;
      if (n.tagName === 'BLOCKQUOTE') { out.push(blockquoteStart(n)); continue; }
      if (isOutlookHeader(n)) { out.push(outlookStart(n, root)); skipInside = n; }
    }
    return out;
  }

  function trimQuote(ed) {
    const root = [...ed.querySelectorAll('.gmail_quote')].find(q => !q.parentElement.closest('.gmail_quote'));
    if (!root) return false;
    if (settings.forwards) {
      const attr = root.querySelector('.gmail_attr');
      if (attr && /Forwarded message/i.test(attr.textContent)) return true;
    }
    const starts = messageStarts(root);
    if (starts.length <= settings.keep) return true;

    const r = document.createRange();
    r.setStartBefore(starts[settings.keep]);
    r.setEnd(root, root.childNodes.length);
    r.deleteContents();
    const note = document.createElement('div');
    note.style.cssText = 'color:#888;font-style:italic';
    note.textContent = NOTE;
    r.insertNode(note);
    ed.dispatchEvent(new Event('input', { bubbles: true }));   // let Gmail save the draft
    return true;
  }

  function process(ed) {
    if (ed.dataset.qtDone) return;
    const sel = getSelection();
    const caret = sel.rangeCount && ed.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;

    if (!ed.dataset.qtExpanded && !ed.querySelector('.gmail_quote')) {
      const btn = trimButtonFor(ed);
      if (btn && btn.offsetParent) { ed.dataset.qtExpanded = '1'; click(btn); return; }   // quote arrives on a later pass
    }
    if (trimQuote(ed)) {
      ed.dataset.qtDone = '1';
      if (caret) { sel.removeAllRanges(); sel.addRange(caret); }
    }
  }

  let timer = null;
  const scan = () => { timer = null; if (settings.trim) document.querySelectorAll(EDITOR).forEach(process); };
  const take = saved => { for (const k in settings) if (typeof saved[k] === typeof settings[k]) settings[k] = saved[k]; };
  chrome.storage.onChanged.addListener((ch, area) => area === 'local' && take(Object.fromEntries(Object.entries(ch).map(([k, c]) => [k, c.newValue]))));
  chrome.storage.local.get(settings, saved => {
    take(saved || {});
    new MutationObserver(() => { if (!timer) timer = setTimeout(scan, 250); })
      .observe(document.body, { childList: true, subtree: true });
    scan();
  });
})();
