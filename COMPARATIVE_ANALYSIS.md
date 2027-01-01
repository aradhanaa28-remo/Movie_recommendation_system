# Comparative Analysis: Why Neo4j (graph) for the Movie Recommendation System

## 1. Application requirements that drive the choice
- Recommendations come from relationships: user -> liked movie -> other users who liked it -> their other movies; movie -> shared genres/keywords -> similar movie.
- The data is highly connected (movies link to genres, cast, directors, studios, platforms, keywords, awards; users link to ratings, watchlists, history, preferences).
- Features are explainable by a path ("because you rated Inception 9").
- The model keeps growing (history and preferences were added in DA3 without changing existing structure).

## 2. How the DA2 relational design maps to the graph
| DA2 (Oracle tables) | DA3 (Neo4j) |
|---|---|
| Movie, Users, Genre, Actor, Director, Studio, Language, Country, AgeRating, StreamingPlatform, Awards | Nodes with the same names (Platform, Award...) |
| MovieGenre, MovieActor, MovieDirector, MoviePlatform, MovieKeyword (junction tables) | Plain relationships `IN_GENRE`, `ACTED_IN`, `DIRECTED`, `AVAILABLE_ON`, `HAS_KEYWORD` (no tables, no composite keys) |
| Review (UserID, MovieID, Rating, Comment, Date, Likes) | `(:User)-[:RATED {rating, comment, reviewDate, likes}]->(:Movie)` |
| Watchlist | `(:User)-[:WATCHLISTED {status, addedDate}]->(:Movie)` |
| Recommendation | `(:User)-[:RECOMMENDED {score, reason, date}]->(:Movie)` (or computed live) |
| Foreign keys (LanguageID, CountryID, AgeID, StudioID in Movie) | Relationships `SPOKEN_IN`, `ORIGINATES_FROM`, `RESTRICTED_BY`, `PRODUCED_BY` |
| PRIMARY KEY / UNIQUE | Uniqueness constraints |
| CHECK constraints (rating 0-10, status list) | Guards inside write queries + backend validation (Community Edition limitation) |
| View MovieRatings (AVG) | Stored `avgRating` / `ratingCount`, updated in the same transaction as each rating |
| New: viewing history, genre preferences | `WATCHED` and `PREFERS` relationships added with no migration of existing data |

## 3. Same question in both worlds: "recommend movies liked by users who share my taste"
SQL (DA2-style schema): a self-join of Review, then a join back through the peers' reviews, with an anti-join to exclude seen movies.
```sql
WITH peers AS (
  SELECT r2.UserID AS PeerID, COUNT(*) AS shared
  FROM Review r1
  JOIN Review r2 ON r1.MovieID = r2.MovieID AND r2.UserID <> r1.UserID
  WHERE r1.UserID = :uid AND r1.Rating >= 8 AND r2.Rating >= 8
  GROUP BY r2.UserID)
SELECT m.Title, SUM(p.shared * r3.Rating) AS score
FROM peers p
JOIN Review r3 ON r3.UserID = p.PeerID AND r3.Rating >= 8
JOIN Movie m ON m.MovieID = r3.MovieID
WHERE NOT EXISTS (SELECT 1 FROM Review x WHERE x.UserID = :uid AND x.MovieID = r3.MovieID)
GROUP BY m.Title
ORDER BY score DESC;
```
Cypher (`recommendations.collaborative`):
```cypher
MATCH (u:User {userId: $userId})-[r1:RATED]->(:Movie)<-[r2:RATED]-(peer:User)
WHERE peer <> u AND r1.rating >= 8 AND r2.rating >= 8
WITH u, peer, count(*) AS shared
MATCH (peer)-[r3:RATED]->(m:Movie)
WHERE r3.rating >= 8 AND NOT (u)-[:RATED|WATCHED]->(m)
RETURN m.title, sum(shared * r3.rating) AS score ORDER BY score DESC
```
The Cypher reads like the sentence. Adding "also consider genres, keywords and preferences" in SQL means more joins across junction tables; in Cypher it means more pattern segments (`recommendations.hybrid`).

## 4. Advantages for this use case
1. **Traversal instead of joins.** Neo4j follows stored relationship pointers (index-free adjacency), so the work done depends on the part of the graph visited rather than on joining whole tables. For deep or repeated joins this scales better as data grows. (At the coursework dataset size both systems answer instantly; the advantage is expressiveness and growth behaviour, not a measured speed-up here.)
2. **Natural model.** The graph drawn in the ER diagram is the graph stored; no translation into junction tables.
3. **Graph-only queries are easy:** shortest path between two actors (`demo.shortestPathActors`), co-actor pairs, taste overlap between users (`demo.userTasteOverlap`).
4. **Flexible schema evolution.** New relationship types (WATCHED, PREFERS) were added without altering existing structures.
5. **Explainable recommendations** come from the matched path.
6. **Built-in full-text search** (`movie_search`, Lucene) for ranked and fuzzy title/description search.

## 5. Honest trade-offs
- Weaker than a relational database for heavy aggregate reporting and for strict declarative constraints; Community Edition lacks property-existence constraints, so some rules live in queries and the backend.
- Fewer developers know Cypher; the query catalogue and tests exist to reduce that cost.
- A production system would often keep transactional/reporting data in a relational store and use the graph for recommendations (polyglot persistence).
- Recommendations are computed on demand; large deployments would cache or precompute them.

## 6. Why not the other options in the assignment list
- Column-family (Cassandra/ScyllaDB): excellent write scale, but multi-hop relationship queries are not its strength.
- Vector database: good for embedding similarity, but needs an embedding pipeline and does not model relationships or explanations.
- Time-series: the data is not primarily time-stamped measurements.
- Search engine: strong for text search, weaker for relationship traversal.
- Distributed SQL / NewSQL: same relational join model as DA2, with scale benefits that this project does not need.
