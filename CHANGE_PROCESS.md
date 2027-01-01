# Change Process (database owner controls `db/`)

1. Open an issue/message to the DB owner: what data is needed, which screen or endpoint needs it, and a suggested shape.
2. The DB owner adds a NEW migration `db/migrations/V00N__description.cypher` (never edits old ones) and/or a new query file in `db/queries/` with the full header (name, kind, purpose, params, returns, test-params, test-expect).
3. The DB owner updates DATA_DICTIONARY.md, QUERY_CATALOGUE.md (regenerate), API_TO_QUERY_MAP.md and the tests, runs `npm test`, and opens a PR.
4. Teammates pull the change and run `cd db && npm run migrate`.

Breaking changes (renaming a property, label or relationship) need agreement from the whole team before the migration is written.
Teammates and AI agents may write a proposal in `db/proposals/NNN-name.md` but must not change migrations, seed files or existing queries themselves.
