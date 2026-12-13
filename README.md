# Boarded · v1

Turn every boarding pass you scan into a collectible ticket stub, decorated with destination stickers, and get a Travel Wrap of your flights at the end of each year.

Runs entirely on your phone. No accounts, no server, ₱0 to host.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # parser, year guess, stats, and a real PDF417 → ZXing → parser round trip
npm run build        # installable PWA in dist/ (deploy to Vercel as-is)
npm run build:single # one self-contained HTML file in dist-single/
```

Camera scanning needs HTTPS (or localhost). On Vercel that's automatic.

## What's in v1

| # | Feature | Where |
|---|---|---|
| 1 | Scan (camera) or upload a screenshot; ZXing reads PDF417 / Aztec / QR | `src/screens/Scan.tsx`, `src/lib/scan.ts` |
| 2 | Instant ticket stub with a "printing" animation | `src/components/StubCard.tsx`, `src/screens/NewStub.tsx` |
| 3 | Optional stickers (up to 3), suggested from the destination; tilt saved; tap one on the stub to remove it | `src/stickers/`, `src/lib/stickers.ts` |
| 4 | Photo (on the back), one line of text, name on the stub | `NewStub.tsx` |
| 5 | Collection: year tabs, stubs stacked by month, tap to flip | `Collection.tsx`, `Detail.tsx` |
| 6 | Stats and badges, with rare stickers unlocked by badges | `Stats.tsx`, `src/lib/stats.ts` |
| 7 | Travel Wrap: one year, tap-through slides, every slide shareable as a 1080×1920 story image, plus a 1080×1920 summary card; opens 1 December | `Wrap.tsx` |
| 8 | Manual entry with airport search | `Scan.tsx` |
| 9 | One-file backup and restore, with a reminder every 3 weeks | `src/lib/backup.ts` |

## Privacy, in code

The user-facing version lives on the Privacy page (`src/screens/Privacy.tsx`).


- `src/lib/bcbp.ts` skips over the passenger name and booking reference while parsing. They are never returned, so they can't be stored. There's a test for this.
- Uploaded screenshots are decoded and then dropped. The file input is cleared, and nothing but the parsed fields is saved.
- The barcode on the stub is decorative, not a real code.
- Share images show routes, dates and totals only. Your name appears on them only if you turn on "Show my name on shared images" (off by default).
- The passenger name on stubs is one you type yourself, either a default in Stats → Your name or per stub. The name in the barcode is never used.

## The year problem

Boarding passes store the day of the year (1–366) but not the year. `proposeYear()` uses the "date of issue" digit when the airline includes it. Otherwise it assumes the flight was in the past or within the next two days. The new-stub screen always asks the user to confirm the year.

## Design

- **Look:** warm paper background, flat cards, ink-black buttons, one red accent. The stubs and character stickers carry the personality, and the interface stays quiet around them.
- **Fonts:** Big Shoulders Display (airport codes, numbers, the wordmark), Archivo at full width and bold (headings and the Wrap), Instrument Sans (interface), Martian Mono (ticket labels). All are bundled through Fontsource, so they work offline.
- **Flag headers:** each stub's header strip is drawn from the destination country's flag (`src/components/Flag.tsx`, 50 countries hand-drawn so far). Countries without a design yet use the theme color.
- **Stickers:** 25 hand-built modern SVG stickers (flat shapes, no outlines or faces): Tropical (8, incl. whale shark, snorkel, zip line, motorbike), City (4), Mountain (7, incl. snowy summit, skis, snowboard), Classic (3) for untagged airports, plus 3 rare stickers. They're opt-in. The new-stub screen suggests the set for the destination, and you add up to 3. The die-cut border, shadow and grain come from one SVG filter in `Sticker.tsx`, so a new sticker is just a drawing. Add it to `art.tsx` and list it in `src/lib/themes.ts`.

## Link preview

`public/og.jpg` (1200 × 630) is the card that shows when the link is shared. Its absolute URL is filled in at build time from Vercel's `VERCEL_PROJECT_PRODUCTION_URL`. On a custom domain, set a `SITE_URL` environment variable in Vercel (for example `https://boarded.app`) and redeploy.

## Flight routes

`src/data/routes.json` lists every current direct passenger route and the airlines flying it (about 58,000 routes). It's built from [Jonty/airline-route-data](https://github.com/Jonty/airline-route-data), which is refreshed weekly. The app uses it to:

- suggest only real destinations in manual entry, warn about routes that aren't flown (for example Manila → El Nido), and point to the airports that do fly there
- pick sample passes from real routes all over the world

`.github/workflows/update-routes.yml` rebuilds the file every Monday and commits it when routes change, so Vercel redeploys with fresh data. To refresh by hand: `npm run data:routes`.

## Airport data

`src/data/airports.json` is built from [OurAirports](https://github.com/davidmegginson/ourairports-data) (public domain). It's trimmed to the 4,008 airports with scheduled flights and an IATA code. Theme tags live in `scripts/build-airports.mjs`. Every Philippine airport is tagged, plus nearby Asia and major hubs. Snow and Historic are already tagged, and they show Classic stickers until their sets ship.

```bash
npm run data:airports -- path/to/airports.csv path/to/countries.csv
```

## Next (v2 list, kept out of v1 on purpose)

Ferries, buses and trains · friends · Snow / Historic / Desert sticker sets · cloud backup with an account.
