
package com.movieticket.backend.service;

import com.movieticket.backend.entity.Movie;
import com.movieticket.backend.repository.MovieRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MovieService {

    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    // Get all active movies
    public List<Movie> getAllMovies() {
        return movieRepository.findAllByActiveTrueOrderByIdDesc();
    }

    // Get movie by ID
    public Movie getMovieById(Long id) {
        return movieRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new RuntimeException("Movie not found with ID: " + id));
    }

    // Add a new movie
    public Movie createMovie(Movie movie) {
        movie.setId(null);
        movie.setActive(true);

        return movieRepository.save(movie);
    }

    // Update an existing movie
    public Movie updateMovie(Long id, Movie updatedMovie) {

        Movie existingMovie = getMovieById(id);

        existingMovie.setTitle(updatedMovie.getTitle());
        existingMovie.setSubtitle(updatedMovie.getSubtitle());
        existingMovie.setGenre(updatedMovie.getGenre());
        existingMovie.setDescription(updatedMovie.getDescription());
        existingMovie.setPosterUrl(updatedMovie.getPosterUrl());
        existingMovie.setBackdropUrl(updatedMovie.getBackdropUrl());
        existingMovie.setRating(updatedMovie.getRating());
        existingMovie.setDurationMinutes(
                updatedMovie.getDurationMinutes()
        );
        existingMovie.setLanguage(updatedMovie.getLanguage());
        existingMovie.setReleaseDate(updatedMovie.getReleaseDate());

        return movieRepository.save(existingMovie);
    }

    // Soft delete a movie
    public void deleteMovie(Long id) {

        Movie existingMovie = getMovieById(id);

        existingMovie.setActive(false);

        movieRepository.save(existingMovie);
    }
}
