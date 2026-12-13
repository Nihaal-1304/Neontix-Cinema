import { createContext, useContext, useState } from "react";

const BookingContext = createContext(null);

const initialBooking = {
  movieId: null,
  movie: "",
  movieSubtitle: "",
  movieGenre: "",
  movieRating: null,
  movieDuration: "",
  movieImage: "",
  movieBackground: "",
  showtimeId: null,
  screenId: null,
  screenName: "",
  cinemaId: null,
  cinema: "",
  city: "",
  showDateTime: null,
  day: "",
  date: "",
  time: "",
  seats: [],
  seatIds: [],
  price: 0,
  totalAmount: 0,
  bookingReference: "",
  status: "",
  confirmed: false,
};

export function BookingProvider({ children }) {
  const [booking, setBooking] = useState(initialBooking);

  return (
    <BookingContext.Provider value={{ booking, setBooking }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBooking must be used inside BookingProvider");
  }
  return context;
}
