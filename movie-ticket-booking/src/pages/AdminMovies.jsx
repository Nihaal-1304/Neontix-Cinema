import { useAuth } from "../context/AuthContext";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Film,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Save,
  RefreshCw,
  Clock,
  Star,
} from "lucide-react";

import { apiRequest } from "../services/api";
import "../styles/AdminMovies.css";

const EMPTY_FORM = {
  title: "",
  subtitle: "",
  genre: "",
  description: "",
  posterUrl: "",
  backdropUrl: "",
  rating: "",
  durationMinutes: "",
  language: "",
  releaseDate: "",
};

function AdminMovies() {
  const [movies, setMovies] = useState([]);
  const { logout } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch movies from backend
  const loadMovies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/movies");
      setMovies(Array.isArray(data) ? data : []);

    } catch (err) {
      console.error("Loading movies failed:", err);
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  // Add or update movie
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const movieData = {
        ...form,
        rating: form.rating === "" ? null : Number(form.rating),
        durationMinutes:
          form.durationMinutes === ""
            ? null
            : Number(form.durationMinutes),
        releaseDate: form.releaseDate || null,
      };

      const isEditing = editingId !== null;

      await apiRequest(
        isEditing ? `/movies/${editingId}` : "/movies",
        {
          method: isEditing ? "PUT" : "POST",
          body: JSON.stringify(movieData),
        }
      );

      setSuccess(
        isEditing
          ? "Movie updated successfully."
          : "Movie added successfully."
      );

      resetForm();
      await loadMovies();

    } catch (err) {
      console.error("Saving movie failed:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Edit movie
  const handleEdit = (movie) => {
    setEditingId(movie.id);

    setForm({
      title: movie.title || "",
      subtitle: movie.subtitle || "",
      genre: movie.genre || "",
      description: movie.description || "",
      posterUrl: movie.posterUrl || "",
      backdropUrl: movie.backdropUrl || "",
      rating: movie.rating ?? "",
      durationMinutes: movie.durationMinutes ?? "",
      language: movie.language || "",
      releaseDate: movie.releaseDate || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete movie using soft-delete API
  const handleDelete = async (movie) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${movie.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await apiRequest(`/movies/${movie.id}`, {
        method: "DELETE",
      });

      if (editingId === movie.id) {
        resetForm();
      }

      setSuccess("Movie removed successfully.");
      await loadMovies();

    } catch (err) {
      console.error("Deleting movie failed:", err);
      setError(err.message || "Unable to delete movie.");
    }
  };

  // Search movies
  const filteredMovies = movies.filter((movie) => {
    const searchText = search.toLowerCase();

    return (
      movie.title?.toLowerCase().includes(searchText) ||
      movie.genre?.toLowerCase().includes(searchText)
    );
  });

  return (
    <main className="admin-movies-page">

      <div className="admin-movies-container">

        {/* Header */}
        <header className="admin-movies-header">

          <Link to="/" className="admin-back-button">
            <ArrowLeft size={19} />
          </Link>

          <div className="admin-heading">
            <div className="admin-heading-icon">
              <Film size={23} />
            </div>

            <div>
              <h1>Movie Management</h1>
              <p>Manage your cinema collection</p>
            </div>
          </div>

          <span className="admin-label">ADMIN</span>

          <Link to="/admin/schedule" className="admin-schedule-link">Cinema & Showtimes</Link>

          <button
            type="button"
            onClick={() => {
                logout();
                window.location.replace("/admin/login");
            }}
            >
            Logout
            </button>

        </header>

        {/* Dashboard Summary */}
        <section className="admin-movie-summary">

          <div>
            <span>Total Movies</span>
            <strong>{movies.length}</strong>
          </div>

          <div>
            <span>Displayed Results</span>
            <strong>{filteredMovies.length}</strong>
          </div>

          <div>
            <span>Management</span>
            <strong>CRUD</strong>
          </div>

        </section>

        {/* Movie Form */}
        <section className="admin-movie-form-section">

          <div className="admin-section-heading">

            <div>
              <h2>
                {editingId ? "Edit Movie" : "Add New Movie"}
              </h2>

              <p>
                Enter the movie information below.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                className="admin-cancel-button"
                onClick={resetForm}
              >
                <X size={16} />
                Cancel
              </button>
            )}

          </div>

          <form
            className="admin-movie-form"
            onSubmit={handleSubmit}
          >

            <div className="admin-form-grid">

              <div className="admin-field">
                <label>Movie Title *</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter movie title"
                  required
                  maxLength={150}
                />
              </div>

              <div className="admin-field">
                <label>Subtitle</label>
                <input
                  type="text"
                  name="subtitle"
                  value={form.subtitle}
                  onChange={handleChange}
                  placeholder="Enter movie subtitle"
                  maxLength={200}
                />
              </div>

              <div className="admin-field">
                <label>Genre *</label>
                <input
                  type="text"
                  name="genre"
                  value={form.genre}
                  onChange={handleChange}
                  placeholder="Action, Adventure, Sci-Fi"
                  required
                  maxLength={100}
                />
              </div>

              <div className="admin-field">
                <label>Language</label>
                <input
                  type="text"
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                  placeholder="English"
                  maxLength={50}
                />
              </div>

              <div className="admin-field">
                <label>Rating (0–10)</label>
                <input
                  type="number"
                  name="rating"
                  value={form.rating}
                  onChange={handleChange}
                  placeholder="7.5"
                  min="0"
                  max="10"
                  step="0.1"
                />
              </div>

              <div className="admin-field">
                <label>Duration (Minutes)</label>
                <input
                  type="number"
                  name="durationMinutes"
                  value={form.durationMinutes}
                  onChange={handleChange}
                  placeholder="126"
                  min="1"
                />
              </div>

              <div className="admin-field">
                <label>Release Date</label>
                <input
                  type="date"
                  name="releaseDate"
                  value={form.releaseDate}
                  onChange={handleChange}
                />
              </div>

              <div className="admin-field">
                <label>Poster Image URL</label>
                <input
                  type="url"
                  name="posterUrl"
                  value={form.posterUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/poster.jpg"
                  maxLength={500}
                />
              </div>

              <div className="admin-field full-width">
                <label>Backdrop Image URL</label>
                <input
                  type="url"
                  name="backdropUrl"
                  value={form.backdropUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/backdrop.jpg"
                  maxLength={500}
                />
              </div>

              <div className="admin-field full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter movie description..."
                  rows={4}
                />
              </div>

            </div>

            <button
              type="submit"
              className="admin-save-button"
              disabled={saving}
            >
              {saving ? (
                <>
                  <RefreshCw size={17} />
                  Saving...
                </>
              ) : (
                <>
                  {editingId ? (
                    <Save size={17} />
                  ) : (
                    <Plus size={18} />
                  )}

                  {editingId ? "Update Movie" : "Add Movie"}
                </>
              )}
            </button>

          </form>

        </section>

        {/* Messages */}
        {error && (
          <div className="admin-message error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="admin-message success-message">
            {success}
          </div>
        )}

        {/* Movie List */}
        <section className="admin-movie-list-section">

          <div className="admin-section-heading">

            <div>
              <h2>Movie Collection</h2>
              <p>View and manage your existing movies.</p>
            </div>

            <button
              type="button"
              className="admin-refresh-button"
              onClick={loadMovies}
              disabled={loading}
            >
              <RefreshCw size={16} />
            </button>

          </div>

          {/* Search */}
          <div className="admin-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search movies by title or genre..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {loading ? (
            <p className="admin-empty-message">
              Loading movies...
            </p>
          ) : filteredMovies.length === 0 ? (
            <p className="admin-empty-message">
              {search
                ? "No matching movies found."
                : "No movies available. Add your first movie above."}
            </p>
          ) : (

            <div className="admin-movie-list">

              {filteredMovies.map((movie) => (

                <article
                  className="admin-movie-card"
                  key={movie.id}
                >

                  <img
                    className="admin-movie-poster"
                    src={
                      movie.posterUrl ||
                      "https://placehold.co/100x140/211035/ffffff?text=Movie"
                    }
                    alt={movie.title}
                  />

                  <div className="admin-movie-details">

                    <h3>{movie.title}</h3>

                    <p>{movie.subtitle || movie.genre}</p>

                    <div className="admin-movie-meta">

                      <span>
                        <Star size={13} fill="currentColor" />
                        {movie.rating ?? "N/A"}
                      </span>

                      <span>
                        <Clock size={13} />
                        {movie.durationMinutes
                          ? `${movie.durationMinutes} min`
                          : "N/A"}
                      </span>

                    </div>

                    <small>Movie ID: #{movie.id}</small>

                  </div>

                  <div className="admin-movie-actions">

                    <button
                      type="button"
                      className="edit-movie-button"
                      onClick={() => handleEdit(movie)}
                      aria-label={`Edit ${movie.title}`}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      className="delete-movie-button"
                      onClick={() => handleDelete(movie)}
                      aria-label={`Delete ${movie.title}`}
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

      </div>

    </main>
  );
}

export default AdminMovies;
