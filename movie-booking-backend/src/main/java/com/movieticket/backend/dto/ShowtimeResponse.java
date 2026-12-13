
package com.movieticket.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ShowtimeResponse(

        Long id,

        Long movieId,

        String movieTitle,

        String posterUrl,

        Long cinemaId,

        String cinemaName,

        String city,

        Long screenId,

        String screenName,

        LocalDateTime showDateTime,

        BigDecimal ticketPrice,

        boolean active

) {
}
