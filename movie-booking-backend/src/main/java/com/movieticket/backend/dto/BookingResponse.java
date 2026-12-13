
package com.movieticket.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

public record BookingResponse(

        Long id,

        String bookingReference,

        String movieTitle,

        String movieSubtitle,

        String posterUrl,

        String cinemaName,

        String cinemaAddress,

        String screenName,

        LocalDateTime showDateTime,

        List<String> seats,

        BigDecimal pricePerSeat,

        BigDecimal totalAmount,

        String status,

        Instant createdAt

) {
}
