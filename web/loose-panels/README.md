# Loose Panels

A 3D sliding puzzle and a matching game with art from *Stardust Station* Issue 1. Open `index.html` through any web server. It loads three.js r128 from cdnjs.

- `wall.js`: the 3D wall. The frame, slabs, crystals, counter, microwave, vending machine, drone and Noola in her dome are all built from code. There are no model files.
- `game.js`: the two games, scoring, sound, menus.
- `art/`: twelve pictures and ten portraits cropped from released Issue 1, and the cover.

To add a picture, put a square image in `art/` and add a line to `PICS` in `game.js`.

Every scramble is made by sliding, so it can always be slid back. The lamps on the frame show how many slabs are home. Zib's help counts against a best score.
