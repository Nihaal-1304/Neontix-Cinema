import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CalendarClock, Building2, Armchair, MonitorPlay, RefreshCw } from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/AdminSchedule.css";

function localDateTimeAfterOneDay() {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  date.setMinutes(0, 0, 0);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function AdminSchedule() {
  const { logout } = useAuth();
  const [movies, setMovies] = useState([]);
  const [cinemas, setCinemas] = useState([]);
  const [screens, setScreens] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [cinemaForm, setCinemaForm] = useState({ name: "", address: "", city: "", state: "Tamil Nadu", postalCode: "", phone: "" });
  const [screenForm, setScreenForm] = useState({ cinemaId: "", screenName: "", totalSeats: "48" });
  const [seatForm, setSeatForm] = useState({ screenId: "", rowLabels: "A,B,C,D,E,F", seatsPerRow: "8", seatType: "STANDARD" });
  const [showtimeForm, setShowtimeForm] = useState({ movieId: "", screenId: "", showDateTime: localDateTimeAfterOneDay(), ticketPrice: "180" });

  const loadData = useCallback(async () => {
    try {
      const [movieData, cinemaData, screenData] = await Promise.all([
        apiRequest("/movies"), apiRequest("/cinemas"), apiRequest("/screens"),
      ]);
      setMovies(Array.isArray(movieData) ? movieData : []);
      setCinemas(Array.isArray(cinemaData) ? cinemaData : []);
      setScreens(Array.isArray(screenData) ? screenData : []);
    } catch (err) {
      setError(err.message || "Unable to load cinema configuration.");
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const runAction = async (action, successMessage) => {
    setBusy(true); setError(""); setSuccess("");
    try { await action(); setSuccess(successMessage); await loadData(); }
    catch (err) { setError(err.message || "Operation failed."); }
    finally { setBusy(false); }
  };

  const createCinema = (event) => {
    event.preventDefault();
    return runAction(async () => {
      await apiRequest("/cinemas", { method: "POST", body: JSON.stringify(cinemaForm) });
      setCinemaForm({ name: "", address: "", city: "", state: "Tamil Nadu", postalCode: "", phone: "" });
    }, "Cinema created successfully.");
  };

  const createScreen = (event) => {
    event.preventDefault();
    return runAction(async () => {
      await apiRequest("/screens", { method: "POST", body: JSON.stringify({ ...screenForm, cinemaId: Number(screenForm.cinemaId), totalSeats: Number(screenForm.totalSeats) }) });
      setScreenForm((previous) => ({ ...previous, screenName: "" }));
    }, "Screen created successfully.");
  };

  const generateSeats = (event) => {
    event.preventDefault();
    return runAction(async () => {
      const labels = seatForm.rowLabels.split(",").map((label) => label.trim().toUpperCase()).filter(Boolean);
      if (!labels.length || new Set(labels).size !== labels.length) throw new Error("Enter unique row labels separated by commas.");
      const count = Number(seatForm.seatsPerRow);
      if (!Number.isInteger(count) || count < 1 || count > 50) throw new Error("Seats per row must be between 1 and 50.");
      const rows = labels.map((rowLabel) => ({ rowLabel, seatCount: count, seatType: seatForm.seatType }));
      await apiRequest(`/screens/${seatForm.screenId}/seats/generate`, { method: "POST", body: JSON.stringify({ rows }) });
    }, "Seat layout generated successfully.");
  };

  const createShowtime = (event) => {
    event.preventDefault();
    return runAction(async () => {
      await apiRequest("/showtimes", { method: "POST", body: JSON.stringify({ movieId: Number(showtimeForm.movieId), screenId: Number(showtimeForm.screenId), showDateTime: showtimeForm.showDateTime, ticketPrice: Number(showtimeForm.ticketPrice) }) });
    }, "Showtime scheduled successfully. Customers can now see it in Movie Details.");
  };

  return (
    <main className="admin-schedule-page">
      <div className="admin-schedule-container">
        <header className="admin-schedule-header">
          <Link to="/admin/movies" className="schedule-back"><ArrowLeft size={19} /></Link>
          <div><h1>Cinema & Showtime Setup</h1><p>Create the records needed for customer bookings.</p></div>
          <button type="button" className="schedule-logout" onClick={() => { logout(); window.location.replace("/admin/login"); }}>Logout</button>
        </header>

        {error && <div className="schedule-alert error" role="alert">{error}</div>}
        {success && <div className="schedule-alert success" role="status">{success}</div>}

        <section className="schedule-data-summary">
          <div><span>Movies</span><strong>{movies.length}</strong></div>
          <div><span>Cinemas</span><strong>{cinemas.length}</strong></div>
          <div><span>Screens</span><strong>{screens.length}</strong></div>
        </section>

        <section className="schedule-form-card">
          <div className="schedule-card-heading"><Building2 size={20} /><div><h2>1. Create Cinema</h2><p>Add a cinema location before creating its screens.</p></div></div>
          <form onSubmit={createCinema} className="schedule-form-grid">
            <label>Cinema name<input required maxLength="150" value={cinemaForm.name} onChange={(e) => setCinemaForm({ ...cinemaForm, name: e.target.value })} /></label>
            <label>Address<input required maxLength="255" value={cinemaForm.address} onChange={(e) => setCinemaForm({ ...cinemaForm, address: e.target.value })} /></label>
            <label>City<input required value={cinemaForm.city} onChange={(e) => setCinemaForm({ ...cinemaForm, city: e.target.value })} /></label>
            <label>State<input required value={cinemaForm.state} onChange={(e) => setCinemaForm({ ...cinemaForm, state: e.target.value })} /></label>
            <label>Postal code<input value={cinemaForm.postalCode} onChange={(e) => setCinemaForm({ ...cinemaForm, postalCode: e.target.value })} /></label>
            <label>Phone<input value={cinemaForm.phone} onChange={(e) => setCinemaForm({ ...cinemaForm, phone: e.target.value })} /></label>
            <button className="schedule-submit" disabled={busy}>Create Cinema</button>
          </form>
        </section>

        <section className="schedule-form-card">
          <div className="schedule-card-heading"><MonitorPlay size={20} /><div><h2>2. Create Screen</h2><p>Screen capacity must equal the total seats you generate below.</p></div></div>
          <form onSubmit={createScreen} className="schedule-form-grid">
            <label>Cinema<select required value={screenForm.cinemaId} onChange={(e) => setScreenForm({ ...screenForm, cinemaId: e.target.value })}><option value="">Select cinema</option>{cinemas.map((cinema) => <option key={cinema.id} value={cinema.id}>{cinema.name} · {cinema.city}</option>)}</select></label>
            <label>Screen name<input required value={screenForm.screenName} onChange={(e) => setScreenForm({ ...screenForm, screenName: e.target.value })} placeholder="Screen 01" /></label>
            <label>Total seats<input required type="number" min="1" max="1000" value={screenForm.totalSeats} onChange={(e) => setScreenForm({ ...screenForm, totalSeats: e.target.value })} /></label>
            <button className="schedule-submit" disabled={busy || cinemas.length === 0}>Create Screen</button>
          </form>
        </section>

        <section className="schedule-form-card">
          <div className="schedule-card-heading"><Armchair size={20} /><div><h2>3. Generate Seats</h2><p>Example: six rows A–F with eight seats per row creates 48 seats.</p></div></div>
          <form onSubmit={generateSeats} className="schedule-form-grid">
            <label>Screen<select required value={seatForm.screenId} onChange={(e) => setSeatForm({ ...seatForm, screenId: e.target.value })}><option value="">Select screen</option>{screens.map((screen) => <option key={screen.id} value={screen.id}>{screen.cinemaName} · {screen.screenName} ({screen.totalSeats})</option>)}</select></label>
            <label>Row labels<input required value={seatForm.rowLabels} onChange={(e) => setSeatForm({ ...seatForm, rowLabels: e.target.value })} /></label>
            <label>Seats per row<input required type="number" min="1" max="50" value={seatForm.seatsPerRow} onChange={(e) => setSeatForm({ ...seatForm, seatsPerRow: e.target.value })} /></label>
            <label>Seat category<select value={seatForm.seatType} onChange={(e) => setSeatForm({ ...seatForm, seatType: e.target.value })}><option value="STANDARD">Standard</option><option value="PREMIUM">Premium</option><option value="RECLINER">Recliner</option></select></label>
            <button className="schedule-submit" disabled={busy || screens.length === 0}>Generate Seats</button>
          </form>
        </section>

        <section className="schedule-form-card">
          <div className="schedule-card-heading"><CalendarClock size={20} /><div><h2>4. Schedule a Movie</h2><p>Only future showtimes appear to customers.</p></div></div>
          <form onSubmit={createShowtime} className="schedule-form-grid">
            <label>Movie<select required value={showtimeForm.movieId} onChange={(e) => setShowtimeForm({ ...showtimeForm, movieId: e.target.value })}><option value="">Select movie</option>{movies.map((movie) => <option key={movie.id} value={movie.id}>{movie.title} · #{movie.id}</option>)}</select></label>
            <label>Screen<select required value={showtimeForm.screenId} onChange={(e) => setShowtimeForm({ ...showtimeForm, screenId: e.target.value })}><option value="">Select screen</option>{screens.map((screen) => <option key={screen.id} value={screen.id}>{screen.cinemaName} · {screen.screenName}</option>)}</select></label>
            <label>Show date and time<input required type="datetime-local" min={localDateTimeAfterOneDay().slice(0, 16)} value={showtimeForm.showDateTime} onChange={(e) => setShowtimeForm({ ...showtimeForm, showDateTime: e.target.value })} /></label>
            <label>Ticket price (₹)<input required type="number" min="0.01" step="0.01" value={showtimeForm.ticketPrice} onChange={(e) => setShowtimeForm({ ...showtimeForm, ticketPrice: e.target.value })} /></label>
            <button className="schedule-submit" disabled={busy || movies.length === 0 || screens.length === 0}>Create Showtime</button>
          </form>
        </section>

        <div className="schedule-footer-actions">
          <button type="button" className="schedule-refresh" onClick={loadData}><RefreshCw size={16} /> Refresh lists</button>
          <Link to="/admin/movies">Back to Movie Management</Link>
        </div>
      </div>
    </main>
  );
}

export default AdminSchedule;
