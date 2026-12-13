
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  CalendarDays,
  ChevronRight,
  Star,
} from "lucide-react";

import { useBooking } from "../context/BookingContext";
import { apiRequest } from "../services/api";

function getDateKey(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDay(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    weekday: "short",
  });
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

function MovieDetails() {
  const navigate = useNavigate();
  const { booking, setBooking } = useBooking();

  const [showtimes, setShowtimes] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedShowtimeId, setSelectedShowtimeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const movieTitle = booking.movie || "Movie";
  const movieSubtitle = booking.movieSubtitle || "";

  const movieDates = useMemo(() => {
    const uniqueDates = new Map();

    showtimes.forEach((showtime) => {
      const key = getDateKey(showtime.showDateTime);

      if (key && !uniqueDates.has(key)) {
        uniqueDates.set(key, {
          key,
          day: formatDay(showtime.showDateTime),
          date: formatDate(showtime.showDateTime),
        });
      }
    });

    return Array.from(uniqueDates.values());
  }, [showtimes]);

  const availableTimes = useMemo(
    () =>
      showtimes.filter(
        (showtime) =>
          getDateKey(showtime.showDateTime) === selectedDate
      ),
    [showtimes, selectedDate]
  );

  const updateSelectedShowtime = (showtime) => {
    const date = new Date(showtime.showDateTime);

    setSelectedShowtimeId(showtime.id);

    setBooking((previous) => ({
      ...previous,

      showtimeId: showtime.id,
      movieId: showtime.movieId ?? previous.movieId,

      cinemaId: showtime.cinemaId,
      cinema: showtime.cinemaName,
      city: showtime.city,

      screenId: showtime.screenId,
      screenName: showtime.screenName,

      showDateTime: showtime.showDateTime,

      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),

      date: date.toLocaleDateString("en-IN", {
        day: "2-digit",
      }),

      time: formatTime(showtime.showDateTime),
      price: Number(showtime.ticketPrice || 0),

      seats: [],
      seatIds: [],
      confirmed: false,
    }));
  };

  // Retrieve real showtimes for the selected movie
  useEffect(() => {
    let isMounted = true;

    const fetchShowtimes = async () => {
      if (!booking.movieId) {
        setError("Movie ID is missing. Please select a movie again.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(
          `/showtimes/movie/${booking.movieId}`
        );

        const available = (Array.isArray(response) ? response : [])
          .filter(
            (item) =>
              item.active !== false &&
              item.id &&
              item.showDateTime
          )
          .sort(
            (a, b) =>
              new Date(a.showDateTime) -
              new Date(b.showDateTime)
          );

        if (!isMounted) return;

        setShowtimes(available);

        if (available.length === 0) {
          setSelectedDate("");
          setSelectedShowtimeId(null);
          setError("No upcoming showtimes are available for this movie.");
          return;
        }

        const existingSelection = available.find(
          (item) =>
            String(item.id) === String(booking.showtimeId)
        );

        const firstShowtime = existingSelection || available[0];

        setSelectedDate(getDateKey(firstShowtime.showDateTime));
        updateSelectedShowtime(firstShowtime);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load showtimes.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchShowtimes();

    return () => {
      isMounted = false;
    };
  }, [booking.movieId]);

  const handleDateSelection = (dateKey) => {
    setSelectedDate(dateKey);

    const firstShowtime = showtimes.find(
      (item) => getDateKey(item.showDateTime) === dateKey
    );

    if (firstShowtime) {
      updateSelectedShowtime(firstShowtime);
    }
  };

  const handleReservation = () => {
    if (!selectedShowtimeId) return;

    navigate("/seats");
  };

  return (
    <main className="movie-page">
      <div className="movie-container">

        <header className="top-bar">
          <span>9:41</span>
          <span>● ● ● ▰</span>
        </header>

        {/* Movie Information */}
        <section className="movie-hero">

          <img
            className="movie-poster"
            src={
              booking.movieBackground ||
              booking.movieImage ||
              "https://image.tmdb.org/t/p/w780/9Gtg2DzBhmYamXBS1hKAhiwbBKS.jpg"
            }
            alt={movieTitle}
          />

          <div className="poster-overlay"></div>

          <div className="movie-info">

            <span className="movie-tag">
              FEATURED MOVIE
            </span>

            <h1>{movieTitle.toUpperCase()}</h1>

            <h3>{movieSubtitle}</h3>

            <p>
              {booking.movieGenre ||
                "Action • Adventure • Fantasy"}
            </p>

            <div className="movie-details-meta">

              {booking.movieRating && (
                <span>
                  <Star size={14} fill="currentColor" />
                  {booking.movieRating}
                </span>
              )}

              {booking.movieDuration && (
                <span>
                  <Clock size={14} />
                  {booking.movieDuration}
                </span>
              )}

            </div>

            <button className="read-more">
              Movie Details <ChevronRight size={15} />
            </button>

          </div>
        </section>

        {/* Booking Section */}
        <section className="booking-section">

          <div className="section-heading">
            <CalendarDays size={18} />
            <h2>Select Date</h2>
          </div>

          {loading && (
            <p className="movies-description">
              Loading available dates...
            </p>
          )}

          {!loading && !error && (
            <div className="date-list">

              {movieDates.map((date) => (
                <button
                  key={date.key}
                  className={`date-card ${
                    selectedDate === date.key ? "active" : ""
                  }`}
                  onClick={() => handleDateSelection(date.key)}
                >
                  <span>{date.day}</span>
                  <strong>{date.date}</strong>
                </button>
              ))}

            </div>
          )}

          <div className="section-heading time-heading">
            <Clock size={18} />
            <h2>Select Time</h2>
          </div>

          {!loading && !error && (
            <div className="time-list">

              {availableTimes.map((showtime) => (
                <button
                  key={showtime.id}
                  className={`time-card ${
                    String(selectedShowtimeId) ===
                    String(showtime.id)
                      ? "active"
                      : ""
                  }`}
                  onClick={() => updateSelectedShowtime(showtime)}
                  title={`${showtime.cinemaName} - ${showtime.screenName}`}
                >
                  {formatTime(showtime.showDateTime)}
                </button>
              ))}

            </div>
          )}

          {selectedShowtimeId && !loading && !error && (
            <div className="section-heading">
              <span>
                {booking.cinema} · {booking.screenName}
                {" · ₹"}
                {booking.price}
              </span>
            </div>
          )}

          {error && (
            <p className="movies-description">
              {error}
            </p>
          )}

          <button
            className="reservation-button"
            onClick={handleReservation}
            disabled={loading || !selectedShowtimeId || Boolean(error)}
          >
            Reservation
            <ChevronRight size={20} />
          </button>

        </section>

        <footer className="movie-footer">
          MOVIE TICKET BOOKING
        </footer>

      </div>
    </main>
  );
}

export default MovieDetails;
