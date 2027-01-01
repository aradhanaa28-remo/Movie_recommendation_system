
const API_URL = "http://localhost:4000/api";
const $ = id => document.getElementById(id);

let movies = [];
let reviews = [];

const posterData = {
  "Inception": {
    poster: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    color: "#49336b", symbol: "◈"
  },
  "Interstellar": {
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    color: "#243f64", symbol: "✦"
  },
  "The Dark Knight": {
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    color: "#563b32", symbol: "⚡"
  },
  "Parasite": {
    poster: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    color: "#365b4a", symbol: "◉"
  },
  "La La Land": {
    poster: "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    color: "#8b466e", symbol: "♫"
  },
  "The Shawshank Redemption": {
    poster: "https://image.tmdb.org/t/p/w500/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg",
    color: "#71543c", symbol: "▤"
  },
  "Spider-Man: Into the Spider-Verse": {
    poster: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    color: "#8c354d", symbol: "🕸"
  },
  "Gladiator": {
    poster: "https://image.tmdb.org/t/p/w500/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg",
    color: "#80542e", symbol: "⚔"
  },
  "The Matrix": {
    poster: "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    color: "#245c4b", symbol: "⌘"
  },
  "Titanic": {
    poster: "https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg",
    color: "#315a79", symbol: "❋"
  },
  "Joker": {
    poster: "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
    color: "#79502d", symbol: "♠"
  },
  "Shutter Island": {
    poster: "https://image.tmdb.org/t/p/w500/kve20tXwUZpu4GUX8l6X7Z4jmL6.jpg",
    color: "#344d65", symbol: "◌"
  }
};

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function normaliseMovie(movie) {
  const title = movie.title || "Untitled movie";
  const fallback = posterData[title] || {};
  const genres = Array.isArray(movie.genres)
    ? movie.genres.filter(Boolean)
    : [];
  const languages = Array.isArray(movie.languages)
    ? movie.languages.filter(Boolean)
    : movie.language ? [movie.language] : [];

  return {
    id: String(movie.movieId),
    title,
    genres,
    genre: genres[0] || "Uncategorised",
    languages,
    year: Number(movie.releaseYear) || 0,
    rating: Number(movie.avgRating) || 0,
    imdbRating: Number(movie.imdbRating) || 0,
    ratingCount: Number(movie.ratingCount) || 0,
    description: movie.description || "",
    duration: Number(movie.duration) || 0,
    poster: movie.posterUrl || fallback.poster || "",
    symbol: fallback.symbol || "🎬",
    color: fallback.color || "#34465e"
  };
}

async function loadMovies() {
  try {
    const response = await fetch(`${API_URL}/movies`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    movies = (data.movies || []).map(normaliseMovie);

    updateGenreOptions();
    updateLanguageOptions();
    updateYearOptions();
    renderReviewOptions();
    refreshDisplay();

    console.log("CineMatch movies loaded:", movies.length);
  } catch (error) {
    console.error("Could not load movies:", error);
    $("movie-grid").innerHTML = `
      <p class="muted">
        Could not load movies. Check that the backend is running
        and refresh this page.
      </p>`;
  }
}

async function loadReviews() {
  try {
    const response = await fetch(`${API_URL}/reviews`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    reviews = data.reviews || [];
    refreshDisplay();
  } catch (error) {
    console.error("Could not load reviews:", error);
    $("review-status").textContent =
      "Could not load reviews from the database.";
  }
}

function updateGenreOptions() {
  const select = $("genre-filter");
  const favorite = $("favorite-genre");
  const oldGenre = select.value;
  const oldFavorite = favorite.value;

  const genres = [...new Set(movies.flatMap(movie => movie.genres))].sort();

  select.innerHTML =
    '<option value="All">All genres</option>' +
    genres.map(genre =>
      `<option value="${escapeHTML(genre)}">${escapeHTML(genre)}</option>`
    ).join("");

  favorite.innerHTML = genres.map(genre =>
    `<option value="${escapeHTML(genre)}">${escapeHTML(genre)}</option>`
  ).join("");

  if (genres.includes(oldGenre)) select.value = oldGenre;
  if (genres.includes(oldFavorite)) favorite.value = oldFavorite;
}

function updateLanguageOptions() {
  const select = $("language-filter");
  const oldLanguage = select.value;

  const languages = [...new Set(
    movies.flatMap(movie => movie.languages).filter(Boolean)
  )].sort();

  select.innerHTML =
    '<option value="All">All languages</option>' +
    languages.map(language =>
      `<option value="${escapeHTML(language)}">${escapeHTML(language)}</option>`
    ).join("");

  if (languages.includes(oldLanguage)) select.value = oldLanguage;
}

function updateYearOptions() {
  const select = $("year-filter");
  const oldYear = select.value;

  const years = [...new Set(
    movies.map(movie => movie.year).filter(year => year > 0)
  )].sort((a, b) => b - a);

  select.innerHTML =
    '<option value="All">All release years</option>' +
    years.map(year =>
      `<option value="${year}">${year} and later</option>`
    ).join("");

  if (years.includes(Number(oldYear))) select.value = oldYear;
}

function getAverageRating(movie) {
  const userRatings = reviews.filter(
    review => String(review.movieId) === movie.id
  );

  if (userRatings.length === 0) return movie.rating.toFixed(1);

  const databaseCount = Math.max(movie.ratingCount, 1);
  const userTotal = userRatings.reduce(
    (sum, review) => sum + Number(review.rating), 0
  );

  return (
    (movie.rating * databaseCount + userTotal) /
    (databaseCount + userRatings.length)
  ).toFixed(1);
}

function movieCard(movie) {
  const genreText = movie.genres.length
    ? movie.genres.join(", ")
    : "Genre unavailable";

  const posterContent = movie.poster
    ? `
      <img class="poster-image"
        src="${escapeHTML(movie.poster)}"
        alt="${escapeHTML(movie.title)} poster"
        loading="lazy"
        onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
      <div class="poster-fallback" style="display:none">
        <span class="poster-symbol">${movie.symbol}</span>
        <div class="poster-title">${escapeHTML(movie.title)}</div>
      </div>`
    : `
      <div class="poster-fallback">
        <span class="poster-symbol">${movie.symbol}</span>
        <div class="poster-title">${escapeHTML(movie.title)}</div>
      </div>`;

  return `
    <article class="movie-card" data-movie="${escapeHTML(movie.id)}"
      tabindex="0" role="button"
      aria-label="View details for ${escapeHTML(movie.title)}"
      style="cursor:pointer">
      <div class="poster"
        style="background:linear-gradient(145deg,${movie.color},#10101a 90%)">
        ${posterContent}
        <span class="poster-tag">${escapeHTML(movie.genre)}</span>
      </div>

      <div class="card-body">
        <h3 class="card-title">${escapeHTML(movie.title)}</h3>
        <p class="card-meta">
          ${escapeHTML(genreText)} · ${movie.year || "Year unavailable"} ·
          ${escapeHTML(movie.languages.join(", ") || "Language unavailable")}
        </p>

        <div class="card-bottom">
          <span class="rating">★ ${getAverageRating(movie)}</span>
          <button class="small-button" data-review="${escapeHTML(movie.id)}"
            type="button">Rate / Review</button>
        </div>
        <p class="muted">Click to view movie details and awards</p>
      </div>
    </article>`;
}

function renderMovies(list, containerId) {
  $(containerId).innerHTML = list.map(movieCard).join("");
}

function renderBrowseMovies() {
  const query = $("search-input").value.trim().toLowerCase();
  const genre = $("genre-filter").value;
  const language = $("language-filter").value;
  const year = $("year-filter").value;
  const sort = $("sort-filter").value;

  let result = movies.filter(movie => {
    const matchesTitle = movie.title.toLowerCase().includes(query);
    const matchesGenre = genre === "All" || movie.genres.includes(genre);
    const matchesLanguage =
      language === "All" || movie.languages.includes(language);
    const matchesYear = year === "All" || movie.year >= Number(year);

    return matchesTitle && matchesGenre && matchesLanguage && matchesYear;
  });

  if (sort === "rating") {
    result.sort((a, b) =>
      Number(getAverageRating(b)) - Number(getAverageRating(a))
    );
  } else if (sort === "year") {
    result.sort((a, b) => b.year - a.year);
  } else if (sort === "title") {
    result.sort((a, b) => a.title.localeCompare(b.title));
  }

  renderMovies(result, "movie-grid");
  $("movie-count").textContent = `${result.length} movies`;
  $("empty-message").hidden = result.length !== 0;
}

function renderRecommendations() {
  if (!movies.length) return;

  const genre = $("favorite-genre").value;
  const genreMovies = movies.filter(movie => movie.genres.includes(genre));

  renderMovies(genreMovies, "genre-recommendations");

  const topMovies = [...movies]
    .filter(movie => movie.rating >= 8.5)
    .sort((a, b) =>
      Number(getAverageRating(b)) - Number(getAverageRating(a))
    )
    .slice(0, 4);

  renderMovies(topMovies, "top-recommendations");
}

function renderReviewOptions() {
  $("review-movie").innerHTML = movies.map(movie =>
    `<option value="${escapeHTML(movie.id)}">${escapeHTML(movie.title)}</option>`
  ).join("");
}

function renderReviews() {
  const list = $("review-list");

  if (!reviews.length) {
    list.innerHTML =
      '<p class="muted">No reviews yet. Be the first to share one!</p>';
    return;
  }

  list.innerHTML = reviews.map(review => `
    <article class="review-card">
      <h4>${escapeHTML(review.movieTitle)}</h4>
      <span class="rating">
        ${"★".repeat(Number(review.rating))}
        ${"☆".repeat(5 - Number(review.rating))}
      </span>
      <p>${escapeHTML(review.text)}</p>
      ${review.createdAt
        ? `<small>${escapeHTML(new Date(review.createdAt).toLocaleString())}</small>`
        : ""}
    </article>
  `).join("");
}

function refreshDisplay() {
  renderBrowseMovies();
  renderRecommendations();
  renderReviews();
}

// Create a movie details popup without changing index.html.
function createMovieModal() {
  if ($("movie-details-modal")) return;

  const modal = document.createElement("div");
  modal.id = "movie-details-modal";
  modal.hidden = true;

  modal.innerHTML = `
    <div class="movie-modal-backdrop" data-close-modal="true">
      <section class="movie-modal-panel" role="dialog"
        aria-modal="true" aria-labelledby="modal-movie-title">
        <button type="button" class="movie-modal-close"
          data-close-modal="true" aria-label="Close">&times;</button>
        <div id="movie-modal-content">
          <p>Loading movie details...</p>
        </div>
      </section>
    </div>`;

  const style = document.createElement("style");
  style.textContent = `
    #movie-details-modal {
      position:fixed; inset:0; z-index:9999;
    }
    #movie-details-modal[hidden] { display:none; }
    .movie-modal-backdrop {
      position:absolute; inset:0; overflow-y:auto;
      display:flex; align-items:center; justify-content:center;
      padding:20px; background:rgba(0,0,0,.78);
    }
    .movie-modal-panel {
      position:relative; width:min(760px,100%); max-height:90vh;
      overflow-y:auto; padding:28px; border-radius:18px;
      background:#171923; color:#f5f5f5;
      border:1px solid #393b4a; box-shadow:0 20px 70px #0008;
    }
    .movie-modal-close {
      position:sticky; top:0; float:right; z-index:1;
      width:38px; height:38px; border:0; border-radius:50%;
      background:#303342; color:white; font-size:28px; cursor:pointer;
    }
    .movie-detail-layout {
      display:grid; grid-template-columns:180px 1fr;
      gap:24px; margin-top:12px;
    }
    .movie-detail-poster {
      width:100%; border-radius:12px; object-fit:cover;
    }
    .movie-detail-description { line-height:1.65; color:#d2d3dc; }
    .movie-award {
      margin-top:12px; padding:14px; border-radius:12px;
      background:#242735; border:1px solid #414354;
    }
    .movie-award h4 { margin:0 0 8px; }
    .movie-award p { margin:5px 0; }
    .award-heading { margin-top:28px; }
    @media(max-width:560px) {
      .movie-modal-panel { padding:18px; }
      .movie-detail-layout { grid-template-columns:1fr; }
      .movie-detail-poster { max-width:180px; }
    }`;

  document.head.appendChild(style);
  document.body.appendChild(modal);

  modal.addEventListener("click", event => {
    if (event.target.dataset.closeModal === "true") closeMovieModal();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMovieModal();
  });
}

function closeMovieModal() {
  const modal = $("movie-details-modal");
  if (modal) modal.hidden = true;
}

async function openMovieDetails(movieId) {
  const movie = movies.find(item => item.id === String(movieId));
  if (!movie) return;

  createMovieModal();

  const modal = $("movie-details-modal");
  const content = $("movie-modal-content");

  modal.hidden = false;
  content.innerHTML = "<p>Loading movie details and awards...</p>";

  let awards = [];
  let awardError = false;

  try {
    const response = await fetch(
      `${API_URL}/movies/${encodeURIComponent(movie.id)}/awards`
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    awards = data.awards || [];
  } catch (error) {
    console.error("Could not load awards:", error);
    awardError = true;
  }

  if (modal.hidden) return;

  const awardHTML = awardError
    ? `<p class="muted">Awards could not be loaded. Please try again.</p>`
    : awards.length
      ? awards.map(award => `
          <article class="movie-award">
            <h4>🏆 ${escapeHTML(award.name || "Award")}</h4>
            <p><strong>Category:</strong>
              ${escapeHTML(award.category || "Not specified")}</p>
            <p><strong>Year:</strong>
              ${escapeHTML(award.year ?? "Not specified")}</p>
            <p><strong>Organization:</strong>
              ${escapeHTML(award.organization || "Not specified")}</p>
          </article>
        `).join("")
      : `<p class="muted">No awards are currently linked to this movie in the database.</p>`;

  const posterHTML = movie.poster
    ? `<img class="movie-detail-poster"
        src="${escapeHTML(movie.poster)}"
        alt="${escapeHTML(movie.title)} poster">`
    : `<div class="poster-fallback">
        <span class="poster-symbol">${movie.symbol}</span>
        <div class="poster-title">${escapeHTML(movie.title)}</div>
      </div>`;

  content.innerHTML = `
    <div class="movie-detail-layout">
      <div>${posterHTML}</div>
      <div>
        <h2 id="modal-movie-title">${escapeHTML(movie.title)}</h2>
        <p>${movie.year || "Year unavailable"} ·
          ${movie.duration ? `${movie.duration} minutes · ` : ""}
          ${escapeHTML(movie.languages.join(", ") || "Language unavailable")}</p>
        <p><strong>Genres:</strong>
          ${escapeHTML(movie.genres.join(", ") || "Not specified")}</p>
        <p><strong>Rating:</strong> ★ ${getAverageRating(movie)}
          ${movie.imdbRating ? ` · IMDb ${movie.imdbRating}` : ""}</p>
        <p class="movie-detail-description">
          ${escapeHTML(movie.description || "No description available.")}
        </p>
      </div>
    </div>
    <h3 class="award-heading">🏆 Awards and Recognition</h3>
    ${awardHTML}
  `;
}

function openReviewForm(movieId) {
  $("review-movie").value = String(movieId);
  $("reviews").scrollIntoView({ behavior: "smooth" });
  $("review-text").focus({ preventScroll: true });
}

function handleMovieClick(event) {
  const reviewButton = event.target.closest("[data-review]");

  if (reviewButton) {
    event.preventDefault();
    event.stopPropagation();
    openReviewForm(reviewButton.dataset.review);
    return;
  }

  const card = event.target.closest("[data-movie]");
  if (card) openMovieDetails(card.dataset.movie);
}

$("movie-grid").addEventListener("click", handleMovieClick);
$("genre-recommendations").addEventListener("click", handleMovieClick);
$("top-recommendations").addEventListener("click", handleMovieClick);

for (const containerId of [
  "movie-grid",
  "genre-recommendations",
  "top-recommendations"
]) {
  $(containerId).addEventListener("keydown", event => {
    const card = event.target.closest("[data-movie]");

    if (
      card &&
      (event.key === "Enter" || event.key === " ") &&
      !event.target.closest("button")
    ) {
      event.preventDefault();
      openMovieDetails(card.dataset.movie);
    }
  });
}

$("search-input").addEventListener("input", renderBrowseMovies);
$("genre-filter").addEventListener("change", renderBrowseMovies);
$("language-filter").addEventListener("change", renderBrowseMovies);
$("year-filter").addEventListener("change", renderBrowseMovies);
$("sort-filter").addEventListener("change", renderBrowseMovies);
$("recommend-button").addEventListener("click", renderRecommendations);
$("favorite-genre").addEventListener("change", renderRecommendations);

$("review-form").addEventListener("submit", async event => {
  event.preventDefault();

  const movieId = $("review-movie").value;
  const movie = movies.find(item => item.id === String(movieId));
  const rating = Number($("review-rating").value);
  const text = $("review-text").value.trim();

  if (
    !movie ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    !text ||
    text.length > 300
  ) {
    $("review-status").textContent =
      "Please enter a valid rating and review.";
    return;
  }

  const submitButton = $("review-form").querySelector(
    'button[type="submit"]'
  );

  if (submitButton) submitButton.disabled = true;
  $("review-status").textContent = "Saving your review...";

  try {
    const response = await fetch(
      `${API_URL}/movies/${encodeURIComponent(movieId)}/reviews`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, text })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not save review");
    }

    $("review-status").textContent =
      "Your review has been saved to the database.";

    $("review-text").value = "";

    await loadReviews();
    $("review-movie").value = movieId;
  } catch (error) {
    console.error("Review submission failed:", error);
    $("review-status").textContent =
      error.message || "Could not save the review. Please try again.";
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

async function startCineMatch() {
  await loadMovies();
  await loadReviews();
}

startCineMatch();
