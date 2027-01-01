# Known Limitations

- Neo4j Community Edition cannot enforce "property must exist" or value-range constraints. Uniqueness is enforced by the database; ranges and enums are enforced inside the write queries and must also be validated by the backend.
- Review likes are a read-only counter. A "like a review" feature would need a new relationship (for example `(:User)-[:LIKES_REVIEW]->(:User)` scoped by movie) and a migration.
- One rating, one watchlist entry and one history entry per user+movie.
- Recommendations are computed on demand from the whole graph. This is fast for the sample size and fine for a coursework-scale dataset; for large data, cache with `recommendations.cache` or precompute.
- `movies.search` text matching uses case-insensitive `CONTAINS` (simple and predictable). `movies.fulltext` offers ranked/fuzzy search but expects Lucene syntax.
- Sample data: IMDb ratings are approximate; platform availability, prices, age-rating labels, users, ratings, reviews, watchlists and preferences are fabricated demo data. Poster images and trailer URLs are not included.
- No admin/CRUD queries for movies, no password-reset or account-deletion queries in v1.
- Genres, platforms and languages are filtered by name (exact match, case-sensitive) because names are unique.
