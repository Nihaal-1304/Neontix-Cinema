
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Ticket,
  Armchair,
  Film,
} from "lucide-react";

import { useBooking } from "../context/BookingContext";
import { apiRequest } from "../services/api";

import "../styles/BookingHistory.css";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function formatDate(value, options) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", options);
}

function formatTime(value) {
  if (!value) return "Time unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function BookingHistory() {
  const navigate = useNavigate();
  const { setBooking } = useBooking();

  const [bookingHistory, setBookingHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadBookings = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest("/bookings/my");

        if (isMounted) {
          setBookingHistory(
            Array.isArray(response) ? response : []
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load booking history.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      isMounted = false;
    };
  }, [reload]);

  const openTicket = (item) => {
    const showDateTime = item.showDateTime
      ? new Date(item.showDateTime)
      : null;

    const validShowDate =
      showDateTime && !Number.isNaN(showDateTime.getTime());

    const ticketData = {
      ...item,

      // Existing ticket page property names
      bookingId: item.id,
      movie: item.movieTitle,
      movieImage: item.posterUrl,
      movieBackground: item.posterUrl,
      cinema: item.cinemaName,

      day: validShowDate
        ? showDateTime.toLocaleDateString("en-IN", {
            weekday: "long",
          })
        : "",

      date: validShowDate
        ? showDateTime.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })
        : "",

      time: validShowDate ? formatTime(item.showDateTime) : "",

      price: Number(item.pricePerSeat || 0),
      totalAmount: Number(item.totalAmount || 0),
      bookedAt: item.createdAt,
    };

    setBooking(ticketData);
    navigate("/ticket");
  };

  return (
    <main className="history-page">
      <div className="history-container">

        <header className="history-header">
          <Link to="/" className="history-back">
            <ArrowLeft size={20} />
          </Link>

          <div>
            <h1>Booking History</h1>
            <p>Your previous movie bookings</p>
          </div>

          <Ticket size={24} color="#19ddc0" />
        </header>

        <section className="history-intro">
          <span>YOUR MOVIE JOURNEY</span>
          <h2>My Bookings</h2>
          <p>
            All your confirmed cinema tickets in one place.
          </p>
        </section>

        <section className="history-list">

          {loading ? (
            <div className="history-empty">
              <div className="empty-icon">
                <Ticket size={38} />
              </div>

              <h2>Loading Bookings...</h2>
              <p>Please wait while we fetch your bookings.</p>
            </div>
          ) : error ? (
            <div className="history-empty">
              <div className="empty-icon">
                <Film size={38} />
              </div>

              <h2>Unable to Load Bookings</h2>
              <p>{error}</p>

              <button
                className="browse-movies-button"
                onClick={() => setReload((value) => value + 1)}
              >
                Try Again
              </button>
            </div>
          ) : bookingHistory.length === 0 ? (
            <div className="history-empty">
              <div className="empty-icon">
                <Film size={38} />
              </div>

              <h2>No Bookings Yet</h2>

              <p>
                Your confirmed movie bookings will appear here.
              </p>

              <Link to="/" className="browse-movies-button">
                Explore Movies
              </Link>
            </div>
          ) : (
            <>
              <div className="history-count">
                <span>My Bookings</span>
                <strong>{bookingHistory.length}</strong>
              </div>

              {bookingHistory.map((item) => {
                const poster =
                  item.posterUrl ||
                  "https://image.tmdb.org/t/p/w500/9Gtg2DzBhmYamXBS1hKAhiwbBKS.jpg";

                const seats = item.seats || [];

                const totalAmount = Number(
                  item.totalAmount ??
                    seats.length * Number(item.pricePerSeat || 0)
                );

                const bookedDate = item.createdAt
                  ? formatDate(item.createdAt, {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "Previously booked";

                return (
                  <article
                    className="history-card"
                    key={item.id || item.bookingReference}
                  >
                    <div className="history-card-top">

                      <img
                        src={poster}
                        alt={item.movieTitle || "Movie poster"}
                        className="history-poster"
                      />

                      <div className="history-movie-info">

                        <span className="history-status">
                          {item.status || "CONFIRMED"}
                        </span>

                        <h3>{item.movieTitle}</h3>

                        <p>{item.movieSubtitle}</p>

                        <span className="history-booked-date">
                          Booked on {bookedDate}
                        </span>

                      </div>

                    </div>

                    <div className="history-divider"></div>

                    <div className="history-details">

                      <div>
                        <CalendarDays size={15} />
                        <span>
                          {formatDate(item.showDateTime, {
                            weekday: "short",
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <div>
                        <Clock size={15} />
                        <span>{formatTime(item.showDateTime)}</span>
                      </div>

                      <div>
                        <Armchair size={15} />
                        <span>
                          {seats.length > 0
                            ? seats.join(", ")
                            : "No seats"}
                        </span>
                      </div>

                      <div>
                        <Ticket size={15} />
                        <span>
                          {item.cinemaName}
                          {item.screenName
                            ? ` - ${item.screenName}`
                            : ""}
                        </span>
                      </div>

                    </div>

                    <div className="history-card-bottom">

                      <div className="history-total">
                        <span>Total Amount</span>
                        <strong>
                          {currencyFormatter.format(totalAmount)}
                        </strong>
                      </div>

                      <button
                        className="view-history-ticket"
                        onClick={() => openTicket(item)}
                      >
                        View Ticket
                      </button>

                    </div>

                  </article>
                );
              })}
            </>
          )}

        </section>
      </div>
    </main>
  );
}

export default BookingHistory;
