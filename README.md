# Gmail Quote Trim (Ruby): replies that quote only the last 4 emails

*Why Ruby? A ruby is worth little until it's cut; so is a long email thread.*

**Runs on** Firefox, Chrome and Microsoft Edge on a computer, as a small browser extension. It works on mail.google.com only.

**Version 1.0.**

Part of [Veered](https://veered.org): free tools, shared as-is. Questions: support@veered.org

When you reply in Gmail, your reply carries the whole thread under it: every earlier email, quoted inside the one before. After a few dozen rounds the reply box gets slow and the history is longer than anyone will read. Gmail has no setting to limit it.

Ruby trims the quote as soon as you click Reply. It keeps the **last 4 emails**, cuts everything older and leaves a grey line, *[Earlier messages omitted]*, where the cut was. Your cursor stays at the top, where you type. Forwards are left whole, so the person you forward to still gets the full history.

It recognizes Gmail's own quotes and the "From: … Sent: …" blocks that Outlook writes, in English, French, German, Dutch, Italian, Swedish, Danish and Norwegian.

## Install it

### Firefox
1. Click [ruby-gmail-quote-trim-firefox.xpi](https://veered.org/gmail-quote-trim/app/dist/ruby-gmail-quote-trim-firefox.xpi).
2. Firefox asks whether to add "Ruby: Gmail Quote Trim". Click **Add**.

That's all: the add-on is signed by Mozilla, so it stays installed when Firefox restarts. (Opened in another browser, the link only downloads the file: drag it onto a Firefox window.)

### Chrome or Microsoft Edge
1. Download [ruby-gmail-quote-trim-chrome-edge.zip](https://veered.org/gmail-quote-trim/app/dist/ruby-gmail-quote-trim-chrome-edge.zip) and unzip it.
2. Open `chrome://extensions` (Edge: `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped `chrome` folder. Keep the folder; the browser runs it from there.

Then reload Gmail and reply to a long thread.

## Change the settings
The settings are three lines at the top of `trim.js` (in the `firefox` or `chrome` folder):

```js
const MAX_DEPTH = 4;          // quoted emails kept below your reply
const SKIP_FORWARDS = true;   // forwards keep the full history
const NOTE = '[Earlier messages omitted]';
```

Edit them, then reload the extension (Chrome/Edge: the ↻ button on its card; Firefox: an edited add-on is no longer signed, so load it from `about:debugging` or sign it again (see below)).

## Information for nerds
- A content script on `https://mail.google.com/*` only. It asks for no permissions, sends nothing anywhere and stores nothing.
- A MutationObserver watches for reply boxes (`div[contenteditable][role=textbox]`). For each new one it clicks the box's own "Show trimmed content" button, so the quote is in the draft, then counts quoted emails: each `blockquote` (with its "On …, X wrote:" line) or Outlook header block. Everything after the 4th is deleted with one DOM Range, and an `input` event lets Gmail save the trimmed draft.
- `chrome/` and `firefox/` hold the same `trim.js`; only `manifest.json` differs (Firefox needs `browser_specific_settings.gecko.id`). `dist/` has the packaged downloads.
- The Firefox .xpi in `dist/` is signed by Mozilla (unlisted: signed, not listed on addons.mozilla.org). Change `firefox/` and the signature no longer matches: bump `version` in its manifest and sign again with `npx web-ext sign --channel unlisted --api-key … --api-secret …`, using keys from addons.mozilla.org.
- Gmail changes its page now and then. If trimming stops, the selectors at the top of `trim.js` (`EDITOR`, `TRIM_BTN`) are the first place to look.

## License
MIT. See [LICENSE](LICENSE).
