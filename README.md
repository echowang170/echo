# OrangeCat 🐱

A macOS menu bar app that periodically summons a cat to take over your screen and force you to take a break.

## Features

- Lives in the menu bar — no Dock icon
- Covers all screens and Spaces (even fullscreen apps)
- Configurable interval and break duration
- Auto-detects language: Chinese for zh locales, English elsewhere
- Smooth walk-in animation → sleeping loop with ZZZ bubbles

## Setup

```bash
npm install
npm start
```

## Build DMG

```bash
npm run dist
# Output: dist/OrangeCat-1.0.0-arm64.dmg
```

## Configuration

Click the 🐱 in your menu bar → Settings.

| Setting | Default | Range |
|---|---|---|
| Show every | 45 min | 5–120 min |
| Stay on screen | 5 min | 1–30 min |

## Use your own cat

Replace `cat.gif` with any animated GIF, then regenerate the WebP files:

```bash
pip install rembg pillow
python3 scripts/process_cat.py --sleep-start <frame>
```

## Tech

- [Electron](https://electronjs.org)
- [rembg](https://github.com/danielgatis/rembg) for AI background removal
- Animated WebP for transparent animations

## License

MIT
