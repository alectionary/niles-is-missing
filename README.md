# Niles is Missing

*Frasier: Niles in Peril* — a self-contained Game Boy-era game. Static files only. No build step, no backend, no CDN.

Frasier's brother has been carried off by wine thieves. Each of the eight stages is two beats: search a Seattle room, then brawl for the bottles that make up the ransom. The last cellar does not go the way the kidnappers planned.

## Play locally

From this folder:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. ES modules need HTTP. Opening `index.html` as a file will not start the game.

## Deploy on GitHub Pages

1. Push this repository to GitHub.
2. Settings → Pages → Build and deployment → Deploy from a branch.
3. Branch: your default branch. Folder: `/ (root)`.
4. The site will be at `https://<your-username>.github.io/<repository>/`.

There is no build command. `index.html` is the site.

## Controls

| Input | Action |
| --- | --- |
| Arrow keys or WASD, D-pad | Move. In a fight, up and down change lanes. |
| Z, J, Space, or A | Talk, confirm, punch |
| X, K, or B | Kick. On menus, back. |
| Z+X together | Jump-kick |
| Down + X | Bon Mot, a wit-wave along your lane |
| Down + Z | Eddie lunges, after you recruit him |
| Enter or Start | Pause, or confirm |
| Shift or Select | Cycle palette |
| M, or Sound on the page | Mute |

The shell buttons work with a mouse, a finger, or a stylus. On a phone, slide a thumb across the D-pad; the direction follows the finger, including diagonals. A and B can be held at the same time as the D-pad, and together they jump-kick.

## On a phone

A narrow or short screen drops the magazine page and becomes a handheld that fills the viewport. The LCD sits at the top. The D-pad is under the left thumb, A and B under the right, and Select and Start are centered beneath them. Palette, mute, and Info (the story and this control list) are a slim bar above the screen. Turn the phone sideways and the D-pad stays on the left, the screen in the middle, and A and B on the right.

## Palettes

- **DMG Classic** — four-shade pea green (`#9BBC0F`, `#8BAC0F`, `#306230`, `#0F380F`).
- **Frasurbane GBC** — walnut, amber, brass, and cream.
- **Game Boy Pocket** — crisp monochrome.

The choice is kept in `localStorage`.

## The eight levels

Each level is world `N-1` (find Niles) and `N-2` (fight thieves).

1. Frasier's apartment at Elliott Bay Towers
2. Elliott Bay Towers lobby and the loading dock
3. Café Nervosa
4. KACL 780 AM
5. Pike Place Market
6. Le Cigare Volant, and another cellar
7. The Space Needle
8. The wine thieves' hideout

Martin gives advice he will not admit was advice. Eddie, once sneezed off a key, follows you into a fight. Roz and Daphne have lines of their own. Passwords and best times are stored in the browser under the key `niles-missing`.

A new game from level 1 records a full-run time. Continue and passwords do not.

### Passwords

| Password | Starts at |
| --- | --- |
| PIANO | Level 2 |
| LOBBY | Level 3 |
| LATTE | Level 4 |
| ONOIR | Level 5 |
| PIKES | Level 6 |
| CIGAR | Level 7 |
| NEEDL | Level 8 |
| EDDIE | Level 2, with the dog already along |

## Sound

Four synthesized channels — two pulse waves, a triangle wave, and noise — play an original jazz-waltz title theme, a lounge search loop, a fight loop, a boss theme, and a stage-clear jingle. Punches, corks, glass, and dialogue blips are the same synthesizer. Audio starts on the first key, click, or tap.

## Files

```
index.html
css/game.css
src/main.js
src/*.js
```

The picture is a 160×144 canvas scaled with `image-rendering: pixelated`. Sprites, rooms, and the font are drawn in code.
