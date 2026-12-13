
package com.movieticket.backend.service;

import com.movieticket.backend.dto.CinemaRequest;
import com.movieticket.backend.dto.CinemaResponse;
import com.movieticket.backend.entity.Cinema;
import com.movieticket.backend.repository.CinemaRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CinemaService {

    private final CinemaRepository cinemaRepository;

    public CinemaService(CinemaRepository cinemaRepository) {
        this.cinemaRepository = cinemaRepository;
    }

    // Retrieve all active cinemas
    @Transactional(readOnly = true)
    public List<CinemaResponse> getAllCinemas() {

        return cinemaRepository
                .findAllByActiveTrueOrderByNameAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Retrieve active cinemas by city
    @Transactional(readOnly = true)
    public List<CinemaResponse> getCinemasByCity(String city) {

        return cinemaRepository
                .findAllByCityIgnoreCaseAndActiveTrueOrderByNameAsc(city)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Retrieve one cinema
    @Transactional(readOnly = true)
    public CinemaResponse getCinemaById(Long id) {

        Cinema cinema = findActiveCinema(id);

        return mapToResponse(cinema);
    }

    // Create a cinema
    @Transactional
    public CinemaResponse createCinema(CinemaRequest request) {

        Cinema cinema = new Cinema();

        cinema.setName(request.name().trim());
        cinema.setAddress(request.address().trim());
        cinema.setCity(request.city().trim());
        cinema.setState(request.state().trim());
        cinema.setPostalCode(request.postalCode());
        cinema.setPhone(request.phone());
        cinema.setActive(true);

        Cinema savedCinema = cinemaRepository.save(cinema);

        return mapToResponse(savedCinema);
    }

    // Update an existing cinema
    @Transactional
    public CinemaResponse updateCinema(
            Long id,
            CinemaRequest request) {

        Cinema cinema = findActiveCinema(id);

        cinema.setName(request.name().trim());
        cinema.setAddress(request.address().trim());
        cinema.setCity(request.city().trim());
        cinema.setState(request.state().trim());
        cinema.setPostalCode(request.postalCode());
        cinema.setPhone(request.phone());

        Cinema updatedCinema = cinemaRepository.save(cinema);

        return mapToResponse(updatedCinema);
    }

    // Soft delete a cinema
    @Transactional
    public void deleteCinema(Long id) {

        Cinema cinema = findActiveCinema(id);

        cinema.setActive(false);

        cinemaRepository.save(cinema);
    }

    // Find active cinema or return 404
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

    // Convert entity to response DTO
    private CinemaResponse mapToResponse(Cinema cinema) {

        return new CinemaResponse(
                cinema.getId(),
                cinema.getName(),
                cinema.getAddress(),
                cinema.getCity(),
                cinema.getState(),
                cinema.getPostalCode(),
                cinema.getPhone(),
                cinema.isActive()
        );
    }
}
