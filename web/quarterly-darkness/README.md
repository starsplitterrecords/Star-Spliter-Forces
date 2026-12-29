# Quarterly Darkness

A daily desk-job game from *The Forces of Darkness, LLC.* Plain HTML, CSS and JavaScript, no build step.
Serve the folder and open `index.html`.

- `cases.js`: every request, follow-up, reply and score. To add one, add a `case_(...)` line; the format is at the top.
  Requests come in batches of 36 (six desks). Add new ones 36 at a time, at the end.
- `game.js`: shifts, the daily deck, follow-ups, goals, saves (`localStorage` key `quarterly-v1`), the review card, sound.
- `art/`: cutouts from published strips 1, 2, 5, 12 to 15, 17, 18, 21, 22 and 24 to 26, plus the cover.

A shift is six requests plus up to two follow-ups. The goal starts at 60, rises by 5 each day it is met, up to 85,
and drops back to 60 on a miss.

## From the comic
The company, its eye insignia, Kevin (Smugesh), Hork, Sir Eric, Grov, Burz, Murray, Sweeps, the dungeon attendants,
the Dark Lord, Lady Raindew, Brookhaven, and the joke that exceeding a goal means the goal was too low.

## Made up for the game
Every request, reply and follow-up, the places and people in them (Oxley, Lower Fenwick, Vellmar, Castle Merrow,
Pell Hill, Gerald, Biscuit, Margaret, Dennis, Colin, Posy, Prince Aldous), the player's job, and the three measures.
