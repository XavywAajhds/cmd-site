# CMD

A green-on-black digital playground with animated matrix rain, a terminal-inspired home page, and a searchable GN-Math catalog.

## Features
- Falling hacker characters, title effects, typewriter tagline, and live clock
- Responsive layout with mobile navigation
- Searchable catalog of game folders from [gn-math/assets](https://github.com/gn-math/assets)
- Catalog filters and links to each game’s upstream source folder

The GN-Math CDN currently returns `403` for game builds, so the catalog links to source folders rather than embedding or mirroring the games.

## Run locally
Open `index.html` in a browser.

## Files
- `index.html` — page structure and sections
- `style.css` — visual theme and responsive layout
- `script.js` — matrix effect, navigation, clock, and catalog interactions
- `games.js` — catalog metadata for the 39 indexed source folders
