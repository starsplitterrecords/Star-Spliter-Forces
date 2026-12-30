# West Corridor

A daily logic puzzle from *Stardust Station*. The safety door has shut on the crew, and it opens when everyone is standing somewhere they can stand it. Open `index.html` through any web server.

- `lines.js`: every clue, scene and station announcement. Rewording is always safe if the line still fits its rule. Never reorder or delete a clue, because `days.js` points at them by position. New clues and scenes go at the end.
- `rules.js`: the shape of the corridor and what each kind of clue means.
- `days.js`: 728 daily puzzles from December 28, 2026, then it starts over, plus 180 extra ones. Made by `node tools/make-days.js`. Running that again changes every day, including ones people have played.
- `game.js`, `style.css`, `index.html`: the game.
- `art/`: portraits, the shut and open doors, and the cover, all cropped from released Issue 1.

Each puzzle has exactly one answer and can be reasoned out. Monday and Tuesday have six people, Wednesday to Friday seven or eight, Saturday a longer corridor with empty places, and Sunday all ten.

From the comic: the cast, the corridor, the door's "safety grouping", crystals that grow when people are under pressure, and Noola saying what's true. Invented for the game: all the dialogue, who wants to stand where, and the idea that this keeps happening. Not series canon.
