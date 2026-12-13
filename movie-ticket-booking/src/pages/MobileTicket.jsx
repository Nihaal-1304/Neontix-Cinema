
import { Armchair } from "lucide-react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  Home,
  MapPin,
  Ticket,
  History,
  Settings,
  ArrowLeft,
  Star,
} from "lucide-react";

import { useBooking } from "../context/BookingContext";
import "../styles/MobileTicket.css";

function MobileTicket() {
  const { booking } = useBooking();

  const movieTitle = booking.movie || "Doctor Strange";
  const movieSubtitle =
    booking.movieSubtitle || "In the Multiverse of Madness";

  const moviePoster =
    booking.movieImage ||
    booking.movieBackground ||
    "https://image.tmdb.org/t/p/w500/9Gtg2DzBhmYamXBS1hKAhiwbBKS.jpg";

  const selectedSeats = booking.seats || [];

  const totalAmount = Number(booking.totalAmount ?? (selectedSeats.length * Number(booking.price || 0)));
  const bookingReference = booking.bookingReference || "PENDING";

  return (
    <main className="ticket-page">
      <div className="ticket-container">

        {/* Header */}
        <header className="ticket-header">
          <Link to="/" className="ticket-icon">
            <ArrowLeft size={19} />
          </Link>

          <h2>Mobile Ticket</h2>

          <button className="ticket-icon">
            <CalendarDays size={19} />
          </button>
        </header>

        {/* Selected Movie Posters */}
        <section className="poster-stack">

          <img
            className="poster-back poster-back-left"
            src={moviePoster}
            alt={movieTitle}
          />

          <img
            className="poster-back poster-back-right"
            src={moviePoster}
            alt={movieTitle}
          />

          <img
            className="poster-main"
            src={moviePoster}
            alt={movieTitle}
          />

        </section>

        {/* Selected Movie Information */}
        <section className="ticket-movie-info">
          <h2>{movieTitle}</h2>

          <p>{movieSubtitle}</p>

          <div className="ticket-movie-meta">
            {booking.movieRating && (
              <span>
                <Star size={13} fill="currentColor" />
                {booking.movieRating}
              </span>
            )}

            {booking.movieDuration && (
              <span>{booking.movieDuration}</span>
            )}
          </div>
        </section>

        {/* Digital Ticket */}
        <section className="digital-ticket">

          <div className="ticket-details">

            <div>
              <span>Date</span>
              <strong>
                {booking.day}, {booking.date}
              </strong>
            </div>

            <div>
              <span>Time</span>
              <strong>{booking.time}</strong>
            </div>

            <div>
              <span>Cinema</span>
              <strong>{booking.cinema}</strong>
            </div>

            {booking.screenName && (
              <div>
                <span>Screen</span>
                <strong>{booking.screenName}</strong>
              </div>
            )}

            <div>
              <span>Seats</span>
              <strong>
                {selectedSeats.length > 0
                  ? selectedSeats.join(", ")
                  : "Not selected"}
              </strong>
            </div>

          </div>

          <div className="ticket-total">
            <span>Total Amount</span>
            <strong>₹{totalAmount}</strong>
          </div>

          {/* Barcode */}
          <div className="barcode">
            {Array.from({ length: 55 }, (_, index) => (
              <span
                key={index}
                style={{
                  width: index % 5 === 0 ? "3px" : "1.5px",
                }}
              />
            ))}
          </div>

          <p className="ticket-code">
            {booking.confirmed ? `BOOKING • ${bookingReference}` : "BOOKING NOT CONFIRMED"}
          </p>

        </section>

        {/* Choose Seats */}
        {!booking.confirmed && (
          <Link to="/seats" className="choose-seats-button">
            <Armchair size={18} />
            Choose Your Seats
          </Link>
        )}

        {/* Bottom Navigation */}
        <nav className="ticket-bottom-nav">

          <Link to="/" className="bottom-nav-item">
            <Home size={19} />
            <span>Home</span>
          </Link>

          <button className="bottom-nav-item">
            <MapPin size={19} />
            <span>Location</span>
          </button>

          <button className="bottom-nav-item selected">
            <Ticket size={20} />
            <span>Ticket</span>
          </button>

          <Link to="/history" className="bottom-nav-item">
            <History size={19} />
            <span>History</span>
          </Link>

          <button className="bottom-nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

        </nav>

        <div className="ticket-home-indicator"></div>

      </div>
    </main>
  );
}

export default MobileTicket;
