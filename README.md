# Berryvale — craft cocktail website

Static website for **Berryvale**, a premium craft cocktail brand: four sparkling countryside aperitivos (Strawberry Fizz, Watermelon Splash, Blueberry Kiss, Pineapple Paradise).

## Structure
- `site/` — the built website (open `site/index.html` via a local server)
- `build/build.py` — generates the HTML pages in `site/`
- `brandbook/` — brand book (HTML + PDF)
- `campaign/` — US launch campaign plan

## Run locally
```bash
python3 build/build.py
cd site && python3 -m http.server 5517
```
Then open http://localhost:5517.

> Basket and checkout are simulated (stored in the browser only). Customer reviews on the home page are sample content — replace them with real, permission-cleared posts before launch.
