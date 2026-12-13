
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Film,
  Star,
  Clock,
  ArrowRight,
} from "lucide-react";

import { useBooking } from "../context/BookingContext";
import { apiRequest } from "../services/api";
import "../styles/MoviesHome.css";

function formatDuration(minutes) {
  if (!minutes) return "Duration unavailable";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours && remainingMinutes) {
    return `${hours}h ${remainingMinutes}m`;
  }

  if (hours) {
    return `${hours}h`;
  }

  return `${remainingMinutes}m`;
}

function getFirstGenre(genre) {
  if (!genre) return "Movie";

  return genre.split(/[•,]/)[0].trim();
}

function MoviesHome() {
  const navigate = useNavigate();
  const { setBooking } = useBooking();

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch movies from Spring Boot backend
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/movies");
        setMovies(Array.isArray(data) ? data : []);

      } catch (err) {
        console.error("Movie API error:", err);
        setError(
          "Unable to connect to the movie server. Please check your backend."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Select movie and update shared booking
  const handleSelectMovie = (movie) => {
  setBooking((previous) => ({
    ...previous,

    // Database movie ID — required to fetch real showtimes
    movieId: movie.id,

    movie: movie.title,
    movieSubtitle: movie.subtitle || "",
    movieGenre: movie.genre || "",
    movieRating: movie.rating,
    movieDuration: formatDuration(movie.durationMinutes),

    movieImage: movie.posterUrl,
    movieBackground: movie.backdropUrl || movie.posterUrl,

    showtimeId: null,
    screenId: null,
    screenName: "",
    cinemaId: null,
    cinema: "",
    city: "",
    showDateTime: null,
    date: "",
    day: "",
    time: "",
    price: 0,
    seats: [],
    seatIds: [],
    totalAmount: 0,
    bookingReference: "",
    confirmed: false,
  }));

  navigate("/movie");
};

  return (
    <main className="movies-home">

      {/* Header */}
      <header className="movies-header">

        <div className="movies-brand">
          <div className="brand-icon">
            <Film size={23} />
          </div>

          <span>
            NEON<span className="brand-highlight">TIX</span>
          </span>
        </div>

        <div className="movies-header-label">
          YOUR CINEMA EXPERIENCE
        </div>

      </header>

      {/* Introduction */}
      <section className="movies-intro">

        <p className="movies-eyebrow">NOW SHOWING</p>

        <h1>
          Find your next <span>movie.</span>
        </h1>

        <p className="movies-description">
          Discover amazing stories and book your perfect cinema experience.
        </p>

      </section>

      {/* Movie Collection */}
      <section className="movies-collection">

        <div className="collection-heading">

          <div>
            <h2>Popular Movies</h2>
            <p>Choose a movie to continue</p>
          </div>

          {!loading && !error && (
            <span className="movie-count">
              {movies.length} MOVIES
            </span>
          )}

        </div>

        {/* Loading */}
        {loading && (
          <p className="movies-description">
            Loading movies...
          </p>
        )}

        {/* API Error */}
        {!loading && error && (
          <p className="movies-description">
            {error}
          </p>
        )}

        {/* Empty Collection */}
        {!loading && !error && movies.length === 0 && (
          <p className="movies-description">
            No movies available right now. Please check back later.
          </p>
        )}

        {/* Movies from MySQL */}
        {!loading && !error && movies.length > 0 && (

          <div className="movies-grid">

            {movies.map((movie) => (

              <article className="movie-card" key={movie.id}>

                <div className="movie-poster">

                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                  />

                  <div className="movie-rating">
                    <Star size={13} fill="currentColor" />
                    {movie.rating ?? "N/A"}
                  </div>

                  <button
                    className="movie-book-button"
                    onClick={() => handleSelectMovie(movie)}
                  >
                    Book Now
                    <ArrowRight size={16} />
                  </button>

                </div>

                <div className="movie-info">

                  <h3>{movie.title}</h3>

                  <p className="movie-subtitle">
                    {movie.subtitle || movie.genre}
                  </p>

                  <div className="movie-meta">

                    <span>
                      {getFirstGenre(movie.genre)}
                    </span>

                    <span className="meta-separator">
                      •
                    </span>

                    <span>
                      <Clock size={12} />
                      {formatDuration(movie.durationMinutes)}
                    </span>

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}

export default MoviesHome;
