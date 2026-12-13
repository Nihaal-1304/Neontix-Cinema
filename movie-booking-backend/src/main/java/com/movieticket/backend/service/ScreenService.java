
package com.movieticket.backend.service;

import com.movieticket.backend.dto.ScreenRequest;
import com.movieticket.backend.dto.ScreenResponse;

import com.movieticket.backend.entity.Cinema;
import com.movieticket.backend.entity.Screen;

import com.movieticket.backend.repository.CinemaRepository;
import com.movieticket.backend.repository.ScreenRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ScreenService {

    private final ScreenRepository screenRepository;
    private final CinemaRepository cinemaRepository;

    public ScreenService(
            ScreenRepository screenRepository,
            CinemaRepository cinemaRepository) {

        this.screenRepository = screenRepository;
        this.cinemaRepository = cinemaRepository;
    }

    // Retrieve all active screens
    @Transactional(readOnly = true)
    public List<ScreenResponse> getAllScreens() {

        return screenRepository
                .findAllByActiveTrueOrderByScreenNameAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Retrieve active screens belonging to a cinema
    @Transactional(readOnly = true)
    public List<ScreenResponse> getScreensByCinema(Long cinemaId) {

        findActiveCinema(cinemaId);

        return screenRepository
                .findAllByCinema_IdAndActiveTrueOrderByScreenNameAsc(cinemaId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Retrieve one active screen
    @Transactional(readOnly = true)
    public ScreenResponse getScreenById(Long id) {

        Screen screen = findActiveScreen(id);

        return mapToResponse(screen);
    }

    // Create a new screen
    @Transactional
    public ScreenResponse createScreen(ScreenRequest request) {

        validateTotalSeats(request.totalSeats());

        Cinema cinema = findActiveCinema(request.cinemaId());

        Screen screen = new Screen();

        screen.setCinema(cinema);
        screen.setScreenName(request.screenName().trim());
        screen.setTotalSeats(request.totalSeats());
        screen.setActive(true);

        Screen savedScreen = screenRepository.save(screen);

        return mapToResponse(savedScreen);
    }

    // Update an existing screen
    @Transactional
    public ScreenResponse updateScreen(
            Long id,
            ScreenRequest request) {

        Screen screen = findActiveScreen(id);

        validateTotalSeats(request.totalSeats());

        if (!screen.getCinema().getId().equals(request.cinemaId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A screen cannot be moved to another cinema"
            );
        }

        screen.setScreenName(request.screenName().trim());
        screen.setTotalSeats(request.totalSeats());

        Screen updatedScreen = screenRepository.save(screen);

        return mapToResponse(updatedScreen);
    }

    // Soft-delete a screen
    @Transactional
    public void deleteScreen(Long id) {

        Screen screen = findActiveScreen(id);

        screen.setActive(false);

        screenRepository.save(screen);
    }

    // Validate screen capacity
    private void validateTotalSeats(Integer totalSeats) {

        if (totalSeats == null ||
                totalSeats <= 0 ||
                totalSeats > 500) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Screen capacity must be between 1 and 500"
            );
        }
    }

    // Find active cinema
    private Cinema findActiveCinema(Long id) {

        Cinema cinema = cinemaRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cinema not found"
                        )
                );

        if (!cinema.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Cinema not found"
            );
        }

        return cinema;
    }

    // Find active screen
    private Screen findActiveScreen(Long id) {

        Screen screen = screenRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Screen not found"
                        )
                );

        return screen;
    }

    // Convert Screen entity into response DTO
    private ScreenResponse mapToResponse(Screen screen) {

        return new ScreenResponse(
                screen.getId(),
                screen.getCinema().getId(),
                screen.getCinema().getName(),
                screen.getScreenName(),
                screen.getTotalSeats(),
                screen.isActive()
        );
    }
}
