# 850 Arcade

Free games set around Panama City and St. Andrews, Florida. Sister site to the [Slice House Arcade](https://arcade.slice.house), for the games that aren't about pizza. No prizes, points or sign-up.

Not published yet. New games stay private until Phill has tried and approved them.

## Layout

| Path | What it is |
|---|---|
| `index.html`, `arcade.css`, `arcade.js` | Home page: game cards, Hall of Fame, lobby music |
| `games/<slug>/` | One folder per game: `index.html`, `cover.jpg` (4:3), `game.json` |
| `games.js` | Game list for the home page, made by `build.py` |
| `music/` | Songs shared by the lobby and the driving games (made in Suno) |
| `emblem.svg`, `icons/` | The pelican |

## Adding a game

1. Put the game in `games/<slug>/`. Link home with `../../index.html` and save the best score in localStorage as `850.<slug>.best`.
2. Write `game.json`: `title`, `place`, `blurb`, `group` (`standrews` or `850`), `order`, `scoreLabel`, `vibe` (`all` or `rowdy`), and optionally `money` (shows scores with `$`) or `hidden`.
3. Run `python3 build.py`. To copy in finished game folders from elsewhere first, run `python3 build.py <folder>`.

## Hall of Fame

When a player comes back to the home page with a new best score, the page asks for their name and hangs it up. Scores live on the device. A Hall of Fame shared by all players needs a database and isn't built yet.
