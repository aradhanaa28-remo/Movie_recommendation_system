# CineMatch: A Movie Recommendation System

## Abstract
CineMatch is a web-based movie recommendation system that enables users to browse, search and review movies. The application uses Neo4j, a graph database, to represent movies and their related entities as connected data, and exposes this data through a REST API built with Node.js and Express.

## Objectives
- To provide a simple interface for discovering movies.
- To model movie data and its relationships using a graph database.
- To offer recommendations based on genre and rating.

## Features
- Searching of movies by title
- Filtering by genre and sorting by rating, year or title
- Genre-based and top-rated recommendations
- Viewing and submission of movie reviews
- Retrieval of movie awards through the API

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | Neo4j (Cypher Query Language) |

## Project Structure

```
frontend/   User interface
backend/    REST API server
db/         Migrations, seed data, queries and tests
docs/       Database documentation
```

## Installation and Execution

### Prerequisites
- Node.js
- Neo4j (through Docker or Neo4j Aura)

### Procedure
1. Create a `.env` file based on `.env.example` and enter the database credentials.
2. If using Docker, start the database:
   ```
   docker compose up -d
   ```
3. Initialize the database:
   ```
   cd db
   npm install
   npm run setup
   cd ..
   ```
4. Start the backend server:
   ```
   npm install
   node backend/server.js
   ```
5. Open `frontend/index.html` using the Live Server extension.

## Future Enhancements
- Integration of the hybrid recommendation queries with the application
- User authentication
- Watchlist management
