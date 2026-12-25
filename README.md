# Gmail Quote Trim (Ruby): replies that quote only the last few emails

*Why Ruby? A ruby is worth little until it's cut; so is a long email thread.*

**Runs on** Firefox, Chrome and Microsoft Edge on a computer, as a small browser extension. It works on mail.google.com only.

**Version 1.1.**

Part of [Veered](https://veered.org): free tools, shared as-is. Questions: support@veered.org

When you reply in Gmail, your reply carries the whole thread under it: every earlier email, quoted inside the one before. After a few dozen rounds the reply box gets slow and the history is longer than anyone will read. Gmail has no setting to limit it.

Ruby trims the quote as soon as you click Reply. It keeps the **last 4 emails**, or any number you choose, cuts everything older and leaves a grey line, *[Earlier messages omitted]*, where the cut was. Your cursor stays at the top, where you type. Forwards are left whole, so the person you forward to still gets the full history.

It recognizes Gmail's own quotes and the "From: … Sent: …" blocks that Outlook writes, in English, French, German, Dutch, Italian, Swedish, Danish and Norwegian.

## Install it

### Firefox
1. Click [ruby-gmail-quote-trim-firefox.xpi](https://veered.org/gmail-quote-trim/app/dist/ruby-gmail-quote-trim-firefox.xpi).
2. Firefox asks whether to add "Ruby: Quote Trim for Gmail". Click **Add**.

That's all: the add-on is signed by Mozilla, so it stays installed when Firefox restarts. (Opened in another browser, the link only downloads the file: drag it onto a Firefox window.)

### Chrome or Microsoft Edge
1. Download [ruby-gmail-quote-trim-chrome-edge.zip](https://veered.org/gmail-quote-trim/app/dist/ruby-gmail-quote-trim-chrome-edge.zip) and unzip it.
2. Open `chrome://extensions` (Edge: `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped `chrome` folder. Keep the folder; the browser runs it from there.

Then reload Gmail and reply to a long thread.

Already have version 1.0? In Firefox, click the link above again. In Chrome or Edge, replace the files in your `chrome` folder with the new ones, then press the reload button (round arrow) on Ruby's card.

## Change the settings
Click the red gem in the toolbar (it may be under the puzzle-piece icon). Changes are saved at once and work in Gmail tabs that are already open.

- **Trim long quotes:** on or off.
- **Emails to keep:** 0 to 50. It starts at 4, and 0 removes the whole quote.
- **Leave forwards whole:** on or off. It starts on.

## Privacy
Ruby works entirely on your computer and sends nothing anywhere. See the [privacy policy](privacy/).

## Information for nerds
- A content script on `https://mail.google.com/*` only. It sends nothing anywhere. Its one permission, `storage`, saves your settings on your computer.
- A MutationObserver watches for reply boxes (`div[contenteditable][role=textbox]`). For each new one it clicks the box's own "Show trimmed content" button, so the quote is in the draft, then counts quoted emails: each `blockquote` (with its "On …, X wrote:" line) or Outlook header block. Everything after the number you chose is deleted with one DOM Range, and an `input` event lets Gmail save the trimmed draft.
- `chrome/` and `firefox/` hold the same files (`trim.js` for Gmail, `options.*` for the settings); only `manifest.json` differs (Firefox needs `browser_specific_settings.gecko.id`). `dist/` has the packaged downloads.
- The Firefox .xpi in `dist/` is signed by Mozilla (unlisted: signed, not listed on addons.mozilla.org). Change `firefox/` and the signature no longer matches: bump `version` in its manifest and sign again with `npx web-ext sign --channel unlisted --api-key … --api-secret …`, using keys from addons.mozilla.org.
- Gmail changes its page now and then. If trimming stops, the selectors at the top of `trim.js` (`EDITOR`, `TRIM_BTN`) are the first place to look.

## License
MIT. See [LICENSE](LICENSE).
