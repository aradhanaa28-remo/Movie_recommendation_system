# API-to-Query Map (coverage proof for the backend)

Every endpoint in `docs/04-api-requirements.md`, plus the extras the UI needs, mapped to catalogue queries.

| Endpoint | Query/queries | Backend responsibilities |
|---|---|---|
| POST /auth/register | `users.findByEmail` (optional pre-check), `users.create` | validate, generate UUID, bcrypt, issue JWT, 409 on duplicate |
| POST /auth/login | `users.findByEmail` | compare bcrypt, issue JWT, same error for unknown email and wrong password |
| GET /me | `users.findById` | |
| PUT /me (extra) | `users.update` | |
| GET /movies | `movies.search` | map query string to params, page to skip/limit |
| GET /movies?q= (typo-tolerant, optional) | `movies.fulltext` | escape Lucene characters |
| GET /movies/:id | `movies.detail` (+ `movies.similar` for "More like this") | 404 on zero rows; pass userId when logged in |
| GET /genres, /platforms, /languages | `lookups.all` | split one call into three responses or expose one endpoint |
| GET /movies/:id/ratings | `movies.ratings` | |
| PUT /movies/:id/rating | `ratings.upsert` | validate, zero rows -> 404/400 |
| DELETE /movies/:id/rating | `ratings.delete` | zero rows -> 404 |
| GET /me/ratings (extra) | `ratings.byUser` | |
| GET /watchlist | `watchlist.list` | optional status filter |
| PUT /watchlist/:movieId | `watchlist.upsert` | validate status |
| DELETE /watchlist/:movieId | `watchlist.delete` | |
| POST /history/:movieId | `history.record` | |
| GET /history | `history.list` | |
| GET /me/preferences | `preferences.get` | |
| PUT /me/preferences | `preferences.set` | send only weight > 0 |
| GET /recommendations | `recommendations.hybrid` (+ optional `recommendations.cache` / `.cached`) | weights from config |
| GET /health | `health.ping` | |
| Home "Trending" row | `movies.popular` | |
| Home "By genre" rows | `movies.search` with `genre` | |
| Actor / Director pages (optional) | `people.actor`, `people.director` | |
| Stats screen / viva demos (optional) | `demo.genreStats`, `demo.coActors`, `demo.shortestPathActors`, `demo.userTasteOverlap`, `recommendations.collaborative`, `recommendations.content` | |

## Frontend page -> data it can show
| Page | Data sources (via API) |
|---|---|
| Login/Register | auth endpoints |
| Home | recommendations, popular, by-genre rows |
| Browse/Search | movies list + lookups (genres, platforms, languages, year range) |
| Movie Detail | movie detail (cast, crew, awards, platforms, myRating, myWatchlistStatus), ratings list, similar movies |
| Watchlist | watchlist list (status tabs) |
| History | history list |
| Profile/Preferences | me (counts), my ratings, preferences |

If a screen needs data that no query returns, follow CHANGE_PROCESS.md; do not query the database directly from the frontend or invent fields.
