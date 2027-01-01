# Query Catalogue

Generated from the headers in `db/queries/*.cypher` (one file per query). Full text of every query lives in those files.

`kind: read` queries use `executeRead`; `kind: write` queries use `executeWrite`. Parameter and return details are copied from each header.

| Query | Kind | Purpose |
|---|---|---|
| `demo.coActors` | read | DEMO: pairs of actors who appeared together most often |
| `demo.genreStats` | read | DEMO / optional stats screen: movies per genre with average user rating |
| `demo.shortestPathActors` | read | DEMO: shortest connection between two actors through shared movies (the classic "six degrees" graph query; painful in SQL) |
| `demo.userTasteOverlap` | read | DEMO: users whose taste overlaps most with mine (shared movies both rated >= 8). The building block of collaborative filtering. |
| `health.ping` | read | Connectivity check for GET /health |
| `history.list` | read | My viewing history, most recent first (GET /history) |
| `history.record` | write | Mark a movie as watched / update progress (POST /history/:movieId). One WATCHED relationship per user+movie; watchCount increments. |
| `lookups.all` | read | Everything the filter dropdowns need in ONE call (GET /genres, /platforms, /languages and year range) |
| `movies.detail` | read | Everything for the Movie Detail page (GET /movies/:id). Pass $userId (or null for visitors) to include the viewer's own rating and watchlist status. |
| `movies.fulltext` | read | Lucene full-text search over title + description with relevance score (technology-specific feature; supports fuzzy 'dream~' and phrases) |
| `movies.popular` | read | "Trending" row on Home (defined as most-rated, then highest average rating). Also used as the logged-out fallback. |
| `movies.ratings` | read | Reviews list on the Movie Detail page, newest first (GET /movies/:id/ratings) |
| `movies.search` | read | Browse/search movies with filters, sorting and pagination (GET /movies) |
| `movies.similar` | read | "More like this" on the detail page: movies sharing the most genres/keywords |
| `people.actor` | read | Actor page: profile and filmography (optional screen; cast names on the detail page can link here) |
| `people.director` | read | Director page: profile and filmography (optional screen) |
| `preferences.get` | read | All genres with my preference weight (0 when not set), for the preferences screen (GET /me/preferences) |
| `preferences.set` | write | Replace ALL my genre preferences (PUT /me/preferences). Send only genres with weight > 0. Backend validates 0 < weight <= 1. |
| `ratings.byUser` | read | "My ratings" list on the Profile page, newest first |
| `ratings.delete` | write | Remove MY rating and recompute Movie.avgRating + ratingCount (atomic) |
| `ratings.upsert` | write | Create or update MY rating/review and keep Movie.avgRating + ratingCount consistent. ONE statement = ONE atomic transaction. |
| `recommendations.cache` | write | OPTIONAL. Store the latest recommendation list as (:User)-[:RECOMMENDED {score, reason, date}]->(:Movie), replacing the previous list. The backend may skip this and compute live. |
| `recommendations.cached` | read | OPTIONAL. Read the stored recommendation list written by recommendations.cache |
| `recommendations.collaborative` | read | Standalone collaborative-filtering query (graph traversal user -> movie <- peer -> other movie). Good for the DA3 demo and for unit-testing one signal. |
| `recommendations.content` | read | Standalone content-based query: unseen movies sharing the most genres/keywords with movies I rated >= 8 |
| `recommendations.hybrid` | read | THE recommendation engine query (GET /recommendations). Hybrid score = wCollab*collaborative + wContent*content + wPref*preference + wPop*popularity, each part in 0..1. |
| `users.create` | write | Register a user. Uses CREATE so the unique constraints reject a duplicate email or id. |
| `users.findByEmail` | read | Login lookup. The ONLY query that returns passwordHash; never send it to the frontend. |
| `users.findById` | read | Profile for GET /me (no password hash) with activity counts |
| `users.update` | write | Edit profile fields (PUT /me) |
| `watchlist.delete` | write | Remove a movie from my watchlist (DELETE /watchlist/:movieId) |
| `watchlist.list` | read | My watchlist page, optionally filtered by status (GET /watchlist) |
| `watchlist.upsert` | write | Add to my watchlist or change its status (PUT /watchlist/:movieId) |

## `demo.coActors`
- **File:** `db/queries/demo.coActors.cypher`
- **Kind:** read
- **Purpose:** DEMO: pairs of actors who appeared together most often
- **Params:** $limit int
- **Returns:** rows { actorA, actorB, films }

## `demo.genreStats`
- **File:** `db/queries/demo.genreStats.cypher`
- **Kind:** read
- **Purpose:** DEMO / optional stats screen: movies per genre with average user rating
- **Params:** none
- **Returns:** rows { genre, movies, avgRating }

## `demo.shortestPathActors`
- **File:** `db/queries/demo.shortestPathActors.cypher`
- **Kind:** read
- **Purpose:** DEMO: shortest connection between two actors through shared movies (the classic "six degrees" graph query; painful in SQL)
- **Params:** $actorA string (exact name), $actorB string (exact name)
- **Returns:** zero or one row { path: [alternating actor and movie names], hops }

## `demo.userTasteOverlap`
- **File:** `db/queries/demo.userTasteOverlap.cypher`
- **Kind:** read
- **Purpose:** DEMO: users whose taste overlaps most with mine (shared movies both rated >= 8). The building block of collaborative filtering.
- **Params:** $userId string, $limit int
- **Returns:** rows { userId, name, sharedLiked }

## `health.ping`
- **File:** `db/queries/health.ping.cypher`
- **Kind:** read
- **Purpose:** Connectivity check for GET /health
- **Params:** none
- **Returns:** one row { ok: 1 }

## `history.list`
- **File:** `db/queries/history.list.cypher`
- **Kind:** read
- **Purpose:** My viewing history, most recent first (GET /history)
- **Params:** $userId string, $skip int, $limit int
- **Returns:** ONE row { total, items:[{movieId,title,posterUrl,releaseYear,watchCount,progressPct,lastWatchedAt}] }

## `history.record`
- **File:** `db/queries/history.record.cypher`
- **Kind:** write
- **Purpose:** Mark a movie as watched / update progress (POST /history/:movieId). One WATCHED relationship per user+movie; watchCount increments.
- **Params:** $userId string, $movieId int, $progressPct int|null (0-100, default 100)
- **Returns:** ONE row { movieId, watchCount, progressPct, lastWatchedAt }. ZERO rows = user/movie not found or progress out of range.

## `lookups.all`
- **File:** `db/queries/lookups.all.cypher`
- **Kind:** read
- **Purpose:** Everything the filter dropdowns need in ONE call (GET /genres, /platforms, /languages and year range)
- **Params:** none
- **Returns:** one row { genres:[{genreId,name}], platforms:[{platformId,name}], languages:[{languageId,name}], countries:[{countryId,name}], ageRatings:[{ageId,code,minimumAge}], minYear, maxYear }

## `movies.detail`
- **File:** `db/queries/movies.detail.cypher`
- **Kind:** read
- **Purpose:** Everything for the Movie Detail page (GET /movies/:id). Pass $userId (or null for visitors) to include the viewer's own rating and watchlist status.
- **Params:** $movieId int, $userId string|null
- **Returns:** zero rows (not found) or ONE row { movie: { movieId,title,description,releaseYear,duration,imdbRating,avgRating,ratingCount,posterUrl,trailerUrl, language, country, ageRating:{code,minimumAge}|null, studios:[{studioId,name}], genres:[{genreId,name}], cast:[{actorId,name,billing}] (ordered), directors:[{directorId,name}], platforms:[{platformId,name,website,monthlyPrice}], keywords:[name], awards:[{awardId,name,category,year,organization,won}], myRating:{rating,comment,reviewDate}|null, myWatchlistStatus:string|null } }

## `movies.fulltext`
- **File:** `db/queries/movies.fulltext.cypher`
- **Kind:** read
- **Purpose:** Lucene full-text search over title + description with relevance score (technology-specific feature; supports fuzzy 'dream~' and phrases)
- **Params:** $queryText string (Lucene syntax; escape special characters such as + - && || ! ( ) { } [ ] ^ " ~ * ? : \ / if you pass raw user input), $limit int
- **Returns:** rows { movieId, title, releaseYear, posterUrl, score } ordered by score

## `movies.popular`
- **File:** `db/queries/movies.popular.cypher`
- **Kind:** read
- **Purpose:** "Trending" row on Home (defined as most-rated, then highest average rating). Also used as the logged-out fallback.
- **Params:** $limit int
- **Returns:** rows { movieId, title, releaseYear, avgRating, ratingCount, posterUrl, genres:[name] }

## `movies.ratings`
- **File:** `db/queries/movies.ratings.cypher`
- **Kind:** read
- **Purpose:** Reviews list on the Movie Detail page, newest first (GET /movies/:id/ratings)
- **Params:** $movieId int, $skip int, $limit int
- **Returns:** ONE row { total, items:[{userId,name,rating,comment,reviewDate,likes}] }

## `movies.search`
- **File:** `db/queries/movies.search.cypher`
- **Kind:** read
- **Purpose:** Browse/search movies with filters, sorting and pagination (GET /movies)
- **Params:** $q string|null (matches title or description, case-insensitive), $genre string|null (genre name), $platform string|null (platform name), $language string|null (language name), $yearFrom int|null, $yearTo int|null, $sort 'rating'|'year'|'title'|'popularity'|null (default rating), $skip int, $limit int
- **Returns:** ONE row { total, items:[{movieId,title,releaseYear,duration,imdbRating,avgRating,ratingCount,posterUrl,ageCode,genres:[name]}] }
- **Notes:** send null (not empty string) for unused filters. total ignores skip/limit so the UI can render pagination.

## `movies.similar`
- **File:** `db/queries/movies.similar.cypher`
- **Kind:** read
- **Purpose:** "More like this" on the detail page: movies sharing the most genres/keywords
- **Params:** $movieId int, $limit int
- **Returns:** rows { movieId, title, releaseYear, avgRating, posterUrl, shared }

## `people.actor`
- **File:** `db/queries/people.actor.cypher`
- **Kind:** read
- **Purpose:** Actor page: profile and filmography (optional screen; cast names on the detail page can link here)
- **Params:** $actorId int
- **Returns:** zero or one row { actorId, name, nationality, dateOfBirth, biography, movies:[{movieId,title,releaseYear,posterUrl,billing}] }

## `people.director`
- **File:** `db/queries/people.director.cypher`
- **Kind:** read
- **Purpose:** Director page: profile and filmography (optional screen)
- **Params:** $directorId int
- **Returns:** zero or one row { directorId, name, nationality, dateOfBirth, movies:[{movieId,title,releaseYear,posterUrl,avgRating}] }

## `preferences.get`
- **File:** `db/queries/preferences.get.cypher`
- **Kind:** read
- **Purpose:** All genres with my preference weight (0 when not set), for the preferences screen (GET /me/preferences)
- **Params:** $userId string
- **Returns:** rows { genreId, name, weight } ordered by name

## `preferences.set`
- **File:** `db/queries/preferences.set.cypher`
- **Kind:** write
- **Purpose:** Replace ALL my genre preferences (PUT /me/preferences). Send only genres with weight > 0. Backend validates 0 < weight <= 1.
- **Params:** $userId string, $prefs list of { genreId: int, weight: number }  (may be empty to clear)
- **Returns:** ONE row { saved } = number of preferences stored

## `ratings.byUser`
- **File:** `db/queries/ratings.byUser.cypher`
- **Kind:** read
- **Purpose:** "My ratings" list on the Profile page, newest first
- **Params:** $userId string, $skip int, $limit int
- **Returns:** ONE row { total, items:[{movieId,title,posterUrl,rating,comment,reviewDate}] }

## `ratings.delete`
- **File:** `db/queries/ratings.delete.cypher`
- **Kind:** write
- **Purpose:** Remove MY rating and recompute Movie.avgRating + ratingCount (atomic)
- **Params:** $userId string, $movieId int
- **Returns:** ONE row { movieId, avgRating (null if no ratings left), ratingCount }. ZERO rows = I had no rating for that movie.

## `ratings.upsert`
- **File:** `db/queries/ratings.upsert.cypher`
- **Kind:** write
- **Purpose:** Create or update MY rating/review and keep Movie.avgRating + ratingCount consistent. ONE statement = ONE atomic transaction.
- **Params:** $userId string, $movieId int, $rating number (0 to 10 in steps of 0.5), $comment string|null
- **Returns:** ONE row { movieId, avgRating, ratingCount }. ZERO rows means: user or movie not found, OR rating outside 0-10 / not a multiple of 0.5.

## `recommendations.cache`
- **File:** `db/queries/recommendations.cache.cypher`
- **Kind:** write
- **Purpose:** OPTIONAL. Store the latest recommendation list as (:User)-[:RECOMMENDED {score, reason, date}]->(:Movie), replacing the previous list. The backend may skip this and compute live.
- **Params:** $userId string, $items list of { movieId: int, score: number, reason: string }
- **Returns:** ONE row { stored }

## `recommendations.cached`
- **File:** `db/queries/recommendations.cached.cypher`
- **Kind:** read
- **Purpose:** OPTIONAL. Read the stored recommendation list written by recommendations.cache
- **Params:** $userId string, $limit int
- **Returns:** rows { movieId, title, posterUrl, score, reason, date }

## `recommendations.collaborative`
- **File:** `db/queries/recommendations.collaborative.cypher`
- **Kind:** read
- **Purpose:** Standalone collaborative-filtering query (graph traversal user -> movie <- peer -> other movie). Good for the DA3 demo and for unit-testing one signal.
- **Params:** $userId string, $limit int
- **Returns:** rows { movieId, title, score, peers } where score = sum(sharedLikedMovies * peerRating)

## `recommendations.content`
- **File:** `db/queries/recommendations.content.cypher`
- **Kind:** read
- **Purpose:** Standalone content-based query: unseen movies sharing the most genres/keywords with movies I rated >= 8
- **Params:** $userId string, $limit int
- **Returns:** rows { movieId, title, sharedFeatures }

## `recommendations.hybrid`
- **File:** `db/queries/recommendations.hybrid.cypher`
- **Kind:** read
- **Purpose:** THE recommendation engine query (GET /recommendations). Hybrid score = wCollab*collaborative + wContent*content + wPref*preference + wPop*popularity, each part in 0..1.
- **Params:** $userId string, $limit int, $wCollab number (default 0.5), $wContent number (default 0.3), $wPref number (default 0.1), $wPop number (default 0.1)
- **Returns:** rows { movieId, title, releaseYear, avgRating, ratingCount, posterUrl, genres:[name], score, reason } best first. Never includes movies the user already rated or watched.
- **Notes:** cold start works automatically: a user with no ratings gets preference + popularity only; with neither, popularity only. collaborative = movies rated >=8 by users who also rated >=8 the same movies as me, weighted by how many we share. content = movies sharing genres/keywords with movies I rated >=8, weighted by my rating. preference = sum of my PREFERS weights over the movie's genres. popularity = avgRating/10 scaled by min(1, ratingCount/10).

## `users.create`
- **File:** `db/queries/users.create.cypher`
- **Kind:** write
- **Purpose:** Register a user. Uses CREATE so the unique constraints reject a duplicate email or id.
- **Params:** $userId string (UUID generated by backend), $name string, $email string, $passwordHash string (bcrypt), $dateOfBirth 'YYYY-MM-DD'|null, $gender string|null
- **Returns:** one row { userId, name, email, joinDate }
- **Errors:** duplicate email -> Neo.ClientError.Schema.ConstraintValidationFailed (map to HTTP 409)

## `users.findByEmail`
- **File:** `db/queries/users.findByEmail.cypher`
- **Kind:** read
- **Purpose:** Login lookup. The ONLY query that returns passwordHash; never send it to the frontend.
- **Params:** $email string
- **Returns:** zero rows (unknown email) or one row { userId, name, email, passwordHash }

## `users.findById`
- **File:** `db/queries/users.findById.cypher`
- **Kind:** read
- **Purpose:** Profile for GET /me (no password hash) with activity counts
- **Params:** $userId string
- **Returns:** zero or one row { userId, name, email, gender, dateOfBirth, joinDate, ratingCount, watchlistCount, watchedCount }

## `users.update`
- **File:** `db/queries/users.update.cypher`
- **Kind:** write
- **Purpose:** Edit profile fields (PUT /me)
- **Params:** $userId string, $name string, $gender string|null, $dateOfBirth 'YYYY-MM-DD'|null
- **Returns:** zero or one row { userId, name, gender, dateOfBirth }

## `watchlist.delete`
- **File:** `db/queries/watchlist.delete.cypher`
- **Kind:** write
- **Purpose:** Remove a movie from my watchlist (DELETE /watchlist/:movieId)
- **Params:** $userId string, $movieId int
- **Returns:** ONE row { deleted: 1 } or ZERO rows if it was not on the list

## `watchlist.list`
- **File:** `db/queries/watchlist.list.cypher`
- **Kind:** read
- **Purpose:** My watchlist page, optionally filtered by status (GET /watchlist)
- **Params:** $userId string, $status string|null, $skip int, $limit int
- **Returns:** ONE row { total, items:[{movieId,title,posterUrl,releaseYear,avgRating,status,addedDate}] }

## `watchlist.upsert`
- **File:** `db/queries/watchlist.upsert.cypher`
- **Kind:** write
- **Purpose:** Add to my watchlist or change its status (PUT /watchlist/:movieId)
- **Params:** $userId string, $movieId int, $status 'Watching'|'Completed'|'Plan To Watch'|'Dropped'
- **Returns:** ONE row { movieId, status, addedDate }. ZERO rows = user/movie not found OR invalid status.
