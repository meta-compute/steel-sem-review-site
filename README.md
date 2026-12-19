# Steel SEM review

[Open the live gallery](https://steel-sem-field-index.rosh8umt.chatgpt.site/?review=1)

Review 198 steel fracture surface images across as-rolled, 600°C and 1200°C conditions. Filter by condition, magnification or evaluation status. Choose **Hide predictions** for independent review, then **Evaluate** to assign Ductile, Brittle or Mixed and optionally add notes.

## Run locally

Use Node.js 24 and npm. Run these commands from the repository root.

```sh
node build.mjs
node --test test.mjs
npx wrangler@4 d1 migrations apply DB --local
npx wrangler@4 dev --local
```

Open the local URL Wrangler prints. Rebuild after changing the page, frame metadata or Worker. The placeholder database ID is for local development. The local database starts empty.

## Source and data

- `gallery.html` contains the review form, filters, and CSV download.
- `frames.json` contains frame metadata, source links, and the three prediction sets. Predictions are estimates pending expert review.
- `public/images/` contains cropped JPEG previews. The full-resolution originals remain in Google Drive.
- `server.mjs` stores each revision in D1 and serves the latest evaluations through `/api/reviews` and `/evaluations.csv`.
- `schema.ts` and `drizzle/` describe the database and migration history.

The live Google Sheet imports the production CSV. The Results sheet button opens that sheet even in a local build. Local saves stay local. This repository has no deployment connection to the live site and contains no professor evaluation records.
