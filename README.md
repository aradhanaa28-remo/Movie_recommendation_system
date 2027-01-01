# Database Documentation Index

Start with SETUP.md, then read in this order:

1. SETUP.md: run the database in 5 commands
2. CONVENTIONS.md: the fixed decisions (ids, dates, rating scale, sample data)
3. MODEL.md and DATA_DICTIONARY.md: what is stored
4. QUERY_CATALOGUE.md and `db/queries/`: every query, with parameters and return shapes
5. API_TO_QUERY_MAP.md: which query serves which endpoint and screen
6. BACKEND_HANDOFF.md: rules the backend must follow when calling the database
7. CHANGE_PROCESS.md: how to request changes
8. KNOWN_LIMITATIONS.md, COMPARATIVE_ANALYSIS.md, TEST_REPORT.md, HANDOVER_CHECKLIST.md

Movie Recommendation System

Project Overview

The Movie Recommendation System is a web-based application designed to help users discover movies based on their preferences. The platform allows users to search for movies and explore them using different filters such as language, genre, and release year.

The system also provides information about actors, movie details, user ratings, and reviews, making it easier for users to explore and choose movies.

Features

Movie Search: Search for movies using their titles.

Genre Filtering: Browse movies based on different genres.

Language Filtering: Filter movies according to language.

Year Filtering: Find movies based on their release year.

Actor Information: Explore actors associated with movies.

User Reviews: Users can view and submit movie reviews.

Rating System: Users can rate movies and view ratings.

Database Integration: Stores movie information, user details, ratings, and reviews.

Technologies Used

Frontend: HTML, CSS, JavaScript

Backend: Node.js

Database: SQL

Version Control: Git and GitHub

Project Structure

Movie_recommendation_system/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   └── server.js
│
├── db/
│   ├── Database scripts
│   ├── Queries
│   └── Seed data
│
├── docs/
│   └── Database documentation
│
├── package.json
├── package-lock.json
├── docker-compose.yml
├── .gitignore
├── .env.example
└── README.md

Installation and Setup

1. Clone the Repository

git clone https://github.com/aradhanaa28-remo/Movie_recommendation_system.git

2. Navigate to the Project Directory

cd Movie_recommendation_system

3. Install Dependencies

npm install

4. Configure Environment Variables

Create a .env file using .env.example and configure the required database and application settings.

5. Start the Application

Run the appropriate backend start command configured in package.json.

Future Enhancements

Implement personalized movie recommendations.

Add advanced search and filtering options.

Improve the user interface and experience.

Introduce watchlists and favourite movie collections.

Enhance recommendation accuracy based on user ratings and preferences.
