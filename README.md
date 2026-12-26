# 850 Arcade

**Play:** https://mercerhospitality.github.io/850-arcade/

Free games set around Panama City and St. Andrews, Florida. Sister site to the [Slice House Arcade](https://arcade.slice.house), for the games that aren't about pizza. No prizes, points or sign-up.

## Layout

| Path | What it is |
|---|---|
| `index.html`, `arcade.css`, `arcade.js` | Home page: game cards, Hall of Fame, lobby music |
| `games/<slug>/` | One folder per game: `index.html`, `cover.jpg` (4:3), `game.json` |
| `games.js` | Game list for the home page, made by `build.py` |
| `music.js` | Plays the songs in each game. `SONGS` sets which game gets which, including boss songs. |
| `pad.js` | Controllers: each game's button layout, the pause screen and small fixes |
| `gamepad.js` | Reads any USB or Bluetooth controller and has the button mapper. Shared with the Slice House Arcade, with a few fixes added here. |
| `music/` | The songs (made in Suno) |
| `emblem.svg`, `icons/` | The pelican |

## Adding a game

1. Put the game in `games/<slug>/`. Link home with `../../index.html` and save the best score in localStorage as `850.<slug>.best`.
2. Write `game.json`: `title`, `place`, `blurb`, `group` (`standrews` or `850`), `order`, `scoreLabel`, `vibe` (`all` or `rowdy`), and optionally `money` (shows scores with `$`), `music` (the game has its own soundtrack; a `music.mp3` in its folder says the same) or `hidden`.
3. Pick its songs in `music.js` and give it a button layout in `pad.js`, using the keys the game already listens to. Put `"pad": true` in `game.json` if the game reads controllers itself.
4. Run `python3 build.py`, which also adds the music and controller scripts to the game page. To copy in finished game folders from elsewhere first, run `python3 build.py <folder>`.

## Hall of Fame

When a player comes back to the home page with a new best score, the page asks for their name and hangs it up. Scores live on the device. A Hall of Fame shared by all players needs a database and isn't built yet.

## Off the home page for now

To keep a game off the home page while it gets more work, add `"hidden": true` to its `game.json` and run `python3 build.py`. It still opens by direct link.

The home page map and the maps in Latte Art and Bay Paddle were drawn by hand from an OpenStreetMap view (© OpenStreetMap contributors, https://www.openstreetmap.org/copyright).
