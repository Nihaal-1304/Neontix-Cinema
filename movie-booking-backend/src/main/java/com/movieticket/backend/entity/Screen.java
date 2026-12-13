
package com.movieticket.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "screens",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_screen_cinema_name",
            columnNames = {"cinema_id", "screen_name"}
        )
    }
)
public class Screen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cinema_id", nullable = false)
    private Cinema cinema;

    @Column(name = "screen_name", nullable = false, length = 50)
    private String screenName;

    @Column(nullable = false)
    private Integer totalSeats;

    @Column(nullable = false)
    private boolean active = true;

    public Screen() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Cinema getCinema() {
        return cinema;
    }

    public void setCinema(Cinema cinema) {
        this.cinema = cinema;
    }

    public String getScreenName() {
        return screenName;
    }

    public void setScreenName(String screenName) {
        this.screenName = screenName;
    }

    public Integer getTotalSeats() {
        return totalSeats;
    }

    public void setTotalSeats(Integer totalSeats) {
        this.totalSeats = totalSeats;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
