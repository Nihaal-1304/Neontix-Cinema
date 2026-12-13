package com.movieticket.backend.service;

import com.movieticket.backend.dto.GenerateSeatsRequest;
import com.movieticket.backend.dto.SeatResponse;
import com.movieticket.backend.dto.SeatRowRequest;
import com.movieticket.backend.entity.Booking;
import com.movieticket.backend.entity.BookingSeat;
import com.movieticket.backend.entity.Screen;
import com.movieticket.backend.entity.Seat;
import com.movieticket.backend.entity.Showtime;
import com.movieticket.backend.repository.BookingSeatRepository;
import com.movieticket.backend.repository.ScreenRepository;
import com.movieticket.backend.repository.SeatRepository;
import com.movieticket.backend.repository.ShowtimeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class SeatService {

    private final SeatRepository seatRepository;
    private final ScreenRepository screenRepository;
    private final ShowtimeRepository showtimeRepository;
    private final BookingSeatRepository bookingSeatRepository;

    public SeatService(
            SeatRepository seatRepository,
            ScreenRepository screenRepository,
            ShowtimeRepository showtimeRepository,
            BookingSeatRepository bookingSeatRepository) {
        this.seatRepository = seatRepository;
        this.screenRepository = screenRepository;
        this.showtimeRepository = showtimeRepository;
        this.bookingSeatRepository = bookingSeatRepository;
    }

    // Retrieve screen seats, including reservations for a selected showtime.
    @Transactional(readOnly = true)
    public List<SeatResponse> getSeatsByScreen(Long screenId, Long showtimeId) {
        findActiveScreen(screenId);

        Set<Long> bookedSeatIds = new HashSet<>();
        if (showtimeId != null) {
            Showtime showtime = showtimeRepository.findByIdAndActiveTrue(showtimeId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Showtime not found"));

            if (!showtime.getScreen().getId().equals(screenId)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Showtime does not belong to this screen"
                );
            }

            List<BookingSeat> reservations = bookingSeatRepository
                    .findAllByShowtime_IdAndBooking_Status(
                            showtimeId, Booking.BookingStatus.CONFIRMED);
            for (BookingSeat reservation : reservations) {
                bookedSeatIds.add(reservation.getSeat().getId());
            }
        }

        return seatRepository
                .findAllByScreen_IdAndActiveTrueOrderByRowLabelAscSeatNumberAsc(screenId)
                .stream()
                .map(seat -> mapToResponse(seat, bookedSeatIds.contains(seat.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SeatResponse> getSeatsByScreen(Long screenId) {
        return getSeatsByScreen(screenId, null);
    }

    // Generate the configured seat layout for a screen.
    @Transactional
    public List<SeatResponse> generateSeats(
            Long screenId, GenerateSeatsRequest request) {
        Screen screen = findActiveScreen(screenId);

        if (request.rows() == null || request.rows().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "At least one seat row is required");
        }

        List<Seat> existingSeats = seatRepository
                .findAllByScreen_IdAndActiveTrueOrderByRowLabelAscSeatNumberAsc(screenId);
        if (!existingSeats.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Seats have already been generated for this screen");
        }

        int totalConfiguredSeats = 0;
        Set<String> rowLabels = new HashSet<>();
        for (SeatRowRequest row : request.rows()) {
            if (row.rowLabel() == null || row.rowLabel().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Row label cannot be empty");
            }
            String label = row.rowLabel().trim().toUpperCase(Locale.ROOT);
            if (!rowLabels.add(label)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Duplicate row label: " + label);
            }
            if (row.seatCount() == null || row.seatCount() < 1 || row.seatCount() > 50) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid seat count for row " + label);
            }
            String type = row.seatType() == null ? "" : row.seatType().trim().toUpperCase(Locale.ROOT);
            if (!Set.of("STANDARD", "PREMIUM", "RECLINER").contains(type)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid seat type for row " + label);
            }
            totalConfiguredSeats += row.seatCount();
        }

        if (totalConfiguredSeats != screen.getTotalSeats()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Configured seat count (" + totalConfiguredSeats +
                    ") must match screen capacity (" + screen.getTotalSeats() + ")");
        }

        List<Seat> seatsToSave = new ArrayList<>();
        for (SeatRowRequest row : request.rows()) {
            String rowLabel = row.rowLabel().trim().toUpperCase(Locale.ROOT);
            String seatType = row.seatType().trim().toUpperCase(Locale.ROOT);
            for (int number = 1; number <= row.seatCount(); number++) {
                Seat seat = new Seat();
                seat.setScreen(screen);
                seat.setRowLabel(rowLabel);
                seat.setSeatNumber(number);
                seat.setSeatType(seatType);
                seat.setActive(true);
                seatsToSave.add(seat);
            }
        }

        return seatRepository.saveAll(seatsToSave).stream()
                .map(seat -> mapToResponse(seat, false))
                .toList();
    }

    private Screen findActiveScreen(Long screenId) {
        return screenRepository.findByIdAndActiveTrue(screenId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Screen not found"));
    }

    private SeatResponse mapToResponse(Seat seat, boolean booked) {
        return new SeatResponse(
                seat.getId(), seat.getScreen().getId(), seat.getRowLabel(),
                seat.getSeatNumber(), seat.getSeatLabel(), seat.getSeatType(),
                seat.isActive(), booked);
    }
}
