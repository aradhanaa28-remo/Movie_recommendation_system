# Data Dictionary

`*` = always present. "unique" = enforced by a database constraint. Types are Neo4j types; the API returns JSON equivalents (dates as ISO strings).

## Nodes
### Movie
| Property | Type | Notes |
|---|---|---|
| movieId* | integer | unique |
| title* | string | indexed; full-text indexed |
| description | string | full-text indexed |
| releaseYear | integer | indexed |
| duration | integer | minutes |
| imdbRating | float | 0-10, approximate sample value |
| avgRating | float or null | DERIVED: average of users' `RATED.rating`, 2 decimals; null when no ratings. Maintained by ratings.upsert/delete |
| ratingCount | integer | DERIVED: number of `RATED` relationships |
| posterUrl | string | `/posters/{movieId}.jpg` |
| trailerUrl | string or null | |

### User
| Property | Type | Notes |
|---|---|---|
| userId* | string (UUID) | unique |
| name* | string | |
| email* | string | lowercase, unique |
| passwordHash* | string | bcrypt; never returned by any query except users.findByEmail |
| dateOfBirth | date | optional |
| gender | string | optional, free text |
| joinDate | date | |
| createdAt | datetime | |

### Reference and people nodes
| Label | Properties (all `*` unless noted) |
|---|---|
| Genre | genreId (unique), name (unique) |
| Language | languageId (unique), name (unique) |
| Country | countryId (unique), name |
| AgeRating | ageId (unique), code (e.g. PG-13), minimumAge (integer) |
| Platform | platformId (unique), name (unique), website, subscriptionType, monthlyPrice (float), countryAvailable |
| Studio | studioId (unique), name, foundedYear (optional integer) |
| Keyword | keywordId (unique), name |
| Actor | actorId (unique), name (indexed), dateOfBirth (optional date), nationality, biography |
| Director | directorId (unique), name (indexed), dateOfBirth (optional date), nationality |
| Award | awardId (unique), name, category, year (integer), organization |
| SchemaVersion | internal migration bookkeeping: version, name, appliedAt. Ignore it. |

## Relationships
| Relationship | From -> To | Properties | Cardinality / rule |
|---|---|---|---|
| IN_GENRE | Movie -> Genre | | many to many |
| ACTED_IN | Actor -> Movie | billing (integer, 1 = top billed) | many to many |
| DIRECTED | Director -> Movie | | many to many |
| PRODUCED_BY | Movie -> Studio | | usually one |
| BASED_IN | Studio -> Country | | one |
| SPOKEN_IN | Movie -> Language | | one |
| ORIGINATES_FROM | Movie -> Country | | one |
| RESTRICTED_BY | Movie -> AgeRating | | one |
| AVAILABLE_ON | Movie -> Platform | | many to many (sample data) |
| HAS_KEYWORD | Movie -> Keyword | | many to many |
| RECEIVED | Movie -> Award | won (boolean) | `won=false` means nominated only |
| RATED | User -> Movie | rating (float 0-10, step 0.5), comment (string or null), reviewDate (date), likes (integer), createdAt, updatedAt | at most ONE per user+movie |
| WATCHLISTED | User -> Movie | status (enum), addedDate (date), updatedAt | at most ONE per user+movie |
| WATCHED | User -> Movie | firstWatchedAt, lastWatchedAt (datetime), watchCount (integer >= 1), progressPct (0-100) | at most ONE per user+movie |
| PREFERS | User -> Genre | weight (float, 0 < w <= 1) | at most one per user+genre |
| RECOMMENDED | User -> Movie | score (float), reason (string), date (date) | optional cache |

## Constraints and indexes (see db/migrations)
Uniqueness on every id, on `User.email`, `Genre.name`, `Language.name`, `Platform.name`. Indexes on `Movie.title`, `Movie.releaseYear`, `Actor.name`, `Director.name`. Full-text index `movie_search` on `Movie.title` and `Movie.description`.
Community Edition cannot enforce "property must exist". Required fields are guaranteed by the write queries and must be validated by the backend.
