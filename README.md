# Floating Clock – Chrome Extension

A minimal, draggable pill-shaped clock that overlays webpages. Click it to expand the current time and date.

## Features
- Live 24-hour clock in a compact pill.
- Click to expand and show seconds plus the full date.
- Drag to reposition anywhere within the webpage viewport.
- Remembers the position using `chrome.storage.local`.
- Uses Shadow DOM to reduce CSS conflicts with websites.
- No backend, account, analytics, or external requests.

## Install in Chrome (Developer mode)
1. Extract `floating-clock-extension.zip`.
2. Open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Select **Load unpacked**.
5. Choose the extracted `floating-clock-extension` folder.
6. Open or refresh an ordinary `https://` or `http://` website.

## Usage
- The clock appears near the top-center of webpages.
- Click the pill to show the detailed time and date.
- Drag the pill to move it. Its position is saved automatically.
- Click elsewhere or press Escape to close the expanded panel.

## Limitations
Chrome does not allow extensions to inject UI into the browser's native toolbar/address bar. This clock is over webpage content, immediately below the browser toolbar. It cannot run on Chrome internal pages (such as `chrome://`), the Chrome Web Store, or other browser-restricted pages. Some sites with restrictive policies or unusual page layouts may also interfere.

## Permissions
- `storage`: saves the user's chosen on-page position.
- Content scripts run on ordinary HTTP and HTTPS pages to display the clock.

## Project files
- `manifest.json`: Manifest V3 configuration.
- `content.js`: clock UI, time/date rendering, drag handling, and position persistence.
