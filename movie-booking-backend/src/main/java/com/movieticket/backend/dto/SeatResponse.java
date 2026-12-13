package com.movieticket.backend.dto;

public record SeatResponse(

        Long id,

        Long screenId,

        String rowLabel,

        Integer seatNumber,

        String seatLabel,

        String seatType,

        boolean active,

        boolean booked

) {
}
