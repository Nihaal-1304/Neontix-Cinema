
package com.movieticket.backend.service;

import com.movieticket.backend.dto.BookingResponse;
import com.movieticket.backend.dto.CreateBookingRequest;

import com.movieticket.backend.entity.Booking;
import com.movieticket.backend.entity.BookingSeat;
import com.movieticket.backend.entity.Cinema;
import com.movieticket.backend.entity.Movie;
import com.movieticket.backend.entity.Screen;
import com.movieticket.backend.entity.Seat;
import com.movieticket.backend.entity.Showtime;
import com.movieticket.backend.entity.User;

import com.movieticket.backend.repository.BookingRepository;
import com.movieticket.backend.repository.BookingSeatRepository;
import com.movieticket.backend.repository.SeatRepository;
import com.movieticket.backend.repository.ShowtimeRepository;
import com.movieticket.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class BookingService {

    private static final int MAX_SEATS_PER_BOOKING = 8;

    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final SeatRepository seatRepository;
    private final ShowtimeRepository showtimeRepository;
    private final UserRepository userRepository;

    public BookingService(
            BookingRepository bookingRepository,
            BookingSeatRepository bookingSeatRepository,
            SeatRepository seatRepository,
            ShowtimeRepository showtimeRepository,
            UserRepository userRepository) {

        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.seatRepository = seatRepository;
        this.showtimeRepository = showtimeRepository;
        this.userRepository = userRepository;
    }

    // ==========================================
    // CREATE BOOKING
    // ==========================================

    @Transactional
    public BookingResponse createBooking(
            CreateBookingRequest request,
            String userEmail) {

        if (request.seatIds() == null ||
                request.seatIds().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Select at least one seat"
            );
        }

        if (request.seatIds().size() > MAX_SEATS_PER_BOOKING) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum 8 seats per booking"
            );
        }

        Set<Long> requestedSeatIds =
                new LinkedHashSet<>(request.seatIds());

        if (requestedSeatIds.size() != request.seatIds().size()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Duplicate seats are not allowed"
            );
        }

        User user = findEnabledUser(userEmail);

        Showtime showtime = showtimeRepository
                .findActiveShowtimeForUpdate(request.showtimeId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Showtime not found"
                        )
                );

        if (!showtime.getShowDateTime().isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This showtime has already started"
            );
        }

        Screen screen = showtime.getScreen();
        Cinema cinema = screen.getCinema();
        Movie movie = showtime.getMovie();

        if (!screen.isActive() ||
                !cinema.isActive() ||
                !movie.isActive()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This movie show is currently unavailable"
            );
        }

        BigDecimal price = showtime.getTicketPrice();

        if (price == null ||
                price.compareTo(BigDecimal.ZERO) <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid ticket price"
            );
        }

        List<Seat> selectedSeats =
                seatRepository.findAllById(requestedSeatIds);

        if (selectedSeats.size() != requestedSeatIds.size()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "One or more selected seats do not exist"
            );
        }

        for (Seat seat : selectedSeats) {

            if (!seat.isActive() ||
                    !seat.getScreen().getId().equals(screen.getId())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid seat selected: " + seat.getSeatLabel()
                );
            }
        }

        List<BookingSeat> existingReservations =
                bookingSeatRepository
                        .findAllByShowtime_IdAndBooking_Status(
                                showtime.getId(),
                                Booking.BookingStatus.CONFIRMED
                        );

        Set<Long> reservedSeatIds = new HashSet<>();

        for (BookingSeat reservation : existingReservations) {
            reservedSeatIds.add(reservation.getSeat().getId());
        }

        for (Seat seat : selectedSeats) {

            if (reservedSeatIds.contains(seat.getId())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Seat already booked: " + seat.getSeatLabel()
                );
            }
        }

        BigDecimal totalAmount =
                price.multiply(
                        BigDecimal.valueOf(selectedSeats.size())
                );

        Booking booking = new Booking();

        booking.setBookingReference(generateBookingReference());
        booking.setUser(user);
        booking.setShowtime(showtime);
        booking.setTotalAmount(totalAmount);
        booking.setStatus(Booking.BookingStatus.CONFIRMED);

        Booking savedBooking = bookingRepository.save(booking);

        List<BookingSeat> bookingSeats = new ArrayList<>();

        for (Seat seat : selectedSeats) {

            BookingSeat bookingSeat = new BookingSeat();

            bookingSeat.setBooking(savedBooking);
            bookingSeat.setShowtime(showtime);
            bookingSeat.setSeat(seat);
            bookingSeat.setSeatPrice(price);

            bookingSeats.add(bookingSeat);
        }

        bookingSeatRepository.saveAll(bookingSeats);

        selectedSeats.sort(
                Comparator.comparing(Seat::getRowLabel)
                        .thenComparing(Seat::getSeatNumber)
        );

        List<String> seatLabels = selectedSeats.stream()
                .map(Seat::getSeatLabel)
                .toList();

        return new BookingResponse(
                savedBooking.getId(),
                savedBooking.getBookingReference(),
                movie.getTitle(),
                movie.getSubtitle(),
                movie.getPosterUrl(),
                cinema.getName(),
                cinema.getAddress(),
                screen.getScreenName(),
                showtime.getShowDateTime(),
                seatLabels,
                price,
                totalAmount,
                savedBooking.getStatus().name(),
                savedBooking.getCreatedAt()
        );
    }

    // ==========================================
    // CUSTOMER BOOKING HISTORY
    // ==========================================

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String userEmail) {

        User user = findEnabledUser(userEmail);

        return bookingRepository
                .findAllByUser_IdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // CUSTOMER SINGLE BOOKING DETAILS
    // ==========================================

    @Transactional(readOnly = true)
    public BookingResponse getMyBooking(
            String bookingReference,
            String userEmail) {

        User user = findEnabledUser(userEmail);

        Booking booking = bookingRepository
                .findByBookingReference(bookingReference)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Booking not found"
                        )
                );

        if (!booking.getUser().getId().equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Booking not found"
            );
        }

        return mapToResponse(booking);
    }

    // ==========================================
    // FIND ENABLED USER
    // ==========================================

    private User findEnabledUser(String email) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User account not found"
                        )
                );

        if (!user.isEnabled()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "User account is disabled"
            );
        }

        return user;
    }

    // ==========================================
    // MAP BOOKING ENTITY TO RESPONSE
    // ==========================================

    private BookingResponse mapToResponse(Booking booking) {

        Showtime showtime = booking.getShowtime();
        Movie movie = showtime.getMovie();
        Screen screen = showtime.getScreen();
        Cinema cinema = screen.getCinema();

        List<BookingSeat> bookedSeats =
                bookingSeatRepository
                        .findAllByBooking_IdOrderByIdAsc(
                                booking.getId()
                        );

        List<String> seatLabels = bookedSeats.stream()
                .map(item -> item.getSeat().getSeatLabel())
                .toList();

        BigDecimal pricePerSeat = bookedSeats.isEmpty()
                ? BigDecimal.ZERO
                : bookedSeats.get(0).getSeatPrice();

        return new BookingResponse(
                booking.getId(),
                booking.getBookingReference(),
                movie.getTitle(),
                movie.getSubtitle(),
                movie.getPosterUrl(),
                cinema.getName(),
                cinema.getAddress(),
                screen.getScreenName(),
                showtime.getShowDateTime(),
                seatLabels,
                pricePerSeat,
                booking.getTotalAmount(),
                booking.getStatus().name(),
                booking.getCreatedAt()
        );
    }

    // ==========================================
    // GENERATE UNIQUE BOOKING REFERENCE
    // ==========================================

    private String generateBookingReference() {

        return "MT-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();
    }
}
