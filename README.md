# Focusly

Focusly is a Chrome extension that interrupts an Instagram visit with a small pixel-art reminder. A character says “Not again.”, walks left, and taps an illustrated ×. After about three seconds, Focusly closes that Instagram tab.

## Try it in Chrome

1. Clone this repository or download and extract its ZIP.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder containing `manifest.json`.
4. Open Instagram in a new tab to see the reminder. To pause Focusly, turn it off in `chrome://extensions`.

## How it works

The extension runs locally using JavaScript, CSS, and Chrome Manifest V3. The content script starts the reminder when the Instagram page becomes visible. Switching away cancels the countdown. Returning to the page starts a fresh walk. The animation respects the system’s reduced-motion preference.

The background service worker checks that the requesting tab still points to Instagram before closing it. Site access is scoped to Instagram and its subdomains.

## Development

Edit [the reminder and animation](extension/content.js), [the tab-close handler](extension/background.js), or [the manifest](extension/manifest.json) directly. Reload Focusly in Chrome and refresh Instagram to test a change. No build step is required.
