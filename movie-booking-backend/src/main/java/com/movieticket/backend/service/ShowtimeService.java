
package com.movieticket.backend.service;

import com.movieticket.backend.dto.ShowtimeRequest;
import com.movieticket.backend.dto.ShowtimeResponse;

import com.movieticket.backend.entity.Cinema;
import com.movieticket.backend.entity.Movie;
import com.movieticket.backend.entity.Screen;
import com.movieticket.backend.entity.Showtime;

import com.movieticket.backend.repository.MovieRepository;
import com.movieticket.backend.repository.ScreenRepository;
import com.movieticket.backend.repository.ShowtimeRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ShowtimeService {

    private final ShowtimeRepository showtimeRepository;
    private final MovieRepository movieRepository;
    private final ScreenRepository screenRepository;

    public ShowtimeService(
            ShowtimeRepository showtimeRepository,
            MovieRepository movieRepository,
            ScreenRepository screenRepository) {

        this.showtimeRepository = showtimeRepository;
        this.movieRepository = movieRepository;
        this.screenRepository = screenRepository;
    }

    // Retrieve all upcoming active showtimes
    @Transactional(readOnly = true)
    public List<ShowtimeResponse> getAllUpcomingShowtimes() {

        return showtimeRepository
                .findAllByActiveTrueAndShowDateTimeAfterOrderByShowDateTimeAsc(
                        LocalDateTime.now()
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Retrieve upcoming showtimes for a movie
    @Transactional(readOnly = true)
    public List<ShowtimeResponse> getShowtimesByMovie(Long movieId) {

        findActiveMovie(movieId);

        return showtimeRepository
                .findAllByMovie_IdAndActiveTrueAndShowDateTimeAfterOrderByShowDateTimeAsc(
                        movieId,
                        LocalDateTime.now()
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Retrieve upcoming showtimes for a screen
    @Transactional(readOnly = true)
    public List<ShowtimeResponse> getShowtimesByScreen(Long screenId) {

        findActiveScreen(screenId);

        return showtimeRepository
                .findAllByScreen_IdAndActiveTrueAndShowDateTimeAfterOrderByShowDateTimeAsc(
                        screenId,
                        LocalDateTime.now()
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Retrieve one active showtime
    @Transactional(readOnly = true)
    public ShowtimeResponse getShowtimeById(Long id) {

        Showtime showtime = findActiveShowtime(id);

        return mapToResponse(showtime);
    }

    // Create a showtime
    @Transactional
    public ShowtimeResponse createShowtime(ShowtimeRequest request) {

        validateShowDateTime(request.showDateTime());

        Movie movie = findActiveMovie(request.movieId());

        Screen screen = findActiveScreen(request.screenId());

        if (showtimeRepository.existsByScreen_IdAndShowDateTime(
                screen.getId(),
                request.showDateTime())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A showtime already exists for this screen and date"
            );
        }

        Showtime showtime = new Showtime();

        showtime.setMovie(movie);
        showtime.setScreen(screen);
        showtime.setShowDateTime(request.showDateTime());
        showtime.setTicketPrice(request.ticketPrice());
        showtime.setActive(true);

        Showtime savedShowtime =
                showtimeRepository.save(showtime);

        return mapToResponse(savedShowtime);
    }

    // Update an existing showtime
    @Transactional
    public ShowtimeResponse updateShowtime(
            Long id,
            ShowtimeRequest request) {

        Showtime showtime = findActiveShowtime(id);

        validateShowDateTime(request.showDateTime());

        Movie movie = findActiveMovie(request.movieId());

        Screen screen = findActiveScreen(request.screenId());

        boolean scheduleChanged =
                !showtime.getScreen().getId().equals(screen.getId()) ||
                !showtime.getShowDateTime().equals(request.showDateTime());

        if (scheduleChanged &&
                showtimeRepository.existsByScreen_IdAndShowDateTime(
                        screen.getId(),
                        request.showDateTime())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A showtime already exists for this screen and date"
            );
        }

        showtime.setMovie(movie);
        showtime.setScreen(screen);
        showtime.setShowDateTime(request.showDateTime());
        showtime.setTicketPrice(request.ticketPrice());

        Showtime updatedShowtime =
                showtimeRepository.save(showtime);

        return mapToResponse(updatedShowtime);
    }

    // Soft-delete a showtime
    @Transactional
    public void deleteShowtime(Long id) {

        Showtime showtime = findActiveShowtime(id);

        showtime.setActive(false);

        showtimeRepository.save(showtime);
    }

    // Validate show date and time
    private void validateShowDateTime(LocalDateTime dateTime) {

        if (dateTime == null ||
                !dateTime.isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Showtime must be in the future"
            );
        }
    }

    // Find an active movie
    private Movie findActiveMovie(Long id) {

        return movieRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Movie not found"
                        )
                );
    }

    // Find an active screen and cinema
    private Screen findActiveScreen(Long id) {

        Screen screen = screenRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Screen not found"
                        )
                );

        Cinema cinema = screen.getCinema();

        if (!cinema.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cinema is currently unavailable"
            );
        }

        return screen;
    }

    // Find an active showtime
    private Showtime findActiveShowtime(Long id) {

        return showtimeRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Showtime not found"
                        )
                );
    }

    // Convert entity into response DTO
    private ShowtimeResponse mapToResponse(Showtime showtime) {

        Movie movie = showtime.getMovie();
        Screen screen = showtime.getScreen();
        Cinema cinema = screen.getCinema();

        return new ShowtimeResponse(
                showtime.getId(),
                movie.getId(),
                movie.getTitle(),
                movie.getPosterUrl(),
                cinema.getId(),
                cinema.getName(),
                cinema.getCity(),
                screen.getId(),
                screen.getScreenName(),
                showtime.getShowDateTime(),
                showtime.getTicketPrice(),
                showtime.isActive()
        );
    }
}
