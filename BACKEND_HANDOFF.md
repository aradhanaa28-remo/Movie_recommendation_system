# Backend Handoff: how to use the database correctly

## Connect
Env vars (root `.env`): `NEO4J_URI`, `NEO4J_USER`, `NEO4J_PASSWORD`, `NEO4J_DATABASE`.

Node/TypeScript (official `neo4j-driver` v5):
```js
const neo4j = require('neo4j-driver');
const driver = neo4j.driver(uri, neo4j.auth.basic(user, password), { disableLosslessIntegers: true });
// one driver for the whole app; close on shutdown
const session = driver.session({ database });
try { const res = await session.executeRead(tx => tx.run(cypher, params)); } finally { await session.close(); }
```
- **`disableLosslessIntegers: true` is required**, otherwise integers come back as `{low, high}` objects.
- Use `executeRead` for read queries and `executeWrite` for write queries (kind in each file header).
- JS numbers are sent as floats. The catalogue already wraps ids/skip/limit in `toInteger()`, so plain numbers are fine.

## Loading queries
Node: `const { getQuery } = require('<path>/db/queries'); const cypher = getQuery('movies.search');`
Any language: read `db/queries/<name>.cypher`, drop lines starting with `//`, pass the rest as the statement with a parameter map. Never build Cypher by string concatenation; always pass parameters.

## Rules
1. **Zero rows is a result, not an error.** For write queries it means "not found or invalid input" (documented in each header). Map to 404 or 400.
2. **Duplicate email:** `users.create` throws code `Neo.ClientError.Schema.ConstraintValidationFailed` -> HTTP 409.
3. **Never** return `passwordHash`. Only `users.findByEmail` returns it, for the login comparison.
4. Generate `userId` with `crypto.randomUUID()`. Hash passwords with bcrypt (cost 10+). Lower-casing the email is also done in the queries.
5. Convert `page`/`pageSize` to `skip`/`limit`. Cap `limit` at 50.
6. Pass `null` for unused filters. Convert empty strings from the query string to `null`.
7. Dates and datetimes already arrive as ISO strings.
8. Validate before calling the database: rating 0-10 step 0.5, status enum, `progressPct` 0-100, preference weights 0 < w <= 1, email format, password >= 8 characters.
9. Recommendation weights belong in backend config (defaults 0.5, 0.3, 0.1, 0.1) and are passed as parameters.
10. `ratings.upsert` / `ratings.delete` are single statements, so rating plus avgRating update is atomic. Do not split them.
11. Do not edit anything in `db/migrations` or `db/seed`. Need a schema change or a new query? See CHANGE_PROCESS.md.
12. Run `npm test` in `db/` after integration tests to prove the app did not corrupt data.

## Calling pattern example (GET /movies)
```js
const [row] = await read('movies.search', { q: null, genre: 'Drama', platform: null, language: null,
                                           yearFrom: null, yearTo: null, sort: 'rating', skip: 0, limit: 20 });
// row = { total: 9, items: [ { movieId, title, ... , genres: ['Drama'] } ] }
```
