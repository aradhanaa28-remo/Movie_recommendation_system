
'use strict';

const express = require('express');
const cors = require('cors');
const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const neo4j = require('neo4j-driver');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://127.0.0.1:5500'
}));

app.use(express.json());

const uri = process.env.NEO4J_URI;
const user = process.env.NEO4J_USER || 'neo4j';
const password = process.env.NEO4J_PASSWORD;
const database = process.env.NEO4J_DATABASE || 'neo4j';

if (!uri || !password) {
    console.error('Missing Neo4j connection details in .env');
    process.exit(1);
}

const driver = neo4j.driver(
    uri,
    neo4j.auth.basic(user, password),
    { disableLosslessIntegers: true }
);

app.get('/api/health', async (req, res) => {
    const session = driver.session({ database });

    try {
        await session.run('RETURN 1 AS result');

        res.json({
            status: 'ok',
            database: 'connected'
        });
    } catch (error) {
        console.error('Health check failed:', error.message);
        res.status(500).json({
            status: 'error',
            message: 'Database connection failed'
        });
    } finally {
        await session.close();
    }
});

// Get all movies, genres and languages
app.get('/api/movies', async (req, res) => {
    const session = driver.session({ database });

    try {
        const result = await session.run(`
            MATCH (m:Movie)

            OPTIONAL MATCH (m)-[:IN_GENRE]->(g:Genre)

            WITH m, collect(DISTINCT g.name) AS genres

            OPTIONAL MATCH (m)-[:SPOKEN_IN]->(l:Language)

            WITH m, genres, collect(DISTINCT l.name) AS languages

            RETURN
                m.movieId AS movieId,
                m.title AS title,
                m.releaseYear AS releaseYear,
                m.description AS description,
                m.duration AS duration,
                m.imdbRating AS imdbRating,
                m.posterUrl AS posterUrl,
                m.avgRating AS avgRating,
                m.ratingCount AS ratingCount,
                genres,
                languages

            ORDER BY title
            LIMIT 100
        `);

        const movies = result.records.map(record => ({
            movieId: record.get('movieId'),
            title: record.get('title'),
            releaseYear: record.get('releaseYear'),
            description: record.get('description'),
            duration: record.get('duration'),
            imdbRating: record.get('imdbRating'),
            posterUrl: record.get('posterUrl'),
            avgRating: record.get('avgRating'),
            ratingCount: record.get('ratingCount'),
            genres: (record.get('genres') || []).filter(Boolean),
            languages: (record.get('languages') || []).filter(Boolean)
        }));

        res.json({ count: movies.length, movies });
    } catch (error) {
        console.error('Movie fetch failed:', error.message);
        res.status(500).json({ error: 'Failed to fetch movies' });
    } finally {
        await session.close();
    }
});

// Get awards belonging to one movie
app.get('/api/movies/:movieId/awards', async (req, res) => {
    const session = driver.session({ database });

    try {
        const result = await session.run(`
            MATCH (m:Movie)
            WHERE toString(m.movieId) = $movieId

            OPTIONAL MATCH (m)-[:RECEIVED]->(a:Award)

            RETURN
                m.title AS movieTitle,
                collect(
                    DISTINCT CASE
                        WHEN a IS NULL THEN null
                        ELSE {
                            awardId: a.awardId,
                            name: a.name,
                            category: a.category,
                            year: a.year,
                            organization: a.organization
                        }
                    END
                ) AS awards
        `, {
            movieId: String(req.params.movieId)
        });

        if (result.records.length === 0) {
            return res.status(404).json({
                error: 'Movie not found'
            });
        }

        const record = result.records[0];

        res.json({
            movieTitle: record.get('movieTitle'),
            awards: (record.get('awards') || [])
                .filter(Boolean)
                .map(award => ({
                    awardId: award.awardId,
                    name: award.name,
                    category: award.category,
                    year: award.year,
                    organization: award.organization
                }))
        });
    } catch (error) {
        console.error('Award fetch failed:', error.message);
        res.status(500).json({ error: 'Failed to fetch awards' });
    } finally {
        await session.close();
    }
});

// Get all reviews stored in Neo4j
app.get('/api/reviews', async (req, res) => {
    const session = driver.session({ database });

    try {
        const result = await session.run(`
            MATCH (m:Movie)<-[:REVIEWS]-(r:Review)

            RETURN
                toString(m.movieId) AS movieId,
                m.title AS movieTitle,
                r.rating AS rating,
                r.text AS text,
                toString(r.createdAt) AS createdAt

            ORDER BY r.createdAt DESC
        `);

        const reviews = result.records.map(record => ({
            movieId: record.get('movieId'),
            movieTitle: record.get('movieTitle'),
            rating: record.get('rating'),
            text: record.get('text'),
            createdAt: record.get('createdAt')
        }));

        res.json({ reviews });
    } catch (error) {
        console.error('Review fetch failed:', error.message);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    } finally {
        await session.close();
    }
});

// Get reviews for one movie
app.get('/api/movies/:movieId/reviews', async (req, res) => {
    const session = driver.session({ database });

    try {
        const result = await session.run(`
            MATCH (m:Movie)<-[:REVIEWS]-(r:Review)
            WHERE toString(m.movieId) = $movieId

            RETURN
                toString(m.movieId) AS movieId,
                m.title AS movieTitle,
                r.rating AS rating,
                r.text AS text,
                toString(r.createdAt) AS createdAt

            ORDER BY r.createdAt DESC
        `, {
            movieId: String(req.params.movieId)
        });

        res.json({
            reviews: result.records.map(record => ({
                movieId: record.get('movieId'),
                movieTitle: record.get('movieTitle'),
                rating: record.get('rating'),
                text: record.get('text'),
                createdAt: record.get('createdAt')
            }))
        });
    } catch (error) {
        console.error('Movie review fetch failed:', error.message);
        res.status(500).json({ error: 'Failed to fetch movie reviews' });
    } finally {
        await session.close();
    }
});

// Submit a review and store it in Neo4j
app.post('/api/movies/:movieId/reviews', async (req, res) => {
    const session = driver.session({ database });

    try {
        const rating = Number(req.body.rating);
        const text = typeof req.body.text === 'string'
            ? req.body.text.trim()
            : '';

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                error: 'Rating must be an integer from 1 to 5'
            });
        }

        if (!text || text.length > 300) {
            return res.status(400).json({
                error: 'Review must contain 1 to 300 characters'
            });
        }

        const result = await session.run(`
            MATCH (m:Movie)
            WHERE toString(m.movieId) = $movieId

            CREATE (r:Review {
                rating: $rating,
                text: $text,
                createdAt: datetime()
            })

            CREATE (m)<-[:REVIEWS]-(r)

            RETURN
                toString(m.movieId) AS movieId,
                m.title AS movieTitle,
                r.rating AS rating,
                r.text AS text,
                toString(r.createdAt) AS createdAt
        `, {
            movieId: String(req.params.movieId),
            rating,
            text
        });

        if (result.records.length === 0) {
            return res.status(404).json({
                error: 'Movie not found'
            });
        }

        const record = result.records[0];

        res.status(201).json({
            review: {
                movieId: record.get('movieId'),
                movieTitle: record.get('movieTitle'),
                rating: record.get('rating'),
                text: record.get('text'),
                createdAt: record.get('createdAt')
            }
        });
    } catch (error) {
        console.error('Review submission failed:', error.message);
        res.status(500).json({ error: 'Failed to save review' });
    } finally {
        await session.close();
    }
});

async function startServer() {
    try {
        await driver.verifyConnectivity();

        app.listen(PORT, () => {
            console.log(`CineMatch API running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Could not connect to Neo4j:', error.message);
        await driver.close();
        process.exit(1);
    }
}

async function shutdown() {
    await driver.close();
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
