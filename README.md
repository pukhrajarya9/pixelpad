# PixelPad

A tiny pixel art editor built with HTML Canvas, CSS, and vanilla JavaScript. Draw a sprite, try a new color scheme, and export a sharp PNG. The editor works offline.

![PixelPad showing a smiling cactus in a terracotta pot, with drawing tools and a live preview](assets/editor.png)

## Try it

Open [index.html](index.html) from the downloaded project folder in a modern browser. No install or build step is required.

1. Start with **Cactus Club** or choose **New** for a blank canvas, a strawberry, or a mushroom.
2. Pick a swatch or enter a hex color. Try **Fill** on the cactus pot to change its color.
3. Select **Export PNG**, choose an output size, and download the image. A 32 × 32 canvas at 16× produces a 512 × 512 PNG.

The checkerboard shows transparent pixels. The grid and checkerboard stay out of exported images.

## Features

- Draw with a mouse, touch, or keyboard using six tools and four brush sizes.
- Switch between 16, 32, 48, and 64 pixels per side. Resizing uses nearest-neighbor sampling.
- Flip or rotate artwork, check the live preview, and undo up to 60 changes.
- Export at 1×, 4×, 8×, 16×, or 32× with a transparent or white background.

## Controls

| Action | Shortcut |
| --- | --- |
| Pencil / Eraser / Fill | `B` / `E` / `F` |
| Eyedropper / Line / Rectangle | `I` / `L` / `R` |
| Smaller / larger brush | `[` / `]` |
| Pick a pixel color | `Alt` + click |
| Erase with any tool | Right-click and drag |
| Toggle grid | `G` |
| Undo / redo | `Ctrl` or `⌘` + `Z` / `Shift` + `Ctrl` or `⌘` + `Z` |
| Cancel a stroke | `Esc` |
| Show shortcuts | `?` |

Use Tab to focus the canvas, then move with the arrow keys. Press Space to apply a tool. For a line or rectangle, press Space once at each end.

## Saving work

PixelPad keeps one current drawing, the active color, and the grid setting in browser local storage when available. Undo history lasts for the current session. Starting another drawing replaces the saved canvas. Export anything you want to keep before switching projects, moving the folder, or clearing browser data.

All editor code and assets are local. The app makes no requests to a drawing service.

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` and `styles.css` | Editor markup and responsive layout |
| `js/app.js` | Input handling, rendering, browser storage, and PNG export |
| `js/pixel-core.js` | Drawing, flood fill, transforms, resize, and undo history |
| `js/artwork.js` | Palette and editable starter sprites |
| `js/icons.js` and `assets/mark.svg` | Toolbar icons and brand mark |
| `tests/pixel-core.test.js` | Drawing and data validation tests |

## Tests

With Node.js 20 or newer, run the following from the project root.

```sh
node --test tests/pixel-core.test.js
```

The tests use the built-in Node.js test runner.
