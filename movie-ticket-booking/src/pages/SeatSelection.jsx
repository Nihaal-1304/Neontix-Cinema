import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft, Armchair, Minus, Plus, Ticket, Star, Clock,
} from "lucide-react";

import { useBooking } from "../context/BookingContext";
import { apiRequest } from "../services/api";
import "../styles/SeatSelection.css";

const MAX_SEATS = 8;

function SeatSelection() {
  const navigate = useNavigate();
  const { booking, setBooking } = useBooking();

  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const movieTitle = booking.movie || "Selected movie";
  const moviePoster = booking.movieImage || booking.movieBackground ||
    "https://placehold.co/500x700/211035/ffffff?text=NEONTIX";
  const ticketPrice = Number(booking.price || 0);
  const selectedSeats = useMemo(
    () => seats.filter((seat) => selectedSeatIds.includes(seat.id)),
    [seats, selectedSeatIds]
  );
  const totalPrice = selectedSeats.length * ticketPrice;

  const seatRows = useMemo(() => {
    const rows = new Map();
    seats.forEach((seat) => {
      if (!rows.has(seat.rowLabel)) rows.set(seat.rowLabel, []);
      rows.get(seat.rowLabel).push(seat);
    });
    return Array.from(rows.entries()).map(([label, rowSeats]) => ({
      label,
      seats: rowSeats.sort((a, b) => a.seatNumber - b.seatNumber),
    }));
  }, [seats]);

  useEffect(() => {
    let active = true;
    const loadSeats = async () => {
      if (!booking.screenId || !booking.showtimeId) {
        setError("Select a movie showtime before choosing seats.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        setSelectedSeatIds([]);
        const result = await apiRequest(
          `/screens/${booking.screenId}/seats?showtimeId=${booking.showtimeId}`
        );
        if (!active) return;
        const availableSeatRecords = Array.isArray(result)
          ? result.filter((seat) => seat.active !== false)
          : [];
        setSeats(availableSeatRecords);
        if (availableSeatRecords.length === 0) {
          setError("No seats have been configured for this screen yet. Please contact the cinema administrator.");
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load seats.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadSeats();
    return () => { active = false; };
  }, [booking.screenId, booking.showtimeId]);

  const toggleSeat = (seat) => {
    if (seat.booked) return;
    setError("");
    if (selectedSeatIds.includes(seat.id)) {
      setSelectedSeatIds((previous) => previous.filter((id) => id !== seat.id));
      return;
    }
    if (selectedSeatIds.length >= MAX_SEATS) {
      setError(`You can select a maximum of ${MAX_SEATS} seats per booking.`);
      return;
    }
    setSelectedSeatIds((previous) => [...previous, seat.id]);
  };

  const addSeat = () => {
    const next = seats.find((seat) => !seat.booked && !selectedSeatIds.includes(seat.id));
    if (!next) return;
    if (selectedSeatIds.length >= MAX_SEATS) {
      setError(`You can select a maximum of ${MAX_SEATS} seats per booking.`);
      return;
    }
    setSelectedSeatIds((previous) => [...previous, next.id]);
    setError("");
  };

  const removeSeat = () => {
    setSelectedSeatIds((previous) => previous.slice(0, -1));
    setError("");
  };

  const confirmBooking = async () => {
    if (!booking.showtimeId || selectedSeatIds.length === 0) {
      setError("Please select at least one seat.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      const response = await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({
          showtimeId: Number(booking.showtimeId),
          seatIds: selectedSeatIds.map(Number),
        }),
      });

      const showDate = response.showDateTime ? new Date(response.showDateTime) : null;
      const savedBooking = {
        ...booking,
        id: response.id,
        bookingId: response.id,
        bookingReference: response.bookingReference,
        movie: response.movieTitle || booking.movie,
        movieSubtitle: response.movieSubtitle || booking.movieSubtitle,
        movieImage: response.posterUrl || booking.movieImage,
        movieBackground: response.posterUrl || booking.movieBackground,
        cinema: response.cinemaName || booking.cinema,
        screenName: response.screenName || booking.screenName,
        showDateTime: response.showDateTime || booking.showDateTime,
        day: showDate && !Number.isNaN(showDate.getTime())
          ? showDate.toLocaleDateString("en-IN", { weekday: "short" }) : booking.day,
        date: showDate && !Number.isNaN(showDate.getTime())
          ? showDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : booking.date,
        time: showDate && !Number.isNaN(showDate.getTime())
          ? showDate.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : booking.time,
        seats: response.seats || selectedSeats.map((seat) => seat.seatLabel),
        seatIds: selectedSeatIds,
        price: Number(response.pricePerSeat ?? ticketPrice),
        totalAmount: Number(response.totalAmount ?? totalPrice),
        status: response.status || "CONFIRMED",
        bookedAt: response.createdAt,
        confirmed: true,
      };
      setBooking(savedBooking);
      navigate("/ticket", { replace: true });
    } catch (err) {
      setError(err.message || "Booking could not be completed. Please try again.");
      // Refresh reservation state after a conflict or stale seat selection.
      try {
        const latest = await apiRequest(
          `/screens/${booking.screenId}/seats?showtimeId=${booking.showtimeId}`
        );
        setSeats(Array.isArray(latest) ? latest : []);
        setSelectedSeatIds((previous) =>
          previous.filter((id) => latest.some((seat) => seat.id === id && !seat.booked))
        );
      } catch {
        // Preserve the original booking error for the customer.
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="seat-page">
      <div className="seat-container">
        <header className="seat-header">
          <Link to="/movie" className="seat-back"><ArrowLeft size={20} /></Link>
          <div><h1>Select Your Seats</h1><p>Choose your preferred seats</p></div>
          <Ticket size={23} color="#19ddc0" />
        </header>

        <section className="selected-movie-card">
          <img src={moviePoster} alt={movieTitle} className="selected-movie-poster" />
          <div className="selected-movie-details">
            <h2>{movieTitle}</h2>
            <p>{booking.movieSubtitle}</p>
            <div className="selected-movie-meta">
              {booking.movieRating && <span><Star size={13} fill="currentColor" />{booking.movieRating}</span>}
              {booking.movieDuration && <span><Clock size={13} />{booking.movieDuration}</span>}
            </div>
          </div>
        </section>

        <section className="cinema-info">
          <div>
            <h2>{booking.cinema || "Cinema"}</h2>
            <p>{booking.day}, {booking.date} · {booking.time}</p>
          </div>
          <span className="screen-badge">{booking.screenName || "SCREEN"}</span>
        </section>

        <section className="seat-layout">
          <div className="screen-area">
            <div className="screen-glow"></div><div className="screen"></div>
            <span>SCREEN THIS WAY</span>
          </div>

          {loading ? (
            <p className="seat-message">Loading seats from the cinema...</p>
          ) : seats.length > 0 ? (
            <div className="seat-grid">
              {seatRows.map((row) => (
                <div className="seat-row" key={row.label}>
                  <span className="row-label">{row.label}</span>
                  <div className="seats">
                    {row.seats.map((seat) => {
                      const isSelected = selectedSeatIds.includes(seat.id);
                      const isReserved = Boolean(seat.booked);
                      return (
                        <button
                          key={seat.id}
                          type="button"
                          aria-label={`Seat ${seat.seatLabel}${isReserved ? ", booked" : ""}`}
                          aria-pressed={isSelected}
                          disabled={isReserved}
                          title={`${seat.seatLabel} · ${seat.seatType}${isReserved ? " · Booked" : ""}`}
                          onClick={() => toggleSeat(seat)}
                          className={`seat ${isReserved ? "reserved" : isSelected ? "selected" : "available"}`}
                        >
                          <Armchair size={15} />
                        </button>
                      );
                    })}
                  </div>
                  <span className="row-label">{row.label}</span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="seat-legend">
            <div><span className="legend-seat available"></span><small>Available</small></div>
            <div><span className="legend-seat selected"></span><small>Selected</small></div>
            <div><span className="legend-seat reserved"></span><small>Booked</small></div>
          </div>
        </section>

        <section className="seat-summary">
          <div className="summary-top">
            <div><span>Selected Seats</span><strong>{selectedSeats.length ? selectedSeats.map((seat) => seat.seatLabel).join(", ") : "No seats selected"}</strong></div>
            <div><span>Total Amount</span><strong className="total-price">₹{totalPrice.toFixed(2)}</strong></div>
          </div>

          <div className="ticket-counter">
            <button type="button" onClick={removeSeat} disabled={!selectedSeatIds.length} aria-label="Remove last selected seat"><Minus size={16} /></button>
            <span>{selectedSeatIds.length} Tickets</span>
            <button type="button" onClick={addSeat} disabled={selectedSeatIds.length >= MAX_SEATS || !seats.some((seat) => !seat.booked && !selectedSeatIds.includes(seat.id))} aria-label="Add an available seat"><Plus size={16} /></button>
          </div>

          {error && <p className="seat-message seat-error" role="alert">{error}</p>}

          <button
            className="confirm-booking"
            disabled={loading || submitting || !selectedSeatIds.length || !booking.showtimeId}
            onClick={confirmBooking}
          >
            {submitting ? "Confirming Booking..." : "Confirm Booking"}
            <span>₹{totalPrice.toFixed(2)}</span>
          </button>
        </section>
      </div>
    </main>
  );
}

export default SeatSelection;
