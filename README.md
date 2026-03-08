# Lofi Player

Minimal Electron app that plays an MP3 audio stream with play/pause, volume, and station selection. Runs in the menu bar with a global hotkey to show the window.

## Run

```bash
npm install
npm start
```

- **Hotkey:** `Cmd+Shift+L` (Mac) or `Ctrl+Shift+L` (Windows/Linux) shows or focuses the player window from anywhere.
- **Closing the window** hides the app to the menu bar (tray); it keeps playing. Right-click the menu bar icon for **Show**, **Open at Login**, and **Quit**.
- **Open at Login:** Enable in the tray menu so the app starts when you log in; then the hotkey always works.

## Build a desktop app

```bash
npm run build
```

Creates a **Lofi Player.app** in the `dist/` folder. Drag it to Applications (or leave it in `dist`). Run the app once, then use **Open at Login** in the tray menu if you want it to start at boot and respond to the hotkey.

To build without creating a DMG (faster): `npm run build:dir`

## Add more stations

Edit the `STATIONS` array in `renderer.js` and add objects with `name` and `url`:

```js
{ name: 'Your Station', url: 'https://example.com/stream.mp3' },
```
