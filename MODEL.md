# Graph Model

```mermaid
graph LR
  User -->|RATED rating, comment, reviewDate, likes| Movie
  User -->|WATCHLISTED status, addedDate| Movie
  User -->|WATCHED watchCount, progressPct, lastWatchedAt| Movie
  User -->|PREFERS weight| Genre
  User -->|RECOMMENDED score, reason, date| Movie
  Movie -->|IN_GENRE| Genre
  Actor -->|ACTED_IN billing| Movie
  Director -->|DIRECTED| Movie
  Movie -->|PRODUCED_BY| Studio
  Studio -->|BASED_IN| Country
  Movie -->|SPOKEN_IN| Language
  Movie -->|ORIGINATES_FROM| Country
  Movie -->|RESTRICTED_BY| AgeRating
  Movie -->|AVAILABLE_ON| Platform
  Movie -->|HAS_KEYWORD| Keyword
  Movie -->|RECEIVED won| Award
```

Reading guide: every arrow is a relationship stored directly in the database. A "join" in SQL becomes "follow the arrow".
To see the real graph, open http://localhost:7474 after setup and run:
`MATCH (m:Movie {title:"Inception"})-[r]-(n) RETURN m, r, n`
