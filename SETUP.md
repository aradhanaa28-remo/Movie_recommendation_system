# Database Setup (for everyone on the team)

Prerequisites: Git, Docker Desktop (running), Node.js LTS.

```bash
# 1. In the repository root, create your private .env from the template
cp .env.example .env
#    edit .env: set NEO4J_PASSWORD (at least 8 characters). Never commit .env.

# 2. Start Neo4j
docker compose up -d
docker compose ps            # wait until it is running (about 30 seconds)

# 3. Install the db tooling, create the schema, load the data, run the tests
cd db
npm install
npm run setup                # = migrate + seed
npm test                     # every check should say PASS
```

Open the Neo4j Browser at http://localhost:7474 (connect URL `bolt://localhost:7687`, user `neo4j`, your password) and try:
```cypher
MATCH (m:Movie)-[:IN_GENRE]->(g:Genre) RETURN m, g LIMIT 25
```

## Everyday commands (run inside `db/`)
| Command | What it does |
|---|---|
| `npm run migrate` | Apply new migration files (safe to repeat) |
| `npm run seed` | Load/refresh sample data (safe to repeat) |
| `npm run setup` | migrate + seed |
| `npm test` | Full database test suite |
| `npm run reset` | DELETE ALL DATA (dev only), then run `npm run setup` |

Hard reset including the Docker volume: `docker compose down -v && docker compose up -d && (cd db && npm run setup)`.

## Using Neo4j Aura (cloud) instead of Docker
Set `NEO4J_URI=neo4j+s://<id>.databases.neo4j.io`, `NEO4J_USER`, `NEO4J_PASSWORD` in `.env`, then run the same `npm run setup`. Do not share the credentials file in the repo or in chat.

## Troubleshooting
| Symptom | Fix |
|---|---|
| `NEO4J_PASSWORD is not set` | Create `.env` in the repo root (not in `db/`) |
| `Cannot reach Neo4j` | Docker not running, container still starting, or wrong `NEO4J_URI` |
| `Unauthorized` | Password in `.env` differs from the one the volume was created with. `docker compose down -v` then start again |
| Tests fail after you edited data | `npm run reset && npm run setup && npm test` |
