package com.movieticket.backend.dto;

public record ScreenResponse(

        Long id,

        Long cinemaId,

        String cinemaName,

        String screenName,

        Integer totalSeats,

        boolean active

) {
}